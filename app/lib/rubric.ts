import type { Dimensions } from "./deals";

export type RubricDimension = {
  key: keyof Dimensions;
  label: string;
  weight: number;
  description: string;
  citation: { label: string; url: string };
};

export const RUBRIC: RubricDimension[] = [
  {
    key: "team",
    label: "Team",
    weight: 35,
    description:
      "The #1 predictor at pre-seed. Co-founders over solo, founder–market fit, ex-operators from notable LATAM companies, shipping velocity.",
    citation: {
      label: "Gompers, Gornall, Kaplan & Strebulaev — J. Financial Economics, 2020",
      url: "https://doi.org/10.1016/j.jfineco.2019.06.011",
    },
  },
  {
    key: "market",
    label: "Market",
    weight: 25,
    description:
      "Must have a realistic path to $100M+ ARR in a large, growing LATAM market. Most deals die here.",
    citation: {
      label: "Kaplan, Sensoy & Strömberg — J. Finance, 2009",
      url: "https://doi.org/10.1111/j.1540-6261.2008.01429.x",
    },
  },
  {
    key: "insight_moat",
    label: "Insight & AI/data moat",
    weight: 20,
    description:
      "An earned secret plus a proprietary AI/data advantage — not a thin GPT wrapper.",
    citation: {
      label: "Teece, Pisano & Shuen — Strategic Management J., 1997",
      url: "https://doi.org/10.1002/(SICI)1097-0266(199708)18:7<509::AID-SMJ882>3.0.CO;2-Z",
    },
  },
  {
    key: "traction",
    label: "Traction",
    weight: 10,
    description:
      "Customer-discovery depth, pilots, waitlist, or early revenue toward product-market fit.",
    citation: {
      label: "Bernstein, Korteweg & Laws — J. Finance, 2017",
      url: "https://doi.org/10.1111/jofi.12470",
    },
  },
  {
    key: "timing",
    label: "Why now",
    weight: 5,
    description: "A regulatory, infrastructure, or behavior-change unlock.",
    citation: {
      label: "Suarez & Lanzolla — Academy of Management Review, 2007",
      url: "https://doi.org/10.5465/amr.2007.24349587",
    },
  },
  {
    key: "reachability",
    label: "Reachability",
    weight: 5,
    description: "A credible warm-intro path — a deal you can't reach isn't dealflow.",
    citation: {
      label: "Hochberg, Ljungqvist & Lu — J. Finance, 2007",
      url: "https://doi.org/10.1111/j.1540-6261.2007.01207.x",
    },
  },
];

export const QUALIFIED_THRESHOLD = 70;
