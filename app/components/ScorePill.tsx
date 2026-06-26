"use client";

import { useT } from "../lib/i18n";

type ScorePillProps = {
  score: number;
  qualified: boolean;
};

export function ScorePill({ score, qualified }: ScorePillProps) {
  const { t } = useT();
  return (
    <div className="flex shrink-0 flex-col items-end">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
        {t("s_fit")}
      </span>
      <span
        className={`text-3xl font-bold leading-none ${
          qualified ? "brand-text-gradient" : "text-white/30"
        }`}
      >
        {score}
      </span>
      <span
        className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
          qualified ? "bg-brand-lime/15 text-brand-lime" : "bg-white/5 text-white/40"
        }`}
      >
        {qualified ? t("s_thesis") : t("s_below")}
      </span>
    </div>
  );
}
