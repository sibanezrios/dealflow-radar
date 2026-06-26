"use client";

import { useMemo, useState } from "react";
import type { Deal } from "../lib/deals";
import { useT } from "../lib/i18n";
import { DealCard } from "./DealCard";
import { DealModal } from "./DealModal";
import { CompareModal } from "./CompareModal";

const ALL = "All";
const MAX_COMPARE = 4;

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort();
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const { t } = useT();
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-white/50">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-navy-line bg-navy-soft px-3 py-2 text-sm text-white outline-none focus:border-brand-lime"
      >
        {[ALL, ...options].map((option) => (
          <option key={option} value={option} className="bg-navy-soft">
            {option === ALL ? t("f_all") : option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Dashboard({ deals }: { deals: Deal[] }) {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(ALL);
  const [sector, setSector] = useState(ALL);
  const [stage, setStage] = useState(ALL);
  const [minScore, setMinScore] = useState(0);
  const [qualifiedOnly, setQualifiedOnly] = useState(false);

  const [openDealId, setOpenDealId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const countries = useMemo(() => uniqueSorted(deals.map((d) => d.country)), [deals]);
  const sectors = useMemo(() => uniqueSorted(deals.flatMap((d) => d.sectors)), [deals]);
  const stages = useMemo(() => uniqueSorted(deals.map((d) => d.stage)), [deals]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return deals.filter((deal) => {
      if (country !== ALL && deal.country !== country) return false;
      if (sector !== ALL && !deal.sectors.includes(sector)) return false;
      if (stage !== ALL && deal.stage !== stage) return false;
      if (deal.fit_score < minScore) return false;
      if (qualifiedOnly && !deal.is_qualified) return false;
      if (needle) {
        const haystack = [
          deal.name,
          deal.one_liner,
          deal.description,
          deal.rationale,
          deal.country,
          ...deal.sectors,
          ...deal.matched_signals,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [deals, query, country, sector, stage, minScore, qualifiedOnly]);

  const openDeal = deals.find((deal) => deal.id === openDealId) ?? null;
  const selectedDeals = deals.filter((deal) => selectedIds.includes(deal.id));

  function toggleSelect(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= MAX_COMPARE) return current;
      return [...current, id];
    });
  }

  return (
    <div>
      <div className="border-b border-navy-line bg-navy">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-6 md:flex md:flex-wrap md:items-end md:gap-4">
          <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-white/50 sm:col-span-3 md:flex-1">
            {t("f_search")}
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("f_search_ph")}
              className="w-full rounded-lg border border-navy-line bg-navy-soft px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-brand-lime md:min-w-48"
            />
          </label>
          <Select label={t("f_country")} value={country} options={countries} onChange={setCountry} />
          <Select label={t("f_sector")} value={sector} options={sectors} onChange={setSector} />
          <Select label={t("f_stage")} value={stage} options={stages} onChange={setStage} />
          <label className="flex flex-col gap-1 text-xs font-medium text-white/50">
            {t("f_minfit")} · {minScore}
            <input
              type="range"
              min={0}
              max={100}
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value))}
              className="mt-2 w-full accent-brand-lime md:w-36"
            />
          </label>
          <button
            onClick={() => setQualifiedOnly((value) => !value)}
            className={`col-span-2 rounded-lg px-3 py-2 text-sm font-semibold transition sm:col-span-1 md:col-span-1 ${
              qualifiedOnly
                ? "brand-gradient text-navy"
                : "border border-navy-line bg-navy-soft text-white/70"
            }`}
          >
            {t("f_thesis")}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <p className="mb-4 text-sm text-white/50">
          {t("showing", { n: filtered.length, total: deals.length })}
        </p>
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center text-white/40">
            {t("no_results")}
          </div>
        ) : (
          <div className="scroll-area max-h-[74vh] overflow-x-hidden overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-3 pb-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filtered.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  selected={selectedIds.includes(deal.id)}
                  onOpen={() => setOpenDealId(deal.id)}
                  onToggleSelect={() => toggleSelect(deal.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedDeals.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-5">
          <div className="flex items-center gap-4 rounded-full border border-navy-line bg-navy px-5 py-3 shadow-2xl">
            <span className="text-sm text-white/70">
              {t("t_selected", { n: selectedDeals.length })}
              {selectedDeals.length >= MAX_COMPARE && (
                <span className="text-white/40"> · {t("t_max")}</span>
              )}
            </span>
            <button
              onClick={() => setComparing(true)}
              disabled={selectedDeals.length < 2}
              className="brand-gradient rounded-full px-4 py-1.5 text-sm font-semibold text-navy disabled:opacity-40"
            >
              {t("compare")}
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="text-sm text-white/50 hover:text-white"
            >
              {t("t_clear")}
            </button>
          </div>
        </div>
      )}

      {openDeal && (
        <DealModal
          deal={openDeal}
          selected={selectedIds.includes(openDeal.id)}
          onToggleSelect={() => toggleSelect(openDeal.id)}
          onClose={() => setOpenDealId(null)}
        />
      )}

      {comparing && selectedDeals.length >= 2 && (
        <CompareModal
          deals={selectedDeals}
          onRemove={(id) => toggleSelect(id)}
          onClose={() => setComparing(false)}
        />
      )}
    </div>
  );
}
