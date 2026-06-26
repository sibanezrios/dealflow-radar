"use client";

import { useCallback, useEffect, useState } from "react";
import type { Dimensions } from "./deals";

export type AnalysisSource = { title: string; url: string };

export type Analysis = {
  company: string;
  one_liner: string;
  country: string;
  sectors: string[];
  found: boolean;
  verdict: "strong" | "promising" | "pass" | "unknown";
  fit_score: number;
  dimensions: Dimensions;
  summary: string;
  pros: string[];
  cons: string[];
  sources: AnalysisSource[];
};

export type SavedAnalysis = Analysis & { id: string; saved_at: string };

const STORAGE_KEY = "ll-saved-analyses";
const CHANGE_EVENT = "ll-saved-analyses-changed";

function normalizeKey(company: string): string {
  return company.trim().toLowerCase();
}

function readAll(): SavedAnalysis[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedAnalysis[]) : [];
  } catch {
    return [];
  }
}

function writeAll(list: SavedAnalysis[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function saveAnalysis(analysis: Analysis): SavedAnalysis {
  const key = normalizeKey(analysis.company);
  const list = readAll().filter((item) => normalizeKey(item.company) !== key);
  const saved: SavedAnalysis = {
    ...analysis,
    id: `${key.replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    saved_at: new Date().toISOString(),
  };
  writeAll([saved, ...list]);
  return saved;
}

export function removeAnalysis(id: string): void {
  writeAll(readAll().filter((item) => item.id !== id));
}

export function isSaved(company: string): boolean {
  const key = normalizeKey(company);
  return readAll().some((item) => normalizeKey(item.company) === key);
}

export function useSavedAnalyses() {
  const [saved, setSaved] = useState<SavedAnalysis[]>([]);

  useEffect(() => {
    const sync = () => setSaved(readAll());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const save = useCallback((analysis: Analysis) => saveAnalysis(analysis), []);
  const remove = useCallback((id: string) => removeAnalysis(id), []);

  return { saved, save, remove };
}
