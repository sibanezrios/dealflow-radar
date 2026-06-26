"use client";

import type { Deal } from "../lib/deals";
import { useT, useTranslatedText, useTranslatedTexts, type Lang } from "../lib/i18n";
import { normalizeSignal, normalizeFlag } from "../lib/normalizeChip";
import { LogoAvatar } from "./LogoAvatar";
import { ScorePill } from "./ScorePill";

function SignalChip({ label }: { label: string }) {
  const short = label.length > 22 ? label.slice(0, 21) + "…" : label;
  return (
    <span
      title={label}
      className="max-w-full truncate rounded-full border border-brand-lime/30 bg-brand-lime/10 px-2.5 py-0.5 text-xs font-medium text-brand-lime"
    >
      {short}
    </span>
  );
}

function FlagChip({ label }: { label: string }) {
  const short = label.length > 22 ? label.slice(0, 21) + "…" : label;
  return (
    <span
      title={label}
      className="max-w-full truncate rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300"
    >
      ⚠ {short}
    </span>
  );
}

function shortBatch(detail: string): string {
  const match = detail.match(/(Winter|Summer|Spring|Fall)\s+(\d{4})/i);
  if (!match) return detail;
  return `${match[1]} ${match[2].slice(2)}`;
}

type DealCardProps = {
  deal: Deal;
  selected: boolean;
  onOpen: () => void;
  onToggleSelect: () => void;
};

export function DealCard({ deal, selected, onOpen, onToggleSelect }: DealCardProps) {
  const { t, lang } = useT();
  const oneLiner = useTranslatedText(deal.one_liner);
  const rawSignals = deal.matched_signals.slice(0, 2).map((s) => normalizeSignal(s, lang as Lang));
  const rawFlags = deal.red_flags.slice(0, 1).map((f) => normalizeFlag(f, lang as Lang));
  const signals = useTranslatedTexts(rawSignals);
  const flags = useTranslatedTexts(rawFlags);
  return (
    <article
      onClick={onOpen}
      className={`flex cursor-pointer flex-col gap-3 rounded-2xl border bg-navy-soft p-4 transition hover:-translate-y-0.5 hover:border-navy-line hover:bg-[#23262f] ${
        selected ? "border-brand-lime ring-2 ring-brand-lime/30" : "border-navy-line"
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <LogoAvatar name={deal.name} src={deal.logo_url} />
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-white/40">
            <span>{deal.flag}</span>
            <span className="font-medium text-white/70">{deal.country}</span>
            <span className="text-white/20">·</span>
            <span title={`${deal.source} · ${deal.source_detail}`}>
              {deal.source_detail ? shortBatch(deal.source_detail) : deal.source}
            </span>
          </div>
          <h3 className="mt-0.5 truncate text-base font-semibold text-white">{deal.name}</h3>
          {deal.sectors.length > 0 && (
            <p className="mt-0.5 truncate text-[11px] text-white/30">
              {deal.sectors.slice(0, 2).join(" · ")}
            </p>
          )}
        </div>
        <ScorePill score={deal.fit_score} qualified={deal.is_qualified} />
      </div>

      <p className="line-clamp-2 text-sm leading-snug text-white/60">{oneLiner}</p>

      <div className="flex min-w-0 flex-wrap gap-1.5 overflow-hidden">
        {signals.map((signal, i) => (
          <SignalChip key={i} label={signal} />
        ))}
        {flags.length > 0 && <FlagChip label={flags[0]} />}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/8 pt-3 text-xs text-white/45">
        <label
          onClick={(event) => {
            event.stopPropagation();
            onToggleSelect();
          }}
          className="flex cursor-pointer items-center gap-1.5 font-medium text-white/55 hover:text-white"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
              selected
                ? "brand-gradient border-transparent text-navy"
                : "border-white/30"
            }`}
          >
            {selected ? "✓" : ""}
          </span>
          {t("compare")}
        </label>
        <span className="font-medium text-brand-lime">{t("card_why")}</span>
      </div>
    </article>
  );
}
