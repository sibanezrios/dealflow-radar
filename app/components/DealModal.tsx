"use client";

import type { Deal } from "../lib/deals";
import { RUBRIC, type RubricDimension } from "../lib/rubric";
import { useT, useTranslatedText, useTranslatedTexts, type Lang } from "../lib/i18n";
import { normalizeSignal, normalizeFlag } from "../lib/normalizeChip";
import { Modal } from "./Modal";
import { LogoAvatar } from "./LogoAvatar";
import { ScorePill } from "./ScorePill";

type DealModalProps = {
  deal: Deal;
  selected: boolean;
  onToggleSelect: () => void;
  onClose: () => void;
};

export function DealModal({ deal, selected, onToggleSelect, onClose }: DealModalProps) {
  const { t, lang } = useT();
  const reference = deal.source_url || deal.website;
  const oneLiner = useTranslatedText(deal.one_liner);
  const description = useTranslatedText(deal.description);
  const signals = useTranslatedTexts(deal.matched_signals.map((s) => normalizeSignal(s, lang as Lang)));
  const flags = useTranslatedTexts(deal.red_flags.map((f) => normalizeFlag(f, lang as Lang)));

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
        <div className="flex items-start gap-4 pr-8">
          <LogoAvatar name={deal.name} src={deal.logo_url} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-white/45">
              <span>{deal.flag}</span>
              <span className="font-medium text-white/70">{deal.country}</span>
              <span>·</span>
              <span className="capitalize">{deal.stage}</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">{deal.name}</h2>
            <p className="text-sm text-white/60">{oneLiner}</p>
          </div>
          <ScorePill score={deal.fit_score} qualified={deal.is_qualified} />
        </div>

        {deal.description && deal.description !== deal.one_liner && (
          <p className="mt-4 text-sm leading-relaxed text-white/65">{description}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-1.5">
          {signals.map((signal, i) => (
            <span
              key={i}
              className="rounded-full border border-brand-lime/30 bg-brand-lime/10 px-2.5 py-0.5 text-xs font-medium text-brand-lime"
            >
              {signal}
            </span>
          ))}
          {flags.map((flag, i) => (
            <span
              key={i}
              className="rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300"
            >
              ⚠ {flag}
            </span>
          ))}
        </div>

        <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-white/50">
          {t("m_why")} · {deal.fit_score}/100
        </h3>
        <div className="mt-3 space-y-3">
          {RUBRIC.map((dimension) => (
            <DimensionRow
              key={dimension.key}
              dimension={dimension}
              value={deal.dimensions[dimension.key]}
              note={deal.dimension_notes[dimension.key] ?? ""}
              reference={reference}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <button
            onClick={onToggleSelect}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              selected
                ? "brand-gradient text-navy"
                : "border border-white/20 text-white/70 hover:border-white/40"
            }`}
          >
            {selected ? t("m_in") : t("m_add")}
          </button>
          <div className="flex items-center gap-4 text-sm">
            {deal.source_url && (
              <a
                href={deal.source_url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-white/50 hover:text-white"
              >
                {deal.source} · {deal.source_detail} ↗
              </a>
            )}
            {deal.website && (
              <a
                href={deal.website}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-brand-lime hover:underline"
              >
                {t("m_open")}
              </a>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function DimensionRow({
  dimension,
  value,
  note,
  reference,
}: {
  dimension: RubricDimension;
  value: number;
  note: string;
  reference: string;
}) {
  const { t } = useT();
  const translatedNote = useTranslatedText(note);
  const fill = Math.round((value / dimension.weight) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-white">{t(`dim_${dimension.key}`)}</span>
        <span className="font-mono text-xs text-white/40">
          {value}/{dimension.weight}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="brand-gradient h-full rounded-full"
          style={{ width: `${fill}%` }}
        />
      </div>
      {note && (
        <p className="mt-1 text-xs leading-relaxed text-white/55">
          {translatedNote}{" "}
          {reference && (
            <a
              href={reference}
              target="_blank"
              rel="noreferrer"
              className="whitespace-nowrap font-medium text-brand-lime hover:underline"
            >
              {t("m_ref")}
            </a>
          )}
        </p>
      )}
    </div>
  );
}
