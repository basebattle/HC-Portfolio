// Claims denial prevention engine.
// Basis: every weight below is hand-set by the author. Nothing is trained or fitted to real claims.
// CARC codes are standard X12 835 reason codes. Claims in the worklist are Simulated.

export type RootCause = "front_end_error" | "documentation_gap" | "coding_inaccuracy" | "payer_rule_violation";

export const ROOT_CAUSE_LABEL: Record<RootCause, string> = {
  front_end_error: "Front end",
  documentation_gap: "Documentation",
  coding_inaccuracy: "Coding",
  payer_rule_violation: "Payer rule",
};

export type Payer = "medicare_ffs" | "medicare_advantage" | "commercial_a" | "commercial_b" | "medicaid_managed";

// Filing windows in days. Medicare fee-for-service allows 12 months. The others are Illustrative, so check each contract.
export const PAYERS: Record<Payer, { label: string; filingDays: number; basis: "Sourced" | "Illustrative" }> = {
  medicare_ffs: { label: "Medicare fee-for-service", filingDays: 365, basis: "Sourced" },
  medicare_advantage: { label: "Medicare Advantage plan", filingDays: 180, basis: "Illustrative" },
  commercial_a: { label: "Commercial plan A", filingDays: 90, basis: "Illustrative" },
  commercial_b: { label: "Commercial plan B", filingDays: 180, basis: "Illustrative" },
  medicaid_managed: { label: "Medicaid managed care", filingDays: 120, basis: "Illustrative" },
};

export const SERVICE_LINES = ["Advanced imaging", "Outpatient surgery", "Infusion therapy", "Physical therapy", "Cardiology", "Primary care"] as const;
export type ServiceLine = (typeof SERVICE_LINES)[number];

export type Claim = {
  id: string;
  payer: Payer;
  serviceLine: ServiceLine;
  billed: number;
  auth: "on_file" | "missing" | "not_required";
  eligibilityVerified: boolean;
  benefit: "covered" | "unknown" | "not_covered";
  documentation: "complete" | "partial" | "missing";
  codingChecked: boolean;
  possibleDuplicate: boolean;
  daysSinceService: number;
};

export type Rule = {
  id: string;
  label: string;
  points: number;
  carc: string;
  carcText: string;
  rootCause: RootCause;
  // Can the front end change the outcome before submission?
  fixable: boolean;
  fix: string;
  fires: (c: Claim) => boolean;
};

export const RULES: Rule[] = [
  {
    id: "auth", label: "Authorization missing", points: 35, carc: "197", rootCause: "front_end_error", fixable: true,
    carcText: "Precertification, authorization or notification absent.",
    fix: "Request authorization before the visit, or file a retro-authorization request now.",
    fires: (c) => c.auth === "missing",
  },
  {
    id: "elig", label: "Eligibility not verified", points: 20, carc: "27", rootCause: "front_end_error", fixable: true,
    carcText: "Expenses incurred after coverage terminated.",
    fix: "Run an eligibility check for the date of service and fix the payer on file.",
    fires: (c) => !c.eligibilityVerified,
  },
  {
    id: "dup", label: "Possible duplicate", points: 30, carc: "18", rootCause: "front_end_error", fixable: true,
    carcText: "Exact duplicate claim or service.",
    fix: "Check the account for an open or paid claim with the same service and date.",
    fires: (c) => c.possibleDuplicate,
  },
  {
    id: "doc_missing", label: "Documentation missing", points: 30, carc: "50", rootCause: "documentation_gap", fixable: true,
    carcText: "Non-covered because the payer does not deem it a medical necessity.",
    fix: "Get the clinical note and order that show medical necessity before you submit.",
    fires: (c) => c.documentation === "missing",
  },
  {
    id: "doc_partial", label: "Documentation incomplete", points: 15, carc: "16", rootCause: "documentation_gap", fixable: true,
    carcText: "Claim or service lacks information or has a submission error.",
    fix: "Complete the missing fields and attach the supporting note.",
    fires: (c) => c.documentation === "partial",
  },
  {
    id: "coding", label: "Coding not checked", points: 15, carc: "11", rootCause: "coding_inaccuracy", fixable: true,
    carcText: "The diagnosis is inconsistent with the procedure.",
    fix: "Check the diagnosis and procedure pairing and the modifiers before release.",
    fires: (c) => !c.codingChecked,
  },
  {
    id: "timely", label: "Near the filing deadline", points: 20, carc: "29", rootCause: "front_end_error", fixable: true,
    carcText: "The time limit for filing has expired.",
    fix: "Submit now and keep proof of timely filing.",
    fires: (c) => c.daysSinceService >= PAYERS[c.payer].filingDays * 0.8,
  },
  {
    id: "benefit_no", label: "Service not covered by plan", points: 40, carc: "96", rootCause: "payer_rule_violation", fixable: false,
    carcText: "Non-covered charge.",
    fix: "The front end cannot change this. Get a signed financial responsibility notice or move the charge to the patient before service.",
    fires: (c) => c.benefit === "not_covered",
  },
  {
    id: "benefit_unk", label: "Benefit not checked", points: 10, carc: "109", rootCause: "payer_rule_violation", fixable: true,
    carcText: "Claim or service not covered by this payer.",
    fix: "Confirm the benefit and that this is the correct payer before submission.",
    fires: (c) => c.benefit === "unknown",
  },
];

