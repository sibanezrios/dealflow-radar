"use client";

import type { Deal } from "../lib/deals";
import { RUBRIC } from "../lib/rubric";
import { useT, useTranslatedText } from "../lib/i18n";
import { Modal } from "./Modal";
import { LogoAvatar } from "./LogoAvatar";

type CompareModalProps = {
  deals: Deal[];
  onRemove: (id: string) => void;
  onClose: () => void;
};

function isUniqueMax(values: number[], value: number): boolean {
  const max = Math.max(...values);
  return value === max && values.filter((v) => v === max).length === 1;
}

export function CompareModal({ deals, onRemove, onClose }: CompareModalProps) {
  const { t } = useT();
  const columns = `170px repeat(${deals.length}, minmax(150px, 1fr))`;
  const totals = deals.map((deal) => deal.fit_score);

  return (
    <Modal onClose={onClose} wide>
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-white/40 hover:bg-white/10 hover:text-white"
      >
        ✕
      </button>

      <div className="p-6">
        <h2 className="text-lg font-bold text-white">{t("c_title", { n: deals.length })}</h2>
        <p className="mt-1 text-xs text-white/45">{t("c_sub")}</p>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-fit">
            <div className="grid items-end gap-px" style={{ gridTemplateColumns: columns }}>
              <div />
              {deals.map((deal) => (
                <div key={deal.id} className="px-2 pb-3 text-center">
                  <div className="flex justify-center">
                    <LogoAvatar name={deal.name} src={deal.logo_url} />
                  </div>
                  <div className="mt-2 truncate text-sm font-semibold text-white">
                    {deal.name}
                  </div>
                  <div className="text-xs text-white/45">
                    {deal.flag} {deal.country}
                  </div>
                  <button
                    onClick={() => onRemove(deal.id)}
                    className="mt-1 text-[11px] text-white/35 hover:text-red-400"
                  >
                    {t("c_remove")}
                  </button>
                </div>
              ))}
            </div>

            <Row label={t("s_fit")} columns={columns} strong>
              {deals.map((deal) => (
                <Cell
                  key={deal.id}
                  value={deal.fit_score}
                  weight={100}
                  best={isUniqueMax(totals, deal.fit_score)}
                />
              ))}
            </Row>

            {RUBRIC.map((dimension) => {
              const values = deals.map((deal) => deal.dimensions[dimension.key]);
              return (
                <Row key={dimension.key} label={t(`dim_${dimension.key}`)} columns={columns}>
                  {deals.map((deal) => {
                    const value = deal.dimensions[dimension.key];
                    return (
                      <Cell
                        key={deal.id}
                        value={value}
                        weight={dimension.weight}
                        best={isUniqueMax(values, value)}
                      />
                    );
                  })}
                </Row>
              );
            })}

            <div
              className="mt-2 grid gap-px border-t border-white/10 pt-3"
              style={{ gridTemplateColumns: columns }}
            >
              <div className="px-2 text-xs font-medium text-white/50">{t("c_read")}</div>
              {deals.map((deal) => (
                <ReadCell key={deal.id} text={deal.rationale} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Row({
  label,
  columns,
  strong = false,
  children,
}: {
  label: string;
  columns: string;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="grid items-center gap-px border-t border-white/8"
      style={{ gridTemplateColumns: columns }}
    >
      <div
        className={`px-2 py-2.5 text-xs font-medium ${
          strong ? "text-white" : "text-white/55"
        }`}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

function ReadCell({ text }: { text: string }) {
  const translated = useTranslatedText(text);
  return <div className="px-2 text-xs leading-relaxed text-white/55">{translated}</div>;
}

function Cell({
  value,
  weight,
  best,
}: {
  value: number;
  weight: number;
  best: boolean;
}) {
  const fill = Math.round((value / weight) * 100);
  return (
    <div className="px-3 py-2.5">
      <div className="flex items-baseline justify-center gap-0.5 font-mono text-sm">
        <span className={best ? "font-bold text-brand-lime" : "font-semibold text-white/80"}>
          {value}
        </span>
        <span className="text-xs text-white/30">/{weight}</span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${best ? "brand-gradient" : "bg-white/25"}`}
          style={{ width: `${fill}%` }}
        />
      </div>
    </div>
  );
}
