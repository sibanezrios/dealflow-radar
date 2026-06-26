from __future__ import annotations

import re

from domain.entities import Candidate, ScoreAssessment, ScoreBreakdown
from domain.rubric import (
    AI_DATA_KEYWORDS,
    DIMENSION_WEIGHTS,
    NOTABLE_OPERATOR_EMPLOYERS,
    PREFERRED_SECTORS,
    THIN_WRAPPER_HINTS,
)


def _clamp(value: int, ceiling: int) -> int:
    return max(0, min(value, ceiling))


def _mentions_any(text: str, keywords: list[str]) -> str | None:
    for keyword in keywords:
        if re.search(rf"\b{re.escape(keyword)}\b", text):
            return keyword
    return None


def _quote_around(source: str, keyword: str, width: int = 96) -> str:
    match = re.search(rf"\b{re.escape(keyword)}\b", source, re.IGNORECASE)
    if not match:
        return ""
    start = max(0, match.start() - width // 2)
    end = min(len(source), match.end() + width // 2)
    fragment = source[start:end].strip()
    prefix = "…" if start > 0 else ""
    suffix = "…" if end < len(source) else ""
    return f"{prefix}{fragment}{suffix}"


def _note(reasons: list[str], fallback: str) -> str:
    if not reasons:
        return fallback
    sentence = "; ".join(reasons)
    return sentence[0].upper() + sentence[1:] + "."


class HeuristicScorer:
    @property
    def name(self) -> str:
        return "heuristic-rubric"

    def assess(self, candidate: Candidate) -> ScoreAssessment:
        signals: list[str] = []
        red_flags: list[str] = []
        notes: dict[str, str] = {}

        team = self._team(candidate, signals, red_flags, notes)
        market = self._market(candidate, signals, red_flags, notes)
        insight_moat = self._insight_moat(candidate, signals, red_flags, notes)
        traction = self._traction(candidate, signals, notes)
        timing = self._timing(candidate, notes)
        reachability = self._reachability(candidate, signals, notes)

        breakdown = ScoreBreakdown(
            team=team,
            market=market,
            insight_moat=insight_moat,
            traction=traction,
            timing=timing,
            reachability=reachability,
        )

        return ScoreAssessment(
            breakdown=breakdown,
            matched_signals=signals,
            red_flags=red_flags,
            rationale=self._rationale(candidate, signals, red_flags),
            dimension_notes=notes,
        )

    def _team(self, candidate, signals, red_flags, notes) -> int:
        points = 15
        reasons: list[str] = []
        if candidate.team_size >= 2:
            points += 10
            signals.append("co-founded team")
            reasons.append(f"team of {candidate.team_size}, past the solo-founder risk")
        elif candidate.team_size == 1:
            points -= 5
            red_flags.append("solo founder")
            reasons.append("solo founder, which this fund avoids")
        operator = _mentions_any(candidate.searchable_text, NOTABLE_OPERATOR_EMPLOYERS)
        if operator:
            points += 8
            signals.append(f"pedigree: {operator.title()}")
            reasons.append(f"founder pedigree linked to {operator.title()}")
        if candidate.is_hiring:
            points += 2
            signals.append("actively hiring")
            reasons.append("actively hiring, a sign of momentum")
        notes["team"] = _note(reasons, "limited public team signal")
        return _clamp(points, DIMENSION_WEIGHTS["team"])

    def _market(self, candidate, signals, red_flags, notes) -> int:
        points = 10
        reasons: list[str] = []
        sector = _mentions_any(candidate.searchable_text, PREFERRED_SECTORS)
        if sector:
            points += 8
            signals.append(f"focus sector: {sector}")
            reasons.append(f"plays in {sector}, a venture-scale focus sector")
        else:
            red_flags.append("verify venture-scale market")
            reasons.append("sector is not an obvious venture-scale focus area")
        if "latin america" in candidate.searchable_text:
            points += 4
            reasons.append("explicitly targets the regional LATAM market")
        if _mentions_any(candidate.searchable_text, ["marketplace", "payments", "b2b"]):
            points += 3
            reasons.append("scalable business model")
        notes["market"] = _note(reasons, "market scale is unclear from public data")
        return _clamp(points, DIMENSION_WEIGHTS["market"])

    def _insight_moat(self, candidate, signals, red_flags, notes) -> int:
        points = 4
        reasons: list[str] = []
        description = f"{candidate.one_liner} {candidate.description}".strip()
        keyword = _mentions_any(candidate.searchable_text, AI_DATA_KEYWORDS)
        if keyword:
            points += 11
            signals.append("AI/data-core")
            quote = _quote_around(description, keyword)
            if quote:
                reasons.append(f'its own description cites AI/data — "{quote}"')
            else:
                reasons.append(f'tagged under AI/data ("{keyword}") in its YC profile')
        else:
            red_flags.append("AI/data not core to thesis")
            reasons.append("no AI or data language found in its description")
        if _mentions_any(candidate.searchable_text, THIN_WRAPPER_HINTS):
            points -= 5
            red_flags.append("possible AI wrapper")
            reasons.append("reads like a thin model wrapper")
        if _mentions_any(candidate.searchable_text, ["proprietary"]):
            points += 5
            reasons.append("claims a proprietary data advantage")
        notes["insight_moat"] = _note(reasons, "no defensible moat detected")
        return _clamp(points, DIMENSION_WEIGHTS["insight_moat"])

    def _traction(self, candidate, signals, notes) -> int:
        points = 4
        reasons: list[str] = []
        if candidate.status.lower() == "active":
            points += 3
            signals.append("operating")
            reasons.append("company is live and operating")
        if candidate.team_size > 5:
            points += 3
            signals.append("team scaling")
            reasons.append("team has grown past the founding core")
        notes["traction"] = _note(reasons, "little public traction signal yet")
        return _clamp(points, DIMENSION_WEIGHTS["traction"])

    def _timing(self, candidate, notes) -> int:
        points = 2
        reasons: list[str] = []
        if _mentions_any(candidate.searchable_text, AI_DATA_KEYWORDS):
            points += 3
            reasons.append("rides the current AI adoption wave")
        notes["timing"] = _note(reasons, "no strong timing catalyst detected")
        return _clamp(points, DIMENSION_WEIGHTS["timing"])

    def _reachability(self, candidate, signals, notes) -> int:
        points = 3
        reasons = ["sourced from the YC network, a warm path"]
        if candidate.website:
            points += 2
            reasons.append("has a live website to reach out through")
        signals.append("warm path via YC network")
        notes["reachability"] = _note(reasons, "no obvious intro path")
        return _clamp(points, DIMENSION_WEIGHTS["reachability"])

    def _rationale(self, candidate, signals, red_flags) -> str:
        lead_sector = candidate.sectors[0] if candidate.sectors else "Tech"
        headline = f"{candidate.flag} {lead_sector} in {candidate.country}"
        strengths = ", ".join(signals[:3]) if signals else "limited public signal"
        watch = f" Watch: {red_flags[0]}." if red_flags else ""
        return f"{headline} — {strengths}.{watch}"
