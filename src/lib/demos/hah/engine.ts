// Hospital-at-home monitoring engine.
// NEWS2 scoring follows the Royal College of Physicians NEWS2 chart (2017), SpO2 Scale 1. Basis: Sourced.
// The census is Simulated. Vital signs come from a seeded generator, and no device is connected.

export type Consciousness = "Alert" | "Confusion" | "Voice" | "Pain" | "Unresponsive";

export type Vitals = {
  respiration: number;
  spo2: number;
  oxygen: boolean;
  systolic: number;
  heartRate: number;
  temperature: number;
  consciousness: Consciousness;
};

export type ParamKey = "respiration" | "spo2" | "oxygen" | "systolic" | "heartRate" | "temperature" | "consciousness";

export const PARAMS: { key: ParamKey; label: string }[] = [
  { key: "respiration", label: "Respiration rate" },
  { key: "spo2", label: "Oxygen saturation" },
  { key: "oxygen", label: "Supplemental oxygen" },
  { key: "systolic", label: "Systolic blood pressure" },
  { key: "heartRate", label: "Pulse" },
  { key: "temperature", label: "Temperature" },
  { key: "consciousness", label: "Consciousness" },
];

export type Tier = "Emergency" | "Urgent" | "Urgent review" | "Routine";

export type News2 = {
  total: number;
  parts: Record<ParamKey, number>;
  tier: Tier;
  action: string;
  // Minimum observation interval in hours from the NEWS2 chart. 0 means continuous.
  intervalHours: number;
};

export function news2(v: Vitals, clinicianConcern = false): News2 {
  const rr = v.respiration, o = v.spo2, sbp = v.systolic, hr = v.heartRate, t = v.temperature;
  const parts: Record<ParamKey, number> = {
    respiration: rr <= 8 ? 3 : rr <= 11 ? 1 : rr <= 20 ? 0 : rr <= 24 ? 2 : 3,
    spo2: o <= 91 ? 3 : o <= 93 ? 2 : o <= 95 ? 1 : 0,
    oxygen: v.oxygen ? 2 : 0,
    systolic: sbp <= 90 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : sbp <= 219 ? 0 : 3,
    heartRate: hr <= 40 ? 3 : hr <= 50 ? 1 : hr <= 90 ? 0 : hr <= 110 ? 1 : hr <= 130 ? 2 : 3,
    temperature: t <= 35.0 ? 3 : t <= 36.0 ? 1 : t <= 38.0 ? 0 : t <= 39.0 ? 1 : 2,
    consciousness: v.consciousness === "Alert" ? 0 : 3,
  };
  const total = Object.values(parts).reduce((s, n) => s + n, 0);
  const anyRed = Object.values(parts).some((n) => n === 3);

  let tier: Tier, action: string, intervalHours: number;
  if (total >= 7) {
    tier = "Emergency"; intervalHours = 0;
    action = "Emergency response. Continuous monitoring and a transfer decision by the responsible clinician.";
  } else if (total >= 5) {
    tier = "Urgent"; intervalHours = 1;
    action = "Urgent response by a clinician with competence in acute illness. Observations at least hourly.";
  } else if (anyRed) {
    tier = "Urgent review"; intervalHours = 1;
    action = "One parameter scores 3. Urgent clinician review of that parameter. Observations at least hourly.";
  } else if (total >= 1) {
    tier = "Routine"; intervalHours = 5;
    action = "Observations at least every 4 to 6 hours. The registered nurse decides whether to escalate.";
  } else {
    tier = "Routine"; intervalHours = 12;
    action = "Observations at least every 12 hours.";
  }

  // Clinical concern overrides the score. It can raise the tier and never lowers it.
  if (clinicianConcern && (tier === "Routine")) {
    tier = "Urgent review"; intervalHours = 1;
    action = "Clinician concern raised the tier above the score. Urgent clinician review. Observations at least hourly.";
  }
  return { total, parts, tier, action, intervalHours };
}

// ---- Simulated census ------------------------------------------------------------------------

export type Patient = {
  id: string;
  age: number;
  diagnosis: string;
  daysInProgram: number;
  telemetry: number; // percent of expected device readings received
  vitals: Vitals;
};

const DIAGNOSES = ["Heart failure", "COPD exacerbation", "Pneumonia", "Cellulitis", "Urinary tract infection", "Diabetic ketoacidosis recovery", "Post-surgical wound care", "Chronic kidney disease"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Profile = "stable" | "drifting" | "critical";

export function simulateCensus(seed = 20261207): Patient[] {
  const rnd = mulberry32(seed);
  const int = (a: number, b: number) => Math.floor(a + rnd() * (b - a + 1));
  const dec = (a: number, b: number) => Math.round((a + rnd() * (b - a)) * 10) / 10;
  // The mix of profiles is set by the author: 12 stable, 5 drifting, 3 critical. It describes the generator only.
  const profiles: Profile[] = [...Array<Profile>(12).fill("stable"), ...Array<Profile>(5).fill("drifting"), ...Array<Profile>(3).fill("critical")];
  for (let i = profiles.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [profiles[i], profiles[j]] = [profiles[j], profiles[i]];
  }
  return profiles.map((p, i): Patient => {
    const vitals: Vitals =
      p === "stable"
        ? { respiration: int(12, 19), spo2: int(95, 100), oxygen: false, systolic: int(112, 140), heartRate: int(58, 90), temperature: dec(36.2, 37.6), consciousness: "Alert" }
        : p === "drifting"
          ? { respiration: int(20, 23), spo2: int(93, 95), oxygen: rnd() < 0.5, systolic: int(100, 112), heartRate: int(88, 108), temperature: dec(37.5, 38.4), consciousness: "Alert" }
          : { respiration: int(25, 30), spo2: int(88, 91), oxygen: true, systolic: int(82, 95), heartRate: int(115, 135), temperature: dec(38.5, 39.5), consciousness: rnd() < 0.4 ? "Voice" : "Alert" };
    return {
      id: `HAH-${1000 + i}`,
      age: int(56, 84),
      diagnosis: DIAGNOSES[int(0, DIAGNOSES.length - 1)],
      daysInProgram: int(1, 14),
      telemetry: p === "critical" ? int(91, 100) : int(72, 100),
      vitals,
    };
  });
}

// Observation sets in an 8 hour shift at the NEWS2 minimum interval. Continuous monitoring is counted apart.
export function shiftLoad(scores: News2[]) {
  let sets = 0, continuous = 0;
  for (const s of scores) {
    if (s.intervalHours === 0) continuous += 1;
    else sets += 8 / s.intervalHours;
  }
  return { sets: Math.round(sets), continuous };
}
