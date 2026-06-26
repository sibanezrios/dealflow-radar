from __future__ import annotations

from application.dealflow_pipeline import DealflowPipeline
from config import Settings
from domain.ports import CandidateSource, DealScorer
from domain.rubric import ThesisPolicy
from infrastructure.scoring.gemini_scorer import GeminiScorer
from infrastructure.scoring.heuristic_scorer import HeuristicScorer
from infrastructure.sources.producthunt_source import ProductHuntSource
from infrastructure.sources.ycombinator_source import YCombinatorSource
from infrastructure.storage.json_deal_repository import JsonDealRepository


def build_sources(settings: Settings) -> list[CandidateSource]:
    sources: list[CandidateSource] = [
        YCombinatorSource(min_batch_year=settings.min_batch_year),
    ]
    if settings.uses_producthunt:
        sources.append(ProductHuntSource(api_token=settings.producthunt_token))
    return sources


def build_scorer(settings: Settings) -> DealScorer:
    heuristic = HeuristicScorer()
    if settings.uses_gemini:
        return GeminiScorer(
            api_key=settings.gemini_api_key,
            model=settings.gemini_model,
            fallback=heuristic,
        )
    return heuristic


def main() -> None:
    settings = Settings.from_env()
    pipeline = DealflowPipeline(
        sources=build_sources(settings),
        scorer=build_scorer(settings),
        repository=JsonDealRepository(settings.output_path),
        thesis=ThesisPolicy(),
    )
    report = pipeline.run()
    print(report.summary())


if __name__ == "__main__":
    main()
