"use client";

import { useEffect, useMemo, useState } from "react";
import type { Deal, Dimensions } from "../lib/deals";
import { RUBRIC } from "../lib/rubric";
import { useT } from "../lib/i18n";
import { useSavedAnalyses } from "../lib/savedAnalyses";

type Entity = {
  id: string;
  name: string;
  fit_score: number;
  dimensions: Dimensions;
  kind: "saved" | "deal";
};

const PALETTE = ["#c4d82e", "#38bdf8", "#f472b6", "#fb923c", "#a78bfa", "#34d399"];
const MAX_SELECTED = PALETTE.length;

function colorFor(index: number): string {
  return PALETTE[index % PALETTE.length];
}

export function ComparisonSection({ deals }: { deals: Deal[] }) {
  const { t } = useT();
  const { saved, remove } = useSavedAnalyses();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const available = useMemo<Entity[]>(() => {
    const fromSaved: Entity[] = saved.map((item) => ({
      id: item.id,
      name: item.company,
      fit_score: item.fit_score,
      dimensions: item.dimensions,
      kind: "saved",
    }));
    const fromDeals: Entity[] = deals.map((deal) => ({
      id: deal.id,
      name: deal.name,
      fit_score: deal.fit_score,
      dimensions: deal.dimensions,
      kind: "deal",
    }));
    return [...fromSaved, ...fromDeals];
  }, [saved, deals]);

  // Auto-include saved analyses as they appear; drop ids that no longer exist.
  useEffect(() => {
    setSelectedIds((current) => {
      const ids = new Set(available.map((entity) => entity.id));
      const next = current.filter((id) => ids.has(id));
      for (const item of saved) {
        if (!next.includes(item.id) && next.length < MAX_SELECTED) next.push(item.id);
      }
      return next;
    });
  }, [available, saved]);

  const selected = useMemo(
    () =>
      selectedIds
        .map((id) => available.find((entity) => entity.id === id))
        .filter((entity): entity is Entity => Boolean(entity)),
    [selectedIds, available],
  );

  function toggle(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= MAX_SELECTED) return current;
      return [...current, id];
    });
  }

  const dealOptions = deals.filter((deal) => !selectedIds.includes(deal.id));

  return (
    <section className="border-t border-navy-line bg-navy">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-2xl font-bold text-white">{t("cmp_head")}</h2>
        <p className="mt-1 max-w-2xl text-sm text-white/45">{t("cmp_sub")}</p>

        {/* Selected company chips */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {selected.map((entity, index) => (
            <span
              key={entity.id}
              className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-white"
              style={{ borderColor: colorFor(index), backgroundColor: `${colorFor(index)}1a` }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: colorFor(index) }}
              />
              {entity.name}
              <span className="text-white/40">{entity.fit_score}</span>
              <button
                onClick={() => toggle(entity.id)}
                className="text-white/40 hover:text-white"
                aria-label="remove"
              >
                ✕
              </button>
            </span>
          ))}

          {dealOptions.length > 0 && selected.length < MAX_SELECTED && (
            <select
              value=""
              onChange={(event) => event.target.value && toggle(event.target.value)}
              className="rounded-full border border-navy-line bg-navy-soft px-3 py-1.5 text-xs text-white/70 outline-none focus:border-brand-lime"
            >
              <option value="">{t("cmp_add")}</option>
              {dealOptions.map((deal) => (
                <option key={deal.id} value={deal.id} className="bg-navy-soft">
                  {deal.name} · {deal.fit_score}
                </option>
              ))}
            </select>
          )}
        </div>

        {selected.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 py-16 text-center text-sm text-white/40">
            {saved.length === 0 ? t("cmp_empty") : t("cmp_pick")}
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-navy-line bg-navy-soft p-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/50">
                {t("cmp_radar")}
              </h3>
              <RadarChart entities={selected} />
            </div>
            <div className="rounded-2xl border border-navy-line bg-navy-soft p-5">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-white/50">
                {t("cmp_fit")}
              </h3>
              <FitBars entities={selected} />
              <DimensionTable entities={selected} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function RadarChart({ entities }: { entities: Entity[] }) {
  const { t } = useT();
  const size = 320;
  const center = size / 2;
  const radius = 108;
  const axes = RUBRIC;
  const step = (Math.PI * 2) / axes.length;

  const point = (axisIndex: number, fraction: number) => {
    const angle = -Math.PI / 2 + axisIndex * step;
    return {
      x: center + radius * fraction * Math.cos(angle),
      y: center + radius * fraction * Math.sin(angle),
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];

  function wrapLabel(text: string, x: number, anchor: string) {
    const words = text.split(" ");
    if (words.length <= 2) return <tspan>{text}</tspan>;
    const half = Math.ceil(words.length / 2);
    const line1 = words.slice(0, half).join(" ");
    const line2 = words.slice(half).join(" ");
    return (
      <>
        <tspan x={x} dy="-0.6em">{line1}</tspan>
        <tspan x={x} dy="1.2em">{line2}</tspan>
      </>
    );
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} overflow="visible" className="mx-auto w-full max-w-sm">
      {/* grid rings */}
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={axes
            .map((_, index) => {
              const p = point(index, ring);
              return `${p.x},${p.y}`;
            })
            .join(" ")}
          fill="none"
          stroke="#2c2f3a"
          strokeWidth={1}
        />
      ))}

      {/* axis lines + labels */}
      {axes.map((axis, index) => {
        const edge = point(index, 1);
        const label = point(index, 1.22);
        const anchor =
          Math.abs(label.x - center) < 8 ? "middle" : label.x > center ? "start" : "end";
        return (
          <g key={axis.key}>
            <line x1={center} y1={center} x2={edge.x} y2={edge.y} stroke="#2c2f3a" strokeWidth={1} />
            <text
              x={label.x}
              y={label.y}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-white/55"
              style={{ fontSize: 10 }}
            >
              {wrapLabel(t(`dim_${axis.key}`), label.x, anchor)}
            </text>
          </g>
        );
      })}

      {/* entity polygons */}
      {entities.map((entity, entityIndex) => {
        const color = colorFor(entityIndex);
        const points = axes
          .map((axis, index) => {
            const value = entity.dimensions[axis.key] ?? 0;
            const fraction = axis.weight ? value / axis.weight : 0;
            const p = point(index, Math.max(0, Math.min(fraction, 1)));
            return `${p.x},${p.y}`;
          })
          .join(" ");
        return (
          <polygon
            key={entity.id}
            points={points}
            fill={color}
            fillOpacity={0.12}
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

function FitBars({ entities }: { entities: Entity[] }) {
  const ranked = [...entities].sort((a, b) => b.fit_score - a.fit_score);
  return (
    <div className="space-y-3">
      {ranked.map((entity) => {
        const index = entities.indexOf(entity);
        const color = colorFor(index);
        return (
          <div key={entity.id}>
            <div className="flex items-baseline justify-between text-xs">
              <span className="truncate text-white/75">{entity.name}</span>
              <span className="font-mono font-semibold text-white">{entity.fit_score}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full"
                style={{ width: `${entity.fit_score}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DimensionTable({ entities }: { entities: Entity[] }) {
  const { t } = useT();
  const columns = `1fr repeat(${entities.length}, minmax(40px, auto))`;
  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <div className="grid items-center gap-x-2 gap-y-1.5" style={{ gridTemplateColumns: columns }}>
        <div />
        {entities.map((entity, index) => (
          <span
            key={entity.id}
            className="h-2.5 w-2.5 justify-self-center rounded-full"
            style={{ backgroundColor: colorFor(index) }}
            title={entity.name}
          />
        ))}
        {RUBRIC.map((axis) => (
          <Row key={axis.key} label={`${t(`dim_${axis.key}`)} /${axis.weight}`}>
            {entities.map((entity) => (
              <span
                key={entity.id}
                className="text-center font-mono text-xs text-white/70"
              >
                {entity.dimensions[axis.key] ?? 0}
              </span>
            ))}
          </Row>
        ))}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span className="truncate text-xs text-white/50">{label}</span>
      {children}
    </>
  );
}
