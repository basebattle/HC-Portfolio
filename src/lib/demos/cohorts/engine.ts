// Synthetic cohort generator. Runs in the browser. It writes FHIR R4 resources from a cohort profile.
// It is not Synthea and has no disease progression model. Every patient is a Simulated draw from the profile.
// The checks compare the output with the profile's own targets and test FHIR structure. Neither is a clinical validation.

export type Payer = "medicare" | "commercial" | "medicaid";
export type CondKey = "lung_cancer" | "breast_cancer" | "colorectal_cancer" | "congestive_heart_failure" | "copd" | "copd_exacerbation" | "diabetes" | "pneumonia" | "cellulitis";

export const CONDITIONS: Record<CondKey, { female: [string, string]; male?: [string, string] }> = {
  lung_cancer: { female: ["C34.90", "Malignant neoplasm of unspecified part of unspecified bronchus or lung"] },
  // The breast cancer code depends on sex, so a male patient never carries a female breast code
  breast_cancer: { female: ["C50.919", "Malignant neoplasm of unspecified site of unspecified female breast"], male: ["C50.929", "Malignant neoplasm of unspecified site of unspecified male breast"] },
  colorectal_cancer: { female: ["C18.9", "Malignant neoplasm of colon, unspecified"] },
  congestive_heart_failure: { female: ["I50.9", "Heart failure, unspecified"] },
  copd: { female: ["J44.9", "Chronic obstructive pulmonary disease, unspecified"] },
  copd_exacerbation: { female: ["J44.1", "Chronic obstructive pulmonary disease with (acute) exacerbation"] },
  diabetes: { female: ["E11.9", "Type 2 diabetes mellitus without complications"] },
  pneumonia: { female: ["J18.9", "Pneumonia, unspecified organism"] },
  cellulitis: { female: ["L03.90", "Cellulitis, unspecified"] },
};

export const COND_LABEL: Record<CondKey, string> = {
  lung_cancer: "Lung cancer", breast_cancer: "Breast cancer", colorectal_cancer: "Colorectal cancer",
  congestive_heart_failure: "Heart failure", copd: "COPD", copd_exacerbation: "COPD exacerbation",
  diabetes: "Type 2 diabetes", pneumonia: "Pneumonia", cellulitis: "Cellulitis",
};

export type Profile = {
  id: string;
  label: string;
  population: number;
  ageRange: [number, number];
  genderSplit: { male: number; female: number };
  genderSource: "profile" | "assumed";
  index: CondKey[];
  // Comorbidity targets are Illustrative. They have no verified source.
  comorbid: Partial<Record<CondKey, number>>;
  payers: Record<Payer, number>;
  minEncounters: number;
  edMinimum: number;
  homeEligible: boolean;
};

export const PROFILES: Profile[] = [
  {
    id: "oncology", label: "Oncology prior authorization", population: 500, ageRange: [40, 85],
    genderSplit: { male: 0.48, female: 0.52 }, genderSource: "profile",
    index: ["lung_cancer", "breast_cancer", "colorectal_cancer"],
    comorbid: { congestive_heart_failure: 0.18, copd: 0.15, diabetes: 0.3, pneumonia: 0.1, cellulitis: 0.05 },
    payers: { medicare: 0.45, commercial: 0.4, medicaid: 0.15 }, minEncounters: 5, edMinimum: 0, homeEligible: false,
  },
  {
    id: "high_risk_readmission", label: "High-risk readmission", population: 300, ageRange: [55, 90],
    genderSplit: { male: 0.5, female: 0.5 }, genderSource: "assumed",
    index: ["congestive_heart_failure", "copd", "diabetes"],
    comorbid: { pneumonia: 0.1, cellulitis: 0.05 },
    payers: { medicare: 0.6, commercial: 0.25, medicaid: 0.15 }, minEncounters: 8, edMinimum: 2, homeEligible: false,
  },
  {
    id: "hospital_at_home", label: "Hospital at home", population: 200, ageRange: [50, 85],
    genderSplit: { male: 0.5, female: 0.5 }, genderSource: "assumed",
    index: ["pneumonia", "congestive_heart_failure", "copd_exacerbation", "cellulitis"],
    comorbid: { diabetes: 0.3 },
    payers: { medicare: 0.55, commercial: 0.3, medicaid: 0.15 }, minEncounters: 3, edMinimum: 0, homeEligible: true,
  },
];

// ---- Generation -------------------------------------------------------------------------------

