from __future__ import annotations

import json
import urllib.request
from datetime import datetime, timezone

from domain.entities import Candidate
from domain.rubric import SPANISH_LATAM_COUNTRIES, COUNTRY_FLAGS

YC_COMPANIES_ENDPOINT = "https://yc-oss.github.io/api/companies/all.json"
PORTUGUESE_MARKET = "Brazil"


class YCombinatorSource:
    def __init__(self, min_batch_year: int = 2021, endpoint: str = YC_COMPANIES_ENDPOINT) -> None:
        self._min_batch_year = min_batch_year
        self._endpoint = endpoint

    @property
    def name(self) -> str:
        return "Y Combinator"

    def fetch(self) -> list[Candidate]:
        companies = self._download()
        candidates = []
        for company in companies:
            country, country_code = self._resolve_country(company)
            if country is None:
                continue
            if self._batch_year(company.get("batch", "")) < self._min_batch_year:
                continue
            candidates.append(self._to_candidate(company, country, country_code))
        return candidates

    def _download(self) -> list[dict]:
        request = urllib.request.Request(
            self._endpoint, headers={"User-Agent": "dealflow-radar/1.0"}
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.loads(response.read().decode("utf-8"))
        except Exception:
            return []

    def _resolve_country(self, company: dict) -> tuple[str | None, str | None]:
        locations = company.get("all_locations") or ""
        regions = " ".join(company.get("regions") or [])
        haystack = f"{locations} {regions}"
        if PORTUGUESE_MARKET in haystack:
            return None, None
        for country, country_code in SPANISH_LATAM_COUNTRIES.items():
            if country in haystack:
                return country, country_code
        return None, None

    def _batch_year(self, batch: str) -> int:
        for token in batch.split():
            if len(token) == 4 and token.isdigit():
                return int(token)
        return 0

    def _to_candidate(self, company: dict, country: str, country_code: str) -> Candidate:
        sectors = company.get("industries") or company.get("tags") or []
        return Candidate(
            id=f"yc-{company.get('slug') or company.get('id')}",
            name=company.get("name") or "Unknown",
            one_liner=company.get("one_liner") or "",
            description=company.get("long_description") or company.get("one_liner") or "",
            website=company.get("website") or "",
            country=country,
            country_code=country_code,
            flag=COUNTRY_FLAGS.get(country_code, "🌎"),
            sectors=sectors[:3],
            stage=(company.get("stage") or "early").lower(),
            team_size=company.get("team_size") or 0,
            status=company.get("status") or "",
            is_hiring=bool(company.get("isHiring")),
            source=self.name,
            source_detail=company.get("batch") or "",
            source_url=company.get("url") or "",
            logo_url=company.get("small_logo_thumb_url") or "",
            ingested_at=datetime.now(timezone.utc).isoformat(),
        )