export type Band = "Low" | "Elevated" | "High";

export type Scored = {
  claim: Claim;
  score: number;
  band: Band;
  fired: Rule[];
  exposure: number;
  fixablePoints: number;
  totalPoints: number;
};

export const bandOf = (score: number): Band => (score >= 55 ? "High" : score >= 25 ? "Elevated" : "Low");

export function scoreClaim(claim: Claim): Scored {
  const fired = RULES.filter((r) => r.fires(claim)).sort((a, b) => b.points - a.points);
  const totalPoints = fired.reduce((s, r) => s + r.points, 0);
  const fixablePoints = fired.filter((r) => r.fixable).reduce((s, r) => s + r.points, 0);
  const score = Math.min(100, totalPoints);
  // Exposure is the billed charge scaled by the score. It ranks the worklist and is not an expected loss.
  return { claim, score, band: bandOf(score), fired, exposure: Math.round((claim.billed * score) / 100), fixablePoints, totalPoints };
}

// ---- Simulated worklist ---------------------------------------------------------------------
// The mix of claim features is set here by the author, so counts drawn from it describe the
// generator and say nothing about any real provider.

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateClaims(n = 240, seed = 20261207): Claim[] {
  const rnd = mulberry32(seed);
  const pick = <T,>(items: readonly T[], weights: number[]): T => {
    let r = rnd() * weights.reduce((s, w) => s + w, 0);
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  };
  const payers = Object.keys(PAYERS) as Payer[];
  return Array.from({ length: n }, (_, i): Claim => {
    const serviceLine = pick(SERVICE_LINES, [1, 1, 1, 1, 1, 1]);
    const needsAuth = serviceLine === "Advanced imaging" || serviceLine === "Outpatient surgery" || serviceLine === "Infusion therapy";
    return {
      id: `SIM-${String(i + 1).padStart(4, "0")}`,
      payer: pick(payers, [3, 2, 3, 2, 1]),
      serviceLine,
      billed: Math.round((300 + rnd() * 5200) / 10) * 10,
      auth: needsAuth ? (rnd() < 0.18 ? "missing" : "on_file") : "not_required",
      eligibilityVerified: rnd() > 0.12,
      benefit: pick(["covered", "unknown", "not_covered"] as const, [88, 9, 3]),
      documentation: pick(["complete", "partial", "missing"] as const, [78, 16, 6]),
      codingChecked: rnd() > 0.14,
      possibleDuplicate: rnd() < 0.03,
      daysSinceService: Math.round(rnd() * 150),
    };
  });
}

// ---- Value model -----------------------------------------------------------------------------
// Basis: Modelled. The result restates the inputs. It measures nothing.

export type Inputs = { denials: number; preventedPct: number; reworkCost: number; claimValue: number; writeOffPct: number };

export const DEFAULTS: Inputs = { denials: 15000, preventedPct: 20, reworkCost: 35, claimValue: 2000, writeOffPct: 15 };

export function value(i: Inputs) {
  const prevented = i.denials * (i.preventedPct / 100);
  const rework = prevented * i.reworkCost;
  const writeOff = prevented * i.claimValue * (i.writeOffPct / 100);
  return { prevented, rework, writeOff, total: rework + writeOff };
}

// What the total does if one input moves 25% down or up, others held
export function sensitivity(i: Inputs) {
  const base = value(i).total;
  const keys: { key: keyof Inputs; label: string }[] = [
    { key: "denials", label: "Denials per year" },
    { key: "preventedPct", label: "Share prevented" },
    { key: "claimValue", label: "Average claim value" },
    { key: "writeOffPct", label: "Share otherwise written off" },
    { key: "reworkCost", label: "Rework cost per denial" },
  ];
  return keys
    .map(({ key, label }) => {
      const swing = (f: number) => value({ ...i, [key]: i[key] * f }).total - base;
      return { label, low: swing(0.75), high: swing(1.25) };
    })
    .sort((a, b) => b.high - a.high);
}

export const money = (n: number) =>
  Math.abs(n) >= 1e6
    ? `$${(n / 1e6).toFixed(2)}M`
    : Math.abs(n) >= 1e3
      ? `$${Math.round(n / 1e3).toLocaleString("en-US")}K`
      : `$${Math.round(n).toLocaleString("en-US")}`;
