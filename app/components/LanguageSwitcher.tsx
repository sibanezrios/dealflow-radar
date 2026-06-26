"use client";

import { LANGUAGES, useT } from "../lib/i18n";

export function LanguageSwitcher() {
  const { lang, setLang } = useT();
  return (
    <div className="flex items-center gap-0.5 rounded-full border border-navy-line p-0.5">
      {LANGUAGES.map((option) => (
        <button
          key={option.code}
          onClick={() => setLang(option.code)}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
            lang === option.code
              ? "brand-gradient text-navy"
              : "text-white/50 hover:text-white"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
