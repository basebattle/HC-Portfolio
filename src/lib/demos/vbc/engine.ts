// Value-based care episode model. It runs the whole pipeline in the browser:
// claims, then 90 day episodes, then total cost of care, then a risk-adjusted benchmark, then settlement.
// Claims are Simulated. Cost ranges and risk weights are author-set and Illustrative. The weights are not CMS-HCC.

export type Design = "ffs" | "upside" | "twosided";

export const DX = [
  { code: "C34.90", label: "Lung cancer", weight: 1.25 },
  { code: "C50.919", label: "Breast cancer", weight: 1.1 },
  { code: "C18.9", label: "Colon cancer", weight: 1.3 },
  { code: "C61", label: "Prostate cancer", weight: 0.95 },
  { code: "C79.31", label: "Brain metastasis", weight: 2.1 },
] as const;

const CATEGORIES: { name: string; lo: number; hi: number }[] = [
  { name: "Office visit", lo: 50, hi: 500 },
  { name: "Lab", lo: 50, hi: 500 },
  { name: "Imaging", lo: 50, hi: 500 },
  { name: "Chemotherapy", lo: 500, hi: 5000 },
  { name: "Radiation", lo: 1000, hi: 3000 },
  { name: "Surgery", lo: 2000, hi: 15000 },
];

export const PROVIDERS = ["Provider 1", "Provider 2", "Provider 3", "Provider 4", "Provider 5"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Episode = { id: number; dx: number; provider: number; tcoc: number; claims: number; outside: number };

export function buildEpisodes(patients = 1000, seed = 20261207): Episode[] {
  const rnd = mulberry32(seed);
  const int = (a: number, b: number) => Math.floor(a + rnd() * (b - a + 1));
  const day = 86400000;
  const yearEnd = Date.UTC(2023, 11, 31);
  const out: Episode[] = [];
  for (let p = 0; p < patients; p++) {
    const dx = int(0, DX.length - 1);
    const diag = Date.UTC(2023, 0, 1) + int(0, 270) * day;
    const n = int(5, 20);
    const claims = Array.from({ length: n }, () => {
      const cat = CATEGORIES[int(0, CATEGORIES.length - 1)];
      return {
        date: Math.min(diag + int(0, 180) * day, yearEnd),
        provider: int(0, PROVIDERS.length - 1),
        amount: Math.round((cat.lo + rnd() * (cat.hi - cat.lo)) * 100) / 100,
      };
    });
    const start = Math.min(...claims.map((c) => c.date));
    const inWindow = claims.filter((c) => c.date <= start + 90 * day);
    // Attribution: the provider with the most claims in the episode, ties to the lowest number
    const tally = new Array(PROVIDERS.length).fill(0);
    inWindow.forEach((c) => tally[c.provider]++);
    out.push({
      id: p, dx, provider: tally.indexOf(Math.max(...tally)),
      tcoc: inWindow.reduce((s, c) => s + c.amount, 0), claims: inWindow.length, outside: n - inWindow.length,
    });
  }
  return out;
}

export type Terms = {
  design: Design;
  benchmark: number; // per episode before risk adjustment
  riskAdjust: boolean;
  savingsShare: number; // 0 to 1
  lossShare: number; // 0 to 1, two-sided only
  band: number; // minimum savings and loss band as a share of the benchmark, 0 to 0.1
};

export const benchmarkFor = (e: Episode, t: Terms) => t.benchmark * (t.riskAdjust ? DX[e.dx].weight : 1);

// Settlement on a panel of episodes. Positive pays the provider and negative is a repayment.
export function settle(panel: Episode[], t: Terms): number {
  if (t.design === "ffs") return 0;
  let net = 0, bench = 0;
  for (const e of panel) {
    const b = benchmarkFor(e, t);
    bench += b;
    net += b - e.tcoc;
  }
  const band = t.band * bench;
  if (net > band) return net * t.savingsShare;
  if (net < -band && t.design === "twosided") return net * t.lossShare;
  return 0;
}

export function breakEven(eps: Episode[], t: Terms): number {
  let lo = 5000, hi = 80000;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const net = eps.reduce((s, e) => s + benchmarkFor(e, { ...t, benchmark: mid }) - e.tcoc, 0);
    if (net > 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

// Draws random panels of the given size and settles each one. This is the downside risk a small group carries.
export function panelRisk(eps: Episode[], t: Terms, size: number, draws = 2000, seed = 7) {
  const rnd = mulberry32(seed);
  const pays: number[] = [];
  for (let d = 0; d < draws; d++) {
    const panel = Array.from({ length: size }, () => eps[Math.floor(rnd() * eps.length)]);
    pays.push(settle(panel, t));
  }
  const sorted = [...pays].sort((a, b) => a - b);
  const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  return {
    pays,
    repay: pays.filter((x) => x < 0).length / draws,
    bonus: pays.filter((x) => x > 0).length / draws,
    p5: q(0.05), median: q(0.5), p95: q(0.95),
  };
}

export const money = (n: number) => {
  const a = Math.abs(n), s = n < 0 ? "-" : "";
  return a >= 1e6 ? `${s}$${(a / 1e6).toFixed(2)}M` : a >= 1e3 ? `${s}$${Math.round(a / 1e3).toLocaleString("en-US")}K` : `${s}$${Math.round(a)}`;
};
