import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type Dimensions = {
  team: number;
  market: number;
  insight_moat: number;
  traction: number;
  timing: number;
  reachability: number;
};

export type Deal = {
  id: string;
  name: string;
  one_liner: string;
  description: string;
  website: string;
  country: string;
  country_code: string;
  flag: string;
  sectors: string[];
  stage: string;
  team_size: number;
  status: string;
  is_hiring: boolean;
  source: string;
  source_detail: string;
  source_url: string;
  logo_url: string;
  fit_score: number;
  dimensions: Dimensions;
  dimension_notes: Partial<Record<keyof Dimensions, string>>;
  matched_signals: string[];
  red_flags: string[];
  rationale: string;
  is_qualified: boolean;
  scored_at: string;
};

export type RunReport = {
  started_at: string;
  finished_at: string;
  sources_used: string[];
  candidates_seen: number;
  duplicates_removed: number;
  rejected_by_thesis: number;
  scored: number;
  qualified: number;
  scorer: string;
};

export type Dealflow = {
  generated_at: string;
  run: RunReport;
  deals: Deal[];
};

const EMPTY: Dealflow = {
  generated_at: "",
  run: {
    started_at: "",
    finished_at: "",
    sources_used: [],
    candidates_seen: 0,
    duplicates_removed: 0,
    rejected_by_thesis: 0,
    scored: 0,
    qualified: 0,
    scorer: "",
  },
  deals: [],
};

export async function loadDealflow(): Promise<Dealflow> {
  try {
    const path = join(process.cwd(), "data", "deals.json");
    const raw = await readFile(path, "utf-8");
    return JSON.parse(raw) as Dealflow;
  } catch {
    return EMPTY;
  }
}
