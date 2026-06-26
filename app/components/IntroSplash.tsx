"use client";

import { useState } from "react";
import { useT } from "../lib/i18n";

const FADE_MS = 600;

export function IntroSplash() {
  const { t } = useT();
  const [mounted, setMounted] = useState(true);
  const [leaving, setLeaving] = useState(false);

  if (!mounted) return null;

  function enter() {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => setMounted(false), FADE_MS);
  }

  return (
    <div
      onClick={enter}
      style={{ transition: `opacity ${FADE_MS}ms ease` }}
      className={`fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-ink ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="splash-glow brand-gradient absolute h-40 w-40 rounded-full blur-3xl" />
        <div className="splash-logo relative overflow-hidden px-6 py-4">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Dealflow <span className="brand-text-gradient">Radar</span>
          </h1>
          <div className="splash-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </div>
      </div>

      <p className="splash-tag mt-2 text-[11px] font-semibold uppercase text-white/60">
        AI-powered deal sourcing
      </p>

      <button
        onClick={(event) => {
          event.stopPropagation();
          enter();
        }}
        className="splash-cta brand-gradient mt-8 rounded-full px-6 py-2.5 text-sm font-bold text-navy transition hover:scale-105"
      >
        {t("sp_continue")}
      </button>
      <p className="mt-3 text-[11px] text-white/30">{t("sp_click")}</p>
    </div>
  );
}
