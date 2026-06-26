from __future__ import annotations

import json

from domain.entities import Candidate, ScoreAssessment, ScoreBreakdown
from domain.ports import DealScorer
from domain.rubric import DIMENSION_WEIGHTS, QUALIFIED_THRESHOLD

SYSTEM_PROMPT = f"""You are a senior early-stage investor at a USD 20M \
pre-seed/seed fund investing exclusively in AI and data-driven technology startups \
across Spanish-speaking Latin America.

Score each company against the fund thesis using these weighted dimensions \
(each capped at its maximum):
- team (max {DIMENSION_WEIGHTS['team']}): #1 predictor at pre-seed. Reward >=2 co-founders, \
founder-market fit, ex-operators from notable companies, shipping velocity. Penalize solo founders.
- market (max {DIMENSION_WEIGHTS['market']}): must have a realistic path to $100M+ ARR and a \
large, growing LATAM market. Penalize sub-scale niches.
- insight_moat (max {DIMENSION_WEIGHTS['insight_moat']}): an earned secret plus a proprietary \
AI/data advantage. Penalize thin GPT wrappers.
- traction (max {DIMENSION_WEIGHTS['traction']}): customer-discovery depth, pilots, waitlist, early revenue.
- timing (max {DIMENSION_WEIGHTS['timing']}): a regulatory, infrastructure or behavior unlock.
- reachability (max {DIMENSION_WEIGHTS['reachability']}): a credible warm-intro path.

A total at or above {QUALIFIED_THRESHOLD} is a thesis match worth the team's time. \
Be decisive and concise. Flag concrete risks."""

ASSESSMENT_TOOL = {
    "name": "submit_assessment",
    "description": "Submit the scored assessment of one company.",
    "input_schema": {
        "type": "object",
        "properties": {
            "team": {"type": "integer"},
            "market": {"type": "integer"},
            "insight_moat": {"type": "integer"},
            "traction": {"type": "integer"},
            "timing": {"type": "integer"},
            "reachability": {"type": "integer"},
            "matched_signals": {"type": "array", "items": {"type": "string"}},
            "red_flags": {"type": "array", "items": {"type": "string"}},
            "rationale": {"type": "string"},
            "dimension_notes": {
                "type": "object",
                "description": "One short sentence per dimension explaining its score.",
                "properties": {
                    "team": {"type": "string"},
                    "market": {"type": "string"},
                    "insight_moat": {"type": "string"},
                    "traction": {"type": "string"},
                    "timing": {"type": "string"},
                    "reachability": {"type": "string"},
                },
                "required": [
                    "team", "market", "insight_moat", "traction", "timing", "reachability",
                ],
            },
        },
        "required": [
            "team", "market", "insight_moat", "traction", "timing",
            "reachability", "matched_signals", "red_flags", "rationale", "dimension_notes",
        ],
    },
}


class ClaudeScorer:
    def __init__(self, api_key: str, model: str, fallback: DealScorer) -> None:
        self._api_key = api_key
        self._model = model
        self._fallback = fallback
        self._client = None

    @property
    def name(self) -> str:
        return f"claude:{self._model}"

    def assess(self, candidate: Candidate) -> ScoreAssessment:
        try:
            return self._assess_with_claude(candidate)
        except Exception:
            return self._fallback.assess(candidate)

    def _assess_with_claude(self, candidate: Candidate) -> ScoreAssessment:
        response = self._connection().messages.create(
            model=self._model,
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            tools=[ASSESSMENT_TOOL],
            tool_choice={"type": "tool", "name": "submit_assessment"},
            messages=[{"role": "user", "content": self._describe(candidate)}],
        )
        payload = self._extract_tool_input(response)
        return self._to_assessment(payload)

    def _connection(self):
        if self._client is None:
            import anthropic

            self._client = anthropic.Anthropic(api_key=self._api_key)
        return self._client

    def _describe(self, candidate: Candidate) -> str:
        return json.dumps(
            {
                "name": candidate.name,
                "one_liner": candidate.one_liner,
                "description": candidate.description,
                "country": candidate.country,
                "sectors": candidate.sectors,
                "stage": candidate.stage,
                "team_size": candidate.team_size,
                "status": candidate.status,
                "source": f"{candidate.source} {candidate.source_detail}",
            },
            ensure_ascii=False,
        )

    def _extract_tool_input(self, response) -> dict:
        for block in response.content:
            if block.type == "tool_use":
                return block.input
        raise ValueError("no tool_use block in response")

    def _to_assessment(self, payload: dict) -> ScoreAssessment:
        breakdown = ScoreBreakdown(
            team=self._bounded(payload["team"], "team"),
            market=self._bounded(payload["market"], "market"),
            insight_moat=self._bounded(payload["insight_moat"], "insight_moat"),
            traction=self._bounded(payload["traction"], "traction"),
            timing=self._bounded(payload["timing"], "timing"),
            reachability=self._bounded(payload["reachability"], "reachability"),
        )
        return ScoreAssessment(
            breakdown=breakdown,
            matched_signals=list(payload.get("matched_signals", [])),
            red_flags=list(payload.get("red_flags", [])),
            rationale=payload.get("rationale", ""),
            dimension_notes=dict(payload.get("dimension_notes", {})),
        )

    def _bounded(self, value: int, dimension: str) -> int:
        return max(0, min(int(value), DIMENSION_WEIGHTS[dimension]))
