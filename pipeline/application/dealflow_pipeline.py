from __future__ import annotations

from datetime import datetime, timezone

from domain.entities import Candidate, ScoredDeal, RunReport
from domain.ports import CandidateSource, DealScorer, DealRepository
from domain.rubric import ThesisPolicy


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


class DealflowPipeline:
    def __init__(
        self,
        sources: list[CandidateSource],
        scorer: DealScorer,
        repository: DealRepository,
        thesis: ThesisPolicy,
    ) -> None:
        self._sources = sources
        self._scorer = scorer
        self._repository = repository
        self._thesis = thesis

    def run(self) -> RunReport:
        started_at = _now()

        collected = self._collect()
        unique = self._deduplicate(collected)
        on_thesis = [c for c in unique if self._thesis.admits(c)]

        deals = [self._score(candidate) for candidate in on_thesis]
        deals.sort(key=lambda deal: deal.fit_score, reverse=True)

        report = RunReport(
            started_at=started_at,
            finished_at=_now(),
            sources_used=[source.name for source in self._sources],
            candidates_seen=len(collected),
            duplicates_removed=len(collected) - len(unique),
            rejected_by_thesis=len(unique) - len(on_thesis),
            scored=len(deals),
            qualified=sum(1 for deal in deals if deal.is_qualified),
            scorer=self._scorer.name,
        )
        self._repository.save(deals, report)
        return report

    def _collect(self) -> list[Candidate]:
        collected: list[Candidate] = []
        for source in self._sources:
            collected.extend(source.fetch())
        return collected

    def _deduplicate(self, candidates: list[Candidate]) -> list[Candidate]:
        seen: set[str] = set()
        unique: list[Candidate] = []
        for candidate in candidates:
            fingerprint = candidate.name.strip().lower()
            if fingerprint in seen:
                continue
            seen.add(fingerprint)
            unique.append(candidate)
        return unique

    def _score(self, candidate: Candidate) -> ScoredDeal:
        assessment = self._scorer.assess(candidate)
        return ScoredDeal(
            candidate=candidate,
            assessment=assessment,
            is_qualified=self._thesis.is_qualified(assessment.breakdown.total),
            scored_at=_now(),
        )
