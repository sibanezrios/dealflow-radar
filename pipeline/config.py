from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent
DEFAULT_OUTPUT_PATH = PIPELINE_DIR.parent / "data" / "deals.json"
DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
DEFAULT_MIN_BATCH_YEAR = 2021


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str
    gemini_model: str
    output_path: str
    min_batch_year: int
    producthunt_token: str

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            gemini_api_key=os.environ.get("GEMINI_API_KEY", "").strip(),
            gemini_model=os.environ.get("GEMINI_SCORING_MODEL", DEFAULT_GEMINI_MODEL),
            output_path=os.environ.get("DEALFLOW_OUTPUT", str(DEFAULT_OUTPUT_PATH)),
            min_batch_year=int(os.environ.get("MIN_BATCH_YEAR", DEFAULT_MIN_BATCH_YEAR)),
            producthunt_token=os.environ.get("PRODUCTHUNT_TOKEN", "").strip(),
        )

    @property
    def uses_gemini(self) -> bool:
        return bool(self.gemini_api_key)

    @property
    def uses_producthunt(self) -> bool:
        return bool(self.producthunt_token)
