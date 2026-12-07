// Revenue cycle leak detection model. Runs in the browser on Simulated claims.
// Cohort parameters (payer mix, denial rates, reason mix, lags) are Illustrative inputs from a synthetic sample.
// Detection is a standard CUSUM control chart on the denial rate. The detector and the leak are both modelled, so the timings are Modelled.

export type PayerId = "comm_a" | "comm_b" | "comm_c" | "medicare" | "medicaid" | "self";

export const PAYERS: { id: PayerId; label: string; share: number; denial: number }[] = [
  { id: "comm_a", label: "Commercial payer A", share: 0.254, denial: 0.119 },
  { id: "comm_b", label: "Commercial payer B", share: 0.204, denial: 0.09 },
  { id: "comm_c", label: "Commercial payer C", share: 0.15, denial: 0.112 },
  { id: "medicare", label: "Medicare", share: 0.193, denial: 0.048 },
  { id: "medicaid", label: "Medicaid", share: 0.102, denial: 0.077 },
  // Self-pay never denies, because there is no payer to deny it.
  { id: "self", label: "Self-pay", share: 0.098, denial: 0 },
];

export const REASONS = ["Prior authorization", "Medical necessity", "Coding error", "Missing information", "Timely filing"] as const;
const REASON_W = [0.329, 0.238, 0.187, 0.166, 0.081];

const DAY = 86400000;
export const START = Date.UTC(2024, 0, 1);
export const DAYS = 730;

