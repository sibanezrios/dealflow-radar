"use client";

import { useState } from "react";
import { useT } from "../lib/i18n";
import { useSavedAnalyses, type SavedAnalysis } from "../lib/savedAnalyses";
import { RUBRIC } from "../lib/rubric";

const VERDICT_BAR: Record<SavedAnalysis["verdict"], string> = {
  strong: "bg-brand-lime",
  promising: "bg-brand-yellow",
  pass: "bg-red-400",
  unknown: "bg-white/20",
};

const VERDICT_TEXT: Record<SavedAnalysis["verdict"], string> = {
  strong: "text-brand-lime",
  promising: "text-brand-yellow",
  pass: "text-red-300",
  unknown: "text-white/40",
};

function MiniBar({ value, max, verdict }: { value: number; max: number; verdict: SavedAnalysis["verdict"] }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full ${VERDICT_BAR[verdict]}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function SavedCard({ analysis, onDelete }: { analysis: SavedAnalysis; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useT();
  const date = new Date(analysis.saved_at).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <article className="flex flex-col rounded-2xl border border-navy-line bg-navy-soft overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex items-start gap-3 p-4 text-left hover:bg-white/[0.03] transition"
      >
        {/* Score circle */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold ${VERDICT_TEXT[analysis.verdict]} bg-white/5`}
        >
          {analysis.fit_score}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-white">{analysis.company}</span>
            <span className={`shrink-0 text-[10px] font-semibold uppercase tracking-wide ${VERDICT_TEXT[analysis.verdict]}`}>
              {t(`v_${analysis.verdict}`)}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-white/45">{analysis.one_liner}</p>
          <p className="mt-0.5 text-[10px] text-white/25">
            {analysis.country}{analysis.sectors?.length ? ` · ${analysis.sectors[0]}` : ""} · {date}
          </p>
        </div>

        <span className="shrink-0 text-xs text-white/25 mt-1">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div className="border-t border-white/8 px-4 pb-4 pt-3">
          {/* Dimension mini-bars */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {RUBRIC.map((axis) => (
              <div key={axis.key}>
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="text-[10px] text-white/40">{t(`dim_${axis.key}`)}</span>
                  <span className="font-mono text-[10px] text-white/50">
                    {analysis.dimensions[axis.key] ?? 0}/{axis.weight}
                  </span>
                </div>
                <MiniBar
                  value={analysis.dimensions[axis.key] ?? 0}
                  max={axis.weight}
                  verdict={analysis.verdict}
                />
              </div>
            ))}
          </div>

          {analysis.summary && (
            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-white/55">{analysis.summary}</p>
          )}

          <div className="mt-3 flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {analysis.pros?.slice(0, 2).map((pro, i) => (
                <span key={i} className="rounded-full bg-brand-lime/10 px-2 py-0.5 text-[10px] text-brand-lime">
                  + {pro.length > 30 ? pro.slice(0, 29) + "…" : pro}
                </span>
              ))}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="shrink-0 text-xs text-white/25 hover:text-red-300 transition"
            >
              {t("sv_delete")}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export function SavedAnalysesSection() {
  const { t } = useT();
  const { saved, remove } = useSavedAnalyses();

  if (saved.length === 0) return null;

  return (
    <section className="border-t border-navy-line bg-navy">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-2xl font-bold text-white">{t("sv_head")}</h2>
        <p className="mt-1 text-sm text-white/45">{t("sv_sub")}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((analysis) => (
            <SavedCard
              key={analysis.id}
              analysis={analysis}
              onDelete={() => remove(analysis.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