const ASOF = new Date(Date.UTC(2026, 11, 1));

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const hex = (rnd: () => number, n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");
const uuid = (rnd: () => number) => `${hex(rnd, 8)}-${hex(rnd, 4)}-4${hex(rnd, 3)}-a${hex(rnd, 3)}-${hex(rnd, 12)}`;

type Resource = Record<string, unknown> & { resourceType: string; id: string };
export type Bundle = { resourceType: "Bundle"; type: "collection"; entry: { fullUrl: string; resource: Resource }[] };

export type Meta = { index: CondKey; gender: "male" | "female"; age: number; payer: Payer; encounters: number; ed: number; comorbid: CondKey[]; home: number };

export type Cohort = { profile: Profile; seed: number; bundles: Bundle[]; meta: Meta[] };

export function generate(profile: Profile, n: number, seed: number): Cohort {
  const rnd = mulberry32(seed);
  const pickKey = <K extends string>(w: Record<K, number>): K => {
    let r = rnd() * Object.values<number>(w).reduce((s, x) => s + x, 0);
    for (const [k, x] of Object.entries<number>(w)) { r -= x; if (r <= 0) return k as K; }
    return Object.keys(w).pop() as K;
  };
  const bundles: Bundle[] = [];
  const meta: Meta[] = [];

  for (let i = 0; i < n; i++) {
    const pid = uuid(rnd);
    const gender = pickKey(profile.genderSplit);
    const age = profile.ageRange[0] + Math.floor(rnd() * (profile.ageRange[1] - profile.ageRange[0] + 1));
    const birth = new Date(ASOF.getTime() - (age * 365.25 + rnd() * 364) * 86400000);
    const payer = pickKey(profile.payers);
    const index = profile.index[Math.floor(rnd() * profile.index.length)];
    const comorbid = (Object.entries(profile.comorbid) as [CondKey, number][]).filter(([, p]) => rnd() < p).map(([k]) => k);
    const extra = Math.floor(rnd() * 5);
    const total = profile.minEncounters + extra;
    const edCount = profile.edMinimum + (rnd() < 0.3 ? 1 : 0);

    const entry: Bundle["entry"] = [];
    const add = (r: Resource) => entry.push({ fullUrl: `urn:uuid:${r.id}`, resource: r });
    const ref = `urn:uuid:${pid}`;

    add({ resourceType: "Patient", id: pid, gender, birthDate: iso(birth), active: true });
    add({
      resourceType: "Coverage", id: uuid(rnd), status: "active", type: { text: payer[0].toUpperCase() + payer.slice(1) },
      beneficiary: { reference: ref }, payor: [{ display: payer[0].toUpperCase() + payer.slice(1) }],
    });

    const onset = new Date(ASOF.getTime() - (60 + rnd() * 300) * 86400000);
    for (const key of [index, ...comorbid]) {
      const def = CONDITIONS[key];
      const [code, display] = (gender === "male" && def.male) || def.female;
      add({
        resourceType: "Condition", id: uuid(rnd), subject: { reference: ref },
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        code: { coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code, display }] },
        onsetDateTime: iso(key === index ? onset : new Date(onset.getTime() - rnd() * 700 * 86400000)),
      });
    }

    let home = 0;
    for (let e = 0; e < total; e++) {
      const isEd = e < edCount;
      const cls = isEd ? "EMER" : profile.homeEligible && e === 0 ? "HH" : rnd() < 0.12 ? "IMP" : "AMB";
      if (cls === "HH") home++;
      const start = new Date(ASOF.getTime() - rnd() * 360 * 86400000);
      add({
        resourceType: "Encounter", id: uuid(rnd), status: "finished", subject: { reference: ref },
        class: { system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: cls },
        period: { start: start.toISOString(), end: new Date(start.getTime() + (cls === "IMP" ? 3 * 86400000 : 3600000)).toISOString() },
      });
    }
    bundles.push({ resourceType: "Bundle", type: "collection", entry });
    meta.push({ index, gender, age, payer, encounters: total, ed: edCount, comorbid, home });
  }
  return { profile, seed, bundles, meta };
}

// ---- Checks -----------------------------------------------------------------------------------

export type TargetRow = { name: string; target: string; realised: string; pass: boolean };