export type Claim = {
  day: number; // days since START, by service date
  payer: number; // index into PAYERS
  charges: number;
  allowed: number;
  baseDenied: boolean;
  reason: number;
  leakDraw: number; // fixed uniform draw so the leak never reshuffles the cohort
  chargeLag: number;
  payLag: number;
  pr: number;
  pos: number;
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateClaims(n = 15000, seed = 20261207): Claim[] {
  const rnd = mulberry32(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const claims: Claim[] = [];
  for (let i = 0; i < n; i++) {
    let r = rnd(), payer = 0;
    for (; payer < PAYERS.length - 1; payer++) { r -= PAYERS[payer].share; if (r <= 0) break; }
    const charges = Math.min(45000, Math.max(500, Math.round(3300 * Math.exp(1.1 * normal()) * 100) / 100));
    const allowed = Math.round(charges * (0.4 + rnd() * 0.3) * 100) / 100;
    const baseDenied = rnd() < PAYERS[payer].denial;
    let w = rnd(), reason = 0;
    for (; reason < REASON_W.length - 1; reason++) { w -= REASON_W[reason]; if (w <= 0) break; }
    const pr = baseDenied ? 0 : Math.round(allowed * rnd() * 0.3 * 100) / 100;
    const pos = !baseDenied && rnd() < 0.38 ? Math.round(pr * (0.1 + rnd() * 0.4) * 100) / 100 : 0;
    claims.push({
      day: Math.floor(rnd() * DAYS), payer, charges, allowed, baseDenied, reason,
      leakDraw: rnd(), chargeLag: 1 + Math.floor(rnd() * 4), payLag: 7 + Math.floor(rnd() * 70), pr, pos,
    });
  }
  return claims.sort((a, b) => a.day - b.day);
}

export type Leak = { on: boolean; payer: number; startDay: number; shift: number }; // shift as a share, 0.1 is ten points

export type Settled = Claim & { denied: boolean; leaked: boolean; payment: number };

export function settleClaims(claims: Claim[], leak: Leak): Settled[] {
  return claims.map((c) => {
    const p = PAYERS[c.payer].denial;
    // A claim the leak flips: it was going to be paid and the leak denies it
    const leaked = leak.on && c.payer === leak.payer && c.day >= leak.startDay && !c.baseDenied && c.leakDraw < leak.shift / (1 - p);
    const denied = c.baseDenied || leaked;
    return { ...c, denied, leaked, payment: denied ? 0 : Math.round(c.allowed * 0.8 * 100) / 100 };
  });
}

// ---- KPIs ------------------------------------------------------------------------------------

export type Kpi = { key: string; label: string; value: string; how: string };

export function kpis(rows: Settled[]): Kpi[] {
  const n = rows.length || 1;
  const sum = (f: (r: Settled) => number) => rows.reduce((s, r) => s + f(r), 0);
  const denied = rows.filter((r) => r.denied).length;
  const paid = rows.filter((r) => !r.denied);
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const allowed = sum((r) => r.allowed), charges = sum((r) => r.charges), pr = sum((r) => r.pr), pos = sum((r) => r.pos);
  return [
    { key: "denial", label: "Denial rate", value: pct(denied / n), how: "Denied claims divided by all claims." },
    { key: "first", label: "First-pass paid rate", value: pct(1 - denied / n), how: "Claims paid with no denial." },
    { key: "ncr", label: "Net collection rate", value: pct(allowed ? sum((r) => r.payment) / allowed : 0), how: "Payer payments divided by allowed amount. Patient balances are not collected in this data, so the level is structurally low." },
    { key: "gcr", label: "Gross collection rate", value: pct(charges ? sum((r) => r.payment) / charges : 0), how: "Payer payments divided by charges." },
    { key: "lag", label: "Charge lag", value: `${(sum((r) => r.chargeLag) / n).toFixed(1)} days`, how: "Average days from service to charge entry." },
    { key: "pay", label: "Days to payment", value: `${(paid.length ? paid.reduce((s, r) => s + r.payLag, 0) / paid.length : 0).toFixed(0)} days`, how: "Average days from submission to payment on paid claims. It stands in for days in A/R, which this data cannot support." },
    { key: "pos", label: "Point-of-service collections", value: pct(pr ? pos / pr : 0), how: "Collected at the visit divided by patient responsibility." },
  ];
}

// ---- Detection -------------------------------------------------------------------------------

export type Detection = {
  alarms: { payer: number; day: number }[];
  falseAlarms: number; // alarms that are not the leak, over the whole window
  leakAlarmDay: number | null;
  reportDay: number | null;
};

const BASELINE_DAYS = 150;

// One-sided CUSUM on each payer's claim stream. The reference shift is eight points and h sets the sensitivity.
export function detect(rows: Settled[], leak: Leak, h: number): Detection {
  const delta = 0.08, k = delta / 2;
  const alarms: { payer: number; day: number }[] = [];
  PAYERS.forEach((pay, pi) => {
    if (pay.id === "self") return;
    const mine = rows.filter((r) => r.payer === pi);
    const base = mine.filter((r) => r.day < BASELINE_DAYS);
    const p0 = base.length ? base.filter((r) => r.denied).length / base.length : pay.denial;
    let s = 0;
    for (const r of mine) {
      if (r.day < BASELINE_DAYS) continue;
      s = Math.max(0, s + ((r.denied ? 1 : 0) - p0 - k));
      if (s > h) { alarms.push({ payer: pi, day: r.day }); s = 0; }
    }
  });
  const isLeak = (a: { payer: number; day: number }) => leak.on && a.payer === leak.payer && a.day >= leak.startDay;
  const first = alarms.filter(isLeak).sort((a, b) => a.day - b.day)[0];
  let reportDay: number | null = null;
  if (first) {
    const d = new Date(START + first.day * DAY);
    const monthEnd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
    // The month-end report publishes ten days after the month closes. Illustrative.
    reportDay = Math.round((monthEnd - START) / DAY) + 10;
  }
  return { alarms, falseAlarms: alarms.filter((a) => !isLeak(a)).length, leakAlarmDay: first?.day ?? null, reportDay };
}

export function leakDollars(rows: Settled[], fromDay: number, toDay: number) {
  return rows.filter((r) => r.leaked && r.day >= fromDay && r.day <= toDay).reduce((s, r) => s + r.allowed * 0.8, 0);
}

// Rolling denial rate for one payer, weekly points, four week window
export function rolling(rows: Settled[], payer: number) {
  const mine = rows.filter((r) => r.payer === payer);
  const out: { day: number; rate: number }[] = [];
  for (let d = 28; d <= DAYS; d += 7) {
    const w = mine.filter((r) => r.day >= d - 28 && r.day < d);
    if (w.length) out.push({ day: d, rate: w.filter((r) => r.denied).length / w.length });
  }
  return out;
}

export const dateOf = (day: number) =>
  new Date(START + day * DAY).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const money = (n: number) =>
  Math.abs(n) >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : Math.abs(n) >= 1e3 ? `$${Math.round(n / 1e3).toLocaleString("en-US")}K` : `$${Math.round(n)}`;
