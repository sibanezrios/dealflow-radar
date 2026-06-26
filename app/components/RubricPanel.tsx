"use client";

import { RUBRIC } from "../lib/rubric";
import { useT } from "../lib/i18n";

export function RubricPanel() {
  const { t } = useT();
  return (
    <section className="rounded-2xl border border-navy-line bg-navy-soft p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-white/50">
        {t("r_head")}
      </h2>
      <p className="mt-1 text-sm text-white/55">{t("r_intro")}</p>
      <div className="mt-4 space-y-3">
        {RUBRIC.map((dimension) => (
          <div key={dimension.key}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-white">{t(`dim_${dimension.key}`)}</span>
              <span className="font-mono text-xs text-white/45">
                {t("pts", { n: dimension.weight })}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="brand-gradient h-full rounded-full"
                style={{ width: `${dimension.weight}%` }}
              />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/50">
              {t(`dimd_${dimension.key}`)}
            </p>
            <a
              href={dimension.citation.url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-[10px] text-white/25 hover:text-brand-lime transition-colors"
            >
              📄 {dimension.citation.label} ↗
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
