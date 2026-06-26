from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.request

from domain.entities import Candidate, ScoreAssessment, ScoreBreakdown
from domain.ports import DealScorer
from domain.rubric import DIMENSION_WEIGHTS, QUALIFIED_THRESHOLD

MAX_RETRIES = 4
DEFAULT_RETRY_SECONDS = 30.0

SYSTEM_PROMPT = f"""You are a senior early-stage investor at a USD 20M \
pre-seed/seed fund investing exclusively in AI and data-driven technology startups \
across Spanish-speaking Latin America.

Score each company against the fund thesis using these weighted dimensions \
(each an integer from 0 to its maximum):
- team (max {DIMENSION_WEIGHTS['team']}): #1 predictor at pre-seed. Reward >=2 co-founders, \
founder-market fit, ex-operators from notable companies, shipping velocity. Penalize solo founders.
- market (max {DIMENSION_WEIGHTS['market']}): must have a realistic path to $100M+ ARR and a \
large, growing LATAM market. Penalize sub-scale niches.
- insight_moat (max {DIMENSION_WEIGHTS['insight_moat']}): an earned secret plus a proprietary \
AI/data advantage. Penalize thin GPT wrappers.
- traction (max {DIMENSION_WEIGHTS['traction']}): customer-discovery depth, pilots, waitlist, early revenue.
- timing (max {DIMENSION_WEIGHTS['timing']}): a regulatory, infrastructure or behavior unlock.
- reachability (max {DIMENSION_WEIGHTS['reachability']}): a credible warm-intro path.

The total (sum of the six) at or above {QUALIFIED_THRESHOLD} is a thesis match worth the team's time. \
For each dimension write one short, concrete sentence in "dimension_notes" that justifies its score \
with a specific reason from the company's profile — never a raw quote fragment. Be decisive and \
flag concrete risks in red_flags."""

RESPONSE_SCHEMA = {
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
}

ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


class GeminiScorer:
    def __init__(self, api_key: str, model: str, fallback: DealScorer) -> None:
        self._api_key = api_key
        self._model = model
        self._fallback = fallback

    @property
    def name(self) -> str:
        return f"gemini:{self._model}"

    def assess(self, candidate: Candidate) -> ScoreAssessment:
        # Retry on free-tier rate limits (429), honoring the API's retry hint,
        # before giving up and using the deterministic heuristic fallback.
        for attempt in range(MAX_RETRIES):
            try:
                return self._assess_with_gemini(candidate)
            except urllib.error.HTTPError as error:
                if error.code == 429 and attempt < MAX_RETRIES - 1:
                    time.sleep(self._retry_delay(error))
                    continue
                return self._fallback.assess(candidate)
            except Exception:
                return self._fallback.assess(candidate)
        return self._fallback.assess(candidate)

    def _retry_delay(self, error: urllib.error.HTTPError) -> float:
        try:
            body = error.read().decode("utf-8")
            match = re.search(r'"retryDelay":\s*"(\d+(?:\.\d+)?)s"', body)
            if match:
                return float(match.group(1)) + 1.0
        except Exception:
            pass
        return DEFAULT_RETRY_SECONDS

    def _assess_with_gemini(self, candidate: Candidate) -> ScoreAssessment:
        payload = {
            "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": [{"role": "user", "parts": [{"text": self._describe(candidate)}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
                "responseSchema": RESPONSE_SCHEMA,
            },
        }
        request = urllib.request.Request(
            ENDPOINT.format(model=self._model),
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": self._api_key,
            },
            method="POST",
        )
        with urllib.request.urlopen(request, timeout=60) as response:
            body = json.loads(response.read().decode("utf-8"))
        text = body["candidates"][0]["content"]["parts"][0]["text"]
        return self._to_assessment(json.loads(text))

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