// Compares realised shares with the profile's own targets. The tolerance is three standard errors plus half a point.
export function checkTargets(c: Cohort): TargetRow[] {
  const { profile: p, meta: m } = c;
  const n = m.length;
  const tol = (t: number) => 3 * Math.sqrt((t * (1 - t)) / n) + 0.005;
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const share = (t: number, count: number, name: string): TargetRow => ({ name, target: pct(t), realised: pct(count / n), pass: Math.abs(count / n - t) <= tol(t) });
  const rows: TargetRow[] = [];

  const ages = m.map((x) => x.age);
  rows.push({ name: "Age range", target: `${p.ageRange[0]} to ${p.ageRange[1]}`, realised: `${Math.min(...ages)} to ${Math.max(...ages)}`, pass: Math.min(...ages) >= p.ageRange[0] && Math.max(...ages) <= p.ageRange[1] });
  rows.push(share(p.genderSplit.female, m.filter((x) => x.gender === "female").length, `Female share${p.genderSource === "assumed" ? " (assumed 50%)" : ""}`));
  (Object.keys(p.payers) as Payer[]).forEach((k) => rows.push(share(p.payers[k], m.filter((x) => x.payer === k).length, `Payer: ${k}`)));
  p.index.forEach((k) => rows.push(share(1 / p.index.length, m.filter((x) => x.index === k).length, `Index: ${COND_LABEL[k]}`)));
  (Object.entries(p.comorbid) as [CondKey, number][]).forEach(([k, t]) => rows.push(share(t, m.filter((x) => x.comorbid.includes(k)).length, `Comorbid: ${COND_LABEL[k]}`)));
  const minEnc = Math.min(...m.map((x) => x.encounters));
  rows.push({ name: "Minimum encounters", target: `at least ${p.minEncounters}`, realised: `lowest ${minEnc}`, pass: minEnc >= p.minEncounters });
  if (p.edMinimum) {
    const minEd = Math.min(...m.map((x) => x.ed));
    rows.push({ name: "Minimum ED visits", target: `at least ${p.edMinimum}`, realised: `lowest ${minEd}`, pass: minEd >= p.edMinimum });
  }
  return rows;
}

export type StructRow = { name: string; detail: string; pass: boolean };

// Structural checks on the FHIR output. This is not the HL7 validator and does not check profiles or terminology.
export function checkStructure(c: Cohort): StructRow[] {
  let resources = 0, badRefs = 0, badDates = 0, dupIds = 0, missing = 0, sexCode = 0;
  const seen = new Set<string>();
  const dateOk = (s: unknown) => typeof s === "string" && !Number.isNaN(Date.parse(s));
  for (const b of c.bundles) {
    const ids = new Set(b.entry.map((e) => `urn:uuid:${e.resource.id}`));
    const patient = b.entry.find((e) => e.resource.resourceType === "Patient")!.resource;
    for (const { resource: r } of b.entry) {
      resources++;
      if (seen.has(r.id)) dupIds++;
      seen.add(r.id);
      const subj = (r.subject as { reference: string } | undefined)?.reference ?? (r.beneficiary as { reference: string } | undefined)?.reference;
      if (r.resourceType !== "Patient") {
        if (!subj || !ids.has(subj)) badRefs++;
      } else if (!r.gender || !r.birthDate) missing++;
      for (const k of ["birthDate", "onsetDateTime"]) if (k in r && !dateOk(r[k])) badDates++;
      if (r.period && !(dateOk((r.period as { start: string }).start) && Date.parse((r.period as { end: string }).end) >= Date.parse((r.period as { start: string }).start))) badDates++;
      if (r.resourceType === "Condition") {
        const code = ((r.code as { coding: { code: string }[] }).coding[0]).code;
        if ((code === "C50.919" && patient.gender === "male") || (code === "C50.929" && patient.gender === "female")) sexCode++;
      }
    }
  }
  return [
    { name: "Resources written", detail: resources.toLocaleString("en-US"), pass: resources > 0 },
    { name: "Unique ids", detail: dupIds ? `${dupIds} repeated` : "No repeats", pass: dupIds === 0 },
    { name: "References resolve inside their bundle", detail: badRefs ? `${badRefs} broken` : "All resolve", pass: badRefs === 0 },
    { name: "Required Patient fields", detail: missing ? `${missing} missing` : "Gender and birth date present", pass: missing === 0 },
    { name: "Dates parse and periods run forward", detail: badDates ? `${badDates} invalid` : "All valid", pass: badDates === 0 },
    { name: "Breast cancer code matches sex", detail: sexCode ? `${sexCode} mismatched` : "No mismatches", pass: sexCode === 0 },
  ];
}

export const toNdjson = (c: Cohort) => c.bundles.flatMap((b) => b.entry.map((e) => JSON.stringify(e.resource))).join("\n") + "\n";
