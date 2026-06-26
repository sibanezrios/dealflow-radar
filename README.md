# Dealflow Radar · Latin Leap

An automated tool that increases Latin Leap's qualified dealflow by continuously
sourcing pre-seed & seed AI startups across **Spanish-speaking LATAM**, scoring each
against the fund's published thesis, and publishing a branded, filterable dashboard —
so a small team reviews the best few, not the raw hundreds.

> Baseline: 60 deals/month. A single run currently surfaces **36 thesis-matched
> startups (70+)** out of 103 scanned — a structured, repeatable top-up rather than a
> one-off scrape.

## How it works

```
GitHub Actions (daily cron)
  → Python pipeline: source → dedupe → thesis filter → score → store
      → data/deals.json (committed)
          → Vercel redeploys → dashboard shows fresh, ranked deals
```

No manual operation each run — the cron triggers the pipeline, the pipeline rewrites
`data/deals.json`, and the dashboard reads it.

## The scoring rubric

Each startup is scored 0–100 against how a **senior early-stage investor at Latin Leap**
evaluates a deal (synthesized from Sequoia, a16z, NfX, YC and Latin Leap's own
[pre-seed guide](https://latinleap.vc/how-to-raise-pre-seed-funding-latin-america/)):

| Weight | Dimension | What it rewards |
|---|---|---|
| 35 | Team | ≥2 co-founders, founder–market fit, ex-operator pedigree, velocity |
| 25 | Market | Path to $100M+ ARR in a large, growing LATAM market |
| 20 | Insight & AI/data moat | Earned secret + proprietary data advantage, not a GPT wrapper |
| 10 | Traction | Customer discovery, pilots, waitlist, early revenue |
| 5 | Why now | Regulatory / infra / behavior unlock |
| 5 | Reachability | A credible warm-intro path |

Hard filters run first: Spanish-speaking LATAM only (Brazil excluded), pre-seed/seed
stage only. 70+ is a thesis match.

### Evidence base

The weighting is not opinion — it mirrors peer-reviewed research on how investors
actually decide. Team (35) and Market (25) dominate because the literature does:

- **Gompers, Gornall, Kaplan & Strebulaev (2020)**, *Journal of Financial Economics* —
  survey of 885 VCs: the team matters more than product or technology, for both
  selection and outcomes. [link](https://www.sciencedirect.com/science/article/abs/pii/S0304405X19301680)
- **Bernstein, Korteweg & Laws (2017)**, *Journal of Finance* — randomized field
  experiment on AngelList: investors respond causally to the founding team, not to
  traction or existing lead investors. [link](https://onlinelibrary.wiley.com/doi/abs/10.1111/jofi.12470)
- **Kaplan, Sensoy & Strömberg (2009)**, *Journal of Finance* — "jockey vs horse": 44%
  of CEOs are replaced by IPO while the business line stays stable, so the market (the
  horse) deserves heavy weight too. [link](https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1540-6261.2008.01429.x)
- **Unger, Rauch, Frese & Rosenbusch (2011)**, *Journal of Business Venturing* —
  meta-analysis of 70 samples (N≈24,733): founder human capital predicts success,
  strongest for acquired skills and task-related experience. [link](https://www.sciencedirect.com/science/article/abs/pii/S0883902609000998)

Further reading: Kaplan & Strömberg (2004, *J. Finance*) on real VC investment memos;
MacMillan, Siegel & Narasimha (1985, *J. Business Venturing*) on entrepreneur-centric
criteria; Lerner & Nanda (2020, *J. Economic Perspectives*) and Kerr, Nanda &
Rhodes-Kropf (2014, *JEP*) on VC and entrepreneurial experimentation.

## Architecture

The pipeline follows clean architecture — the domain depends on nothing, and concrete
sources/scorers/storage are swapped at the composition root (`pipeline/main.py`).

```
pipeline/
  domain/            entities · rubric (ThesisPolicy) · ports (interfaces)
  application/       DealflowPipeline use case (depends only on ports)
  infrastructure/
    sources/         YCombinatorSource             (implements CandidateSource)
    scoring/         ClaudeScorer, HeuristicScorer (implement DealScorer)
    storage/         JsonDealRepository            (implements DealRepository)
  config.py · main.py
app/                 Next.js dashboard (reads data/deals.json)
data/deals.json      pipeline output
```

Adding a source (Product Hunt, accelerator batches, funding RSS) = one new class
implementing `CandidateSource`, registered in `main.py`. Nothing else changes.

## Scoring engine

- **With `ANTHROPIC_API_KEY`** → `ClaudeScorer` scores each company with Claude using the
  rubric as a tool schema (structured, AI-driven — matching the fund's own thesis).
- **Without a key** → `HeuristicScorer`, a rubric-faithful fallback, so the tool runs and
  demos with zero credentials. `ClaudeScorer` also falls back to it on any API error.

## Analyze any company (on-demand AI)

Beyond the scored pipeline, the dashboard has an **"Analyze a company"** button: type any
company and an AI agent researches it on the web (Google Search grounding via **Gemini**)
and returns a verdict, fit score, pros/cons, and sources — judged against the same thesis.
Set `GEMINI_API_KEY` to enable it (it degrades gracefully with a prompt when unset).

Gemini is used here specifically because its native Google Search grounding + free tier
make on-demand web research cost-effective; the offline scoring pipeline stays
provider-independent (heuristic by default, Claude optional).

## Internationalization

The UI ships in **ES / EN / DE** via a language switcher. Static chrome and the rubric are
translated from a dictionary; per-deal text (company descriptions, AI notes) is translated
live client-side on demand.

## Run it locally

```bash
# 1. Generate fresh data (no API key needed)
npm run pipeline
#    or, for AI scoring:
ANTHROPIC_API_KEY=sk-ant-... npm run pipeline

# 2. Run the dashboard
npm install
npm run dev          # http://localhost:3000
```

## Deploy

- **Dashboard** → Vercel (import the repo, zero config).
- **Automation** → push to GitHub; `.github/workflows/dealflow.yml` runs daily. Add
  `ANTHROPIC_API_KEY` under repo Settings → Secrets to enable AI scoring.

## Sources

The demo runs on **Y Combinator's free public API** — no credentials required, updated
continuously, and structured enough to filter by country, batch year, and sector out of the box.

| Source | Status | Requires |
|---|---|---|
| Y Combinator | Active | — |
| Product Hunt | Optional | `PRODUCTHUNT_TOKEN` |

Any structured public source (accelerator batches, funding RSS, AngelList) can be added as a
new class implementing `CandidateSource` and registered in `main.py` — nothing else changes.

## Design decisions

- **Sources are public, compliant, and reliably automatable.** **LinkedIn scraping is
  intentionally avoided** (ToS + fragility). Crunchbase is the professional-grade fallback
  for breadth; accelerator-specific sources (SUP) provide LATAM depth.
- **JSON-as-store** keeps the demo bulletproof and dependency-free; the `DealRepository`
  port means swapping to Supabase/Postgres is a one-class change.
- **Quality over volume** — the rubric and 70+ threshold surface a short, defensible list,
  which is what a small fund actually needs.
