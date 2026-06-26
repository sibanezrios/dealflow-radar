"use client";

import { useState } from "react";
import type { RunReport } from "../lib/deals";
import { useT } from "../lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { AnalyzeModal } from "./AnalyzeModal";

function formatTimestamp(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Mexico_City",
  });
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs uppercase tracking-wide text-white/45">{label}</div>
    </div>
  );
}

export function Hero({ run, generatedAt }: { run: RunReport; generatedAt: string }) {
  const { t } = useT();
  const [analyzeOpen, setAnalyzeOpen] = useState(false);

  return (
    <header className="bg-navy">
      <div className="mx-auto max-w-7xl px-6 pt-8 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Dealflow <span className="brand-text-gradient">Radar</span>
            </h1>
            <p className="mt-1 text-sm text-white/45">{t("hero_sub")}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <LanguageSwitcher />
            <span className="max-w-[200px] truncate rounded-full border border-navy-line px-3 py-1 text-xs font-medium text-white/50 sm:max-w-none">
              {t("last_run")} · {formatTimestamp(generatedAt)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 sm:mt-8 sm:gap-4">
          <button
            onClick={() => setAnalyzeOpen(true)}
            className="brand-gradient shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold text-navy transition hover:scale-[1.03]"
          >
            ✨ {t("an_open")}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4 sm:mt-8 sm:gap-x-10">
          <Stat value={run.candidates_seen} label={t("stat_scanned")} />
          <Stat value={run.scored} label={t("stat_onthesis")} />
          <Stat value={run.qualified} label={t("stat_matches")} />
          <Stat
            value={run.sources_used.slice(0, 3).join(", ") || "—"}
            label={t("stat_sources")}
          />
        </div>
      </div>

      {analyzeOpen && <AnalyzeModal onClose={() => setAnalyzeOpen(false)} />}
    </header>
  );
}
