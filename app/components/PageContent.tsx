"use client";

import { useState } from "react";
import type { Deal, RunReport } from "../lib/deals";
import { useT } from "../lib/i18n";
import { Dashboard } from "./Dashboard";
import { SavedAnalysesSection } from "./SavedAnalysesSection";
import { ComparisonSection } from "./ComparisonSection";
import { Methodology } from "./Methodology";

type Tab = "deals" | "compare" | "method";

export function PageContent({ deals, run }: { deals: Deal[]; run: RunReport }) {
  const { t } = useT();
  const [active, setActive] = useState<Tab>("deals");

  const tabs: { id: Tab; label: string }[] = [
    { id: "deals", label: t("tab_deals") },
    { id: "compare", label: t("tab_compare") },
    { id: "method", label: t("tab_method") },
  ];

  return (
    <>
      {/* Tab bar */}
      <nav className="sticky top-0 z-30 border-b border-navy-line bg-navy/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={`relative px-4 py-3.5 text-sm font-medium transition-colors ${
                active === tab.id
                  ? "text-white"
                  : "text-white/40 hover:text-white/70"
              }`}
            >
              {tab.label}
              {active === tab.id && (
                <span className="brand-gradient absolute inset-x-0 bottom-0 h-0.5 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Tab content */}
      <div className="flex-1">
        {active === "deals" && <Dashboard deals={deals} />}
        {active === "compare" && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <SavedAnalysesSection />
            <ComparisonSection deals={deals} />
          </div>
        )}
        {active === "method" && <Methodology run={run} />}
      </div>
    </>
  );
}
