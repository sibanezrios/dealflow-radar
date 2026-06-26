from __future__ import annotations

from typing import Protocol

from domain.entities import Candidate, ScoreAssessment, ScoredDeal, RunReport


class CandidateSource(Protocol):
    @property
    def name(self) -> str: ...

    def fetch(self) -> list[Candidate]: ...


class DealScorer(Protocol):
    @property
    def name(self) -> str: ...

    def assess(self, candidate: Candidate) -> ScoreAssessment: ...


class DealRepository(Protocol):
    def save(self, deals: list[ScoredDeal], report: RunReport) -> None: ...
