"use client";

import { useState } from "react";
import { useT } from "../lib/i18n";
import { useSavedAnalyses, type Analysis } from "../lib/savedAnalyses";
import { Modal } from "./Modal";

const VERDICT_STYLE: Record<Analysis["verdict"], string> = {
  strong: "bg-brand-lime/15 text-brand-lime border-brand-lime/30",
  promising: "bg-brand-yellow/15 text-brand-yellow border-brand-yellow/30",
  pass: "bg-red-500/10 text-red-300 border-red-500/30",
  unknown: "bg-white/5 text-white/50 border-white/15",
};

export function AnalyzeModal({ onClose }: { onClose: () => void }) {
  const { t, lang } = useT();
  const { save } = useSavedAnalyses();
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    if (!analysis) return;
    save(analysis);
    setSaved(true);
  }

  async function run() {
    if (!company.trim() || loading) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setSaved(false);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: company.trim(), lang }),
      });
      const data = await response.json();
      if (data.error === "no_key") {
        setError(t("an_nokey"));
      } else if (data.error || !data.analysis) {
        setError(t("an_error"));
      } else {
        setAnalysis(data.analysis as Analysis);
      }
    } catch {
      setError(t("an_error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal onClose={onClose}>
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-white/40 hover:bg-white/10 hover:text-white"
      >
        ✕
      </button>

      <div className="p-6">
        <h2 className="text-xl font-bold text-white">{t("an_title")}</h2>
        <p className="mt-1 text-sm text-white/55">{t("an_sub")}</p>

        <div className="mt-4 flex gap-2">
          <input
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && run()}
            placeholder={t("an_placeholder")}
            autoFocus
            className="flex-1 rounded-lg border border-navy-line bg-navy px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-brand-lime"
          />
          <button
            onClick={run}
            disabled={loading || !company.trim()}
            className="brand-gradient rounded-lg px-4 py-2 text-sm font-semibold text-navy disabled:opacity-40"
          >
            {loading ? t("an_loading") : t("an_button")}
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        {loading && (
          <div className="mt-6 flex items-center gap-3 text-sm text-white/50">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-brand-lime" />
            {t("an_loading")}
          </div>
        )}

        {analysis && (
          <div className="mt-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-white">{analysis.company}</h3>
                <p className="text-sm text-white/55">{analysis.one_liner}</p>
                <p className="mt-1 text-xs text-white/40">
                  {analysis.country}
                  {analysis.sectors?.length ? ` · ${analysis.sectors.join(", ")}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-3xl font-bold brand-text-gradient">
                  {analysis.fit_score}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    VERDICT_STYLE[analysis.verdict]
                  }`}
                >
                  {t(`v_${analysis.verdict}`)}
                </span>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saved}
              className={`mt-4 w-full rounded-lg px-4 py-2 text-sm font-semibold transition ${
                saved
                  ? "border border-brand-lime/30 bg-brand-lime/10 text-brand-lime"
                  : "brand-gradient text-navy hover:scale-[1.01]"
              }`}
            >
              {saved ? `✓ ${t("an_saved")}` : `☆ ${t("an_save")}`}
            </button>

            <p className="mt-4 text-sm leading-relaxed text-white/70">{analysis.summary}</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-brand-lime">
                  {t("an_pros")}
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {analysis.pros?.map((pro, index) => (
                    <li key={index} className="flex gap-2 text-sm text-white/70">
                      <span className="text-brand-lime">+</span>
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-red-300">
                  {t("an_cons")}
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {analysis.cons?.map((con, index) => (
                    <li key={index} className="flex gap-2 text-sm text-white/70">
                      <span className="text-red-400">−</span>
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {analysis.sources?.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-3">
                <h4 className="text-[11px] font-semibold uppercase tracking-wide text-white/40">
                  {t("an_sources")}
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {analysis.sources.map((source, index) => (
                    <a
                      key={index}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="max-w-48 truncate rounded-full border border-navy-line px-2.5 py-0.5 text-xs text-white/55 hover:text-white"
                    >
                      {source.title || source.url} ↗
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
