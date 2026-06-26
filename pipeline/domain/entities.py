from __future__ import annotations

from dataclasses import dataclass, field, asdict


@dataclass(frozen=True)
class Candidate:
    id: str
    name: str
    one_liner: str
    description: str
    website: str
    country: str
    country_code: str
    flag: str
    sectors: list[str]
    stage: str
    team_size: int
    status: str
    is_hiring: bool
    source: str
    source_detail: str
    source_url: str
    logo_url: str
    ingested_at: str

    @property
    def searchable_text(self) -> str:
        return " ".join([self.name, self.one_liner, self.description] + self.sectors).lower()


@dataclass(frozen=True)
class ScoreBreakdown:
    team: int
    market: int
    insight_moat: int
    traction: int
    timing: int
    reachability: int

    @property
    def total(self) -> int:
        return (
            self.team
            + self.market
            + self.insight_moat
            + self.traction
            + self.timing
            + self.reachability
        )


@dataclass(frozen=True)
class ScoreAssessment:
    breakdown: ScoreBreakdown
    matched_signals: list[str]
    red_flags: list[str]
    rationale: str
    dimension_notes: dict[str, str]


@dataclass(frozen=True)
class ScoredDeal:
    candidate: Candidate
    assessment: ScoreAssessment
    is_qualified: bool
    scored_at: str

    @property
    def fit_score(self) -> int:
        return self.assessment.breakdown.total

    def to_record(self) -> dict:
        record = asdict(self.candidate)
        record.update(
            {
                "fit_score": self.fit_score,
                "dimensions": asdict(self.assessment.breakdown),
                "matched_signals": self.assessment.matched_signals,
                "red_flags": self.assessment.red_flags,
                "rationale": self.assessment.rationale,
                "dimension_notes": self.assessment.dimension_notes,
                "is_qualified": self.is_qualified,
                "scored_at": self.scored_at,
            }
        )
        return record


@dataclass(frozen=True)
class RunReport:
    started_at: str
    finished_at: str
    sources_used: list[str]
    candidates_seen: int
    duplicates_removed: int
    rejected_by_thesis: int
    scored: int
    qualified: int
    scorer: str

    def summary(self) -> str:
        return (
            f"{self.scored} scored from {self.candidates_seen} seen "
            f"({self.qualified} qualified, {self.duplicates_removed} dupes, "
            f"{self.rejected_by_thesis} off-thesis) via {self.scorer}"
        )
