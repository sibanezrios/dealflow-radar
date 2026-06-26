from __future__ import annotations

import json
from dataclasses import asdict
from pathlib import Path

from domain.entities import ScoredDeal, RunReport


class JsonDealRepository:
    def __init__(self, output_path: str) -> None:
        self._output_path = Path(output_path)

    def save(self, deals: list[ScoredDeal], report: RunReport) -> None:
        document = {
            "generated_at": report.finished_at,
            "run": asdict(report),
            "deals": [deal.to_record() for deal in deals],
        }
        self._output_path.parent.mkdir(parents=True, exist_ok=True)
        self._output_path.write_text(
            json.dumps(document, ensure_ascii=False, indent=2), encoding="utf-8"
        )
