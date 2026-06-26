from __future__ import annotations

from dataclasses import dataclass

from domain.entities import Candidate


LATAM_COUNTRIES = {
    "Mexico": "MX", "Colombia": "CO", "Argentina": "AR", "Chile": "CL",
    "Peru": "PE", "Panama": "PA", "Uruguay": "UY", "Ecuador": "EC",
    "Bolivia": "BO", "Paraguay": "PY", "Guatemala": "GT", "Costa Rica": "CR",
    "Dominican Republic": "DO", "El Salvador": "SV", "Honduras": "HN",
    "Nicaragua": "NI", "Venezuela": "VE", "Puerto Rico": "PR",
    "Brazil": "BR",
}

# Keep alias for backwards compatibility with any external imports
SPANISH_LATAM_COUNTRIES = LATAM_COUNTRIES

COUNTRY_FLAGS = {
    "MX": "🇲🇽", "CO": "🇨🇴", "AR": "🇦🇷", "CL": "🇨🇱", "PE": "🇵🇪",
    "PA": "🇵🇦", "UY": "🇺🇾", "EC": "🇪🇨", "BO": "🇧🇴", "PY": "🇵🇾",
    "GT": "🇬🇹", "CR": "🇨🇷", "DO": "🇩🇴", "SV": "🇸🇻", "HN": "🇭🇳",
    "NI": "🇳🇮", "VE": "🇻🇪", "PR": "🇵🇷", "BR": "🇧🇷",
}

ACCEPTED_STAGES = {"pre-seed", "preseed", "seed", "early"}

AI_DATA_KEYWORDS = [
    "ai", "artificial intelligence", "machine learning", "ml", "llm",
    "data", "analytics", "automation", "agent", "computer vision", "nlp",
    "predict", "recommendation", "underwriting", "fraud", "model",
]

THIN_WRAPPER_HINTS = ["chatgpt wrapper", "gpt wrapper", "powered by chatgpt"]

NOTABLE_OPERATOR_EMPLOYERS = [
    "nubank", "rappi", "mercadolibre", "mercado libre", "kavak", "habi",
    "clip", "konfio", "bitso", "platzi", "cornershop", "uala", "clara",
    "stripe", "google", "meta", "uber", "amazon", "microsoft",
]

PREFERRED_SECTORS = [
    "fintech", "payments", "marketplace", "e-commerce", "ecommerce",
    "healthtech", "health", "proptech", "real estate", "hr", "logistics",
    "mobility", "saas", "b2b", "cleantech", "insurance",
]

DIMENSION_WEIGHTS = {
    "team": 35,
    "market": 25,
    "insight_moat": 20,
    "traction": 10,
    "timing": 5,
    "reachability": 5,
}

QUALIFIED_THRESHOLD = 70


@dataclass(frozen=True)
class ThesisPolicy:
    def admits(self, candidate: Candidate) -> bool:
        return self._is_latam(candidate) and self._is_early_stage(candidate)

    def is_qualified(self, fit_score: int) -> bool:
        return fit_score >= QUALIFIED_THRESHOLD

    def _is_latam(self, candidate: Candidate) -> bool:
        return candidate.country in LATAM_COUNTRIES

    def _is_early_stage(self, candidate: Candidate) -> bool:
        return candidate.stage in ACCEPTED_STAGES
