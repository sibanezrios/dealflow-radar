"use client";

import type { RunReport } from "../lib/deals";
import { useT } from "../lib/i18n";
import { RUBRIC } from "../lib/rubric";

const EVIDENCE = [
  {
    findingKey: "ev1",
    cite: "Gompers, Gornall, Kaplan & Strebulaev (2020) · J. Financial Economics",
    url: "https://www.sciencedirect.com/science/article/abs/pii/S0304405X19301680",
    supports: "dim_team",
  },
  {
    findingKey: "ev2",
    cite: "Bernstein, Korteweg & Laws (2017) · J. Finance · randomized experiment",
    url: "https://onlinelibrary.wiley.com/doi/abs/10.1111/jofi.12470",
    supports: "dim_team",
  },
  {
    findingKey: "ev3",
    cite: "Kaplan, Sensoy & Strömberg (2009) · J. Finance",
    url: "https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1540-6261.2008.01429.x",
    supports: "dim_market",
  },
  {
    findingKey: "ev4",
    cite: "Unger, Rauch, Frese & Rosenbusch (2011) · J. Business Venturing · meta-analysis",
    url: "https://www.sciencedirect.com/science/article/abs/pii/S0883902609000998",
    supports: "dim_team",
  },
];

const STEPS = [
  { n: "1", titleKey: "pipe1_t", bodyKey: "pipe1_b" },
  { n: "2", titleKey: "pipe2_t", bodyKey: "pipe2_b" },
  { n: "3", titleKey: "pipe3_t", bodyKey: "pipe3_b" },
  { n: "4", titleKey: "pipe4_t", bodyKey: "pipe4_b" },
];

export function Methodology({ run }: { run: RunReport }) {
  const { t } = useT();
  return (
    <>
      <div className="bg-navy">
        {/* ── 1. Rubric grid ── */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-white">{t("r_head")}</h2>
            <p className="mt-1 text-sm text-white/50">{t("r_intro")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RUBRIC.map((dim) => (
              <div
                key={dim.key}
                className="flex flex-col gap-3 rounded-2xl border border-navy-line bg-navy-soft p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{t(`dim_${dim.key}`)}</span>
                  <span className="font-mono text-xs text-white/40">
                    {t("pts", { n: dim.weight })}
                  </span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="brand-gradient h-full rounded-full"
                    style={{ width: `${dim.weight}%` }}
                  />
                </div>
                <p className="flex-1 text-sm leading-relaxed text-white/60">
                  {t(`dimd_${dim.key}`)}
                </p>
                <a
                  href={dim.citation.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto text-[11px] text-white/25 transition-colors hover:text-brand-lime"
                >
                  📄 {dim.citation.label} ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        <div className="border-t border-navy-line" />

        {/* ── 2. Pipeline steps ── */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-white">{t("me_head")}</h2>
            <p className="mt-1 text-sm text-white/50">{t("pipe_intro")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.n}
                className="flex flex-col gap-3 rounded-2xl border border-navy-line bg-navy-soft p-5"
              >
                <div className="brand-gradient flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-navy">
                  {step.n}
                </div>
                <p className="font-semibold text-white">{t(step.titleKey)}</p>
                <p className="text-sm leading-relaxed text-white/55">{t(step.bodyKey)}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="border-t border-navy-line" />

        {/* ── 3. Evidence ── */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-white">{t("ev_head")}</h2>
            <p className="mt-1 text-sm text-white/50">{t("ev_intro")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {EVIDENCE.map((item) => (
              <div
                key={item.findingKey}
                className="flex flex-col gap-4 rounded-2xl border border-navy-line bg-navy-soft p-5"
              >
                <p className="flex-1 text-sm leading-relaxed text-white/70">
                  {t(item.findingKey)}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-4">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-brand-lime hover:underline"
                  >
                    {item.cite} ↗
                  </a>
                  <span className="shrink-0 rounded-full border border-brand-lime/30 bg-brand-lime/10 px-2.5 py-1 text-[11px] font-medium text-brand-lime">
                    {t("ev_supports")}: {t(item.supports)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="border-t border-navy-line bg-navy py-6 text-center text-xs text-white/35">
        {t("footer")}
      </footer>
    </>
  );
}
