"""One-off: re-score deals that fell back to the heuristic with Gemini.

Targets only the records whose notes still carry the heuristic signature, so it
spends minimal free-tier quota instead of re-running the whole pipeline.
"""
from __future__ import annotations

import json
import os
import time
from pathlib import Path

from domain.entities import Candidate
from domain.rubric import QUALIFIED_THRESHOLD
from infrastructure.scoring.gemini_scorer import GeminiScorer
from infrastructure.scoring.heuristic_scorer import HeuristicScorer

DEALS_PATH = Path(__file__).resolve().parent.parent / "data" / "deals.json"
THROTTLE_SECONDS = 4.0

HEURISTIC_SIGNATURES = (
    "Its own description cites AI/data",
    "tagged under AI/data",
    "no AI or data language found",
    "no defensible moat detected",
    "limited public team signal",
    "market scale is unclear",
    "little public traction signal",
    "no strong timing catalyst",
)


def is_fallback(deal: dict) -> bool:
    notes = " ".join(deal.get("dimension_notes", {}).values())
    return any(sig in notes for sig in HEURISTIC_SIGNATURES)


def to_candidate(deal: dict) -> Candidate:
    return Candidate(
        id=deal["id"], name=deal["name"], one_liner=deal["one_liner"],
        description=deal["description"], website=deal["website"], country=deal["country"],
        country_code=deal["country_code"], flag=deal["flag"], sectors=deal["sectors"],
        stage=deal["stage"], team_size=deal["team_size"], status=deal["status"],
        is_hiring=deal["is_hiring"], source=deal["source"], source_detail=deal["source_detail"],
        source_url=deal["source_url"], logo_url=deal["logo_url"], ingested_at=deal["scored_at"],
    )


def main() -> None:
    data = json.loads(DEALS_PATH.read_text(encoding="utf-8"))
    scorer = GeminiScorer(
        api_key=os.environ["GEMINI_API_KEY"], model="gemini-2.5-flash",
        fallback=HeuristicScorer(),
    )
    heuristic_name = HeuristicScorer().name

    targets = [d for d in data["deals"] if is_fallback(d)]
    print(f"re-scoring {len(targets)} fallback deals…")

    fixed = 0
    for index, deal in enumerate(targets, start=1):
        assessment = scorer.assess(to_candidate(deal))
        notes = " ".join(assessment.dimension_notes.values())
        ok = not any(sig in notes for sig in HEURISTIC_SIGNATURES)
        if ok:
            breakdown = assessment.breakdown
            deal["dimensions"] = {
                "team": breakdown.team, "market": breakdown.market,
                "insight_moat": breakdown.insight_moat, "traction": breakdown.traction,
                "timing": breakdown.timing, "reachability": breakdown.reachability,
            }
            deal["fit_score"] = breakdown.total
            deal["dimension_notes"] = assessment.dimension_notes
            deal["matched_signals"] = assessment.matched_signals
            deal["red_flags"] = assessment.red_flags
            deal["rationale"] = assessment.rationale
            deal["is_qualified"] = breakdown.total >= QUALIFIED_THRESHOLD
            fixed += 1
        print(f"  [{index}/{len(targets)}] {deal['name']}: {'OK' if ok else 'still fallback'}")
        time.sleep(THROTTLE_SECONDS)

    data["run"]["qualified"] = sum(1 for d in data["deals"] if d["is_qualified"])
    DEALS_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"done: {fixed}/{len(targets)} re-scored, qualified now {data['run']['qualified']}")


if __name__ == "__main__":
    main()
