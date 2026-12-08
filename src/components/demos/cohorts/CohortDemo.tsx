"use client";

import { useMemo, useState } from "react";
import {
  COND_LABEL, PROFILES, checkStructure, checkTargets, generate, toNdjson, type Profile,
} from "@/lib/demos/cohorts/engine";

const PINK = "#FF007A";
const TEAL = "#00F5D4";

const label = "text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/55";
const field = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-neon-teal/70";

function Basis({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Mark({ pass }: { pass: boolean }) {
  return (
    <span className="font-mono text-xs" style={{ color: pass ? TEAL : PINK }}>
      {pass ? "PASS" : "FAIL"}
    </span>
  );
}

export default function CohortDemo() {
  const [profile, setProfile] = useState<Profile>(PROFILES[0]);
  const [size, setSize] = useState(profile.population);
  const [seed, setSeed] = useState(20261207);
  const [open, setOpen] = useState(0);

  const cohort = useMemo(() => generate(profile, size, seed), [profile, size, seed]);
  const targets = useMemo(() => checkTargets(cohort), [cohort]);
  const structure = useMemo(() => checkStructure(cohort), [cohort]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    cohort.bundles.forEach((b) => b.entry.forEach((e) => (c[e.resource.resourceType] = (c[e.resource.resourceType] ?? 0) + 1)));
    return c;
  }, [cohort]);
  const allPass = targets.every((t) => t.pass) && structure.every((s) => s.pass);
  const selected = cohort.bundles[Math.min(open, cohort.bundles.length - 1)];

  const config = { ...profile, seed, population: size };
  const report = { profile: profile.id, seed, population: size, generated: counts, targets, structure, note: "Checks compare the output with the profile's own targets and test FHIR structure. They are not a clinical validation." };

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Build */}
      <section id="build" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Build a test cohort</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Pick a profile and a size. The generator runs in your browser and writes FHIR R4 Patient, Coverage, Condition and Encounter resources. The same seed always gives the same cohort.
          </p>
        </header>
        <div className="flex gap-2 flex-wrap" role="group" aria-label="Cohort profile">
          {PROFILES.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === profile.id}
              onClick={() => { setProfile(p); setSize(p.population); setOpen(0); }}
              className={`rounded-full px-5 py-2.5 text-sm transition-colors ${p.id === profile.id ? "bg-neon-teal text-background font-semibold" : "glass text-foreground"}`}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-6 items-end">
          <div className="flex flex-col gap-2">
            <label htmlFor="size" className="flex items-baseline justify-between">
              <span className={label}>Patients</span>
              <span className="font-mono text-sm text-foreground">{size}</span>
            </label>
            <input id="size" type="range" className="range" min={50} max={1000} step={50} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="seed" className={label}>Seed</label>
            <input id="seed" type="number" value={seed} onChange={(e) => setSeed(Math.floor(Number(e.target.value) || 0))} className={field} />
          </div>
          <button type="button" onClick={() => setSeed(Math.floor(Math.random() * 1e9))} className="glass rounded-full px-5 py-2.5 text-sm text-foreground">New seed</button>
        </div>
        <ul className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {(["Patient", "Coverage", "Condition", "Encounter"] as const).map((k) => (
            <li key={k} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
              <span className={label}>{k}</span>
              <span className="text-3xl font-serif text-neon-teal">{(counts[k] ?? 0).toLocaleString("en-US")}</span>
            </li>
          ))}
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1 col-span-2 lg:col-span-1">
            <span className={label}>Index conditions</span>
            <span className="text-sm text-foreground/75">{profile.index.map((k) => COND_LABEL[k]).join(", ")}</span>
          </li>
        </ul>
      </section>

      {/* 2. Passport */}
      <section id="passport" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">What the checks prove and what they do not</h2>
            <Basis>Simulated</Basis>
            <span className="font-mono text-sm" style={{ color: allPass ? TEAL : PINK }}>{allPass ? "All checks pass" : "A check failed"}</span>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            These checks run on the cohort you just built. The first set tests whether the output hit the profile&rsquo;s own targets, within three standard errors. The second tests FHIR structure. Neither compares the cohort with a real population, so passing says the generator did what it was told and nothing about clinical realism.
          </p>
        </header>
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8">
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-xs sm:text-sm sm:min-w-[420px]">
              <thead>
                <tr className="text-left text-foreground/50">
                  <th className="px-2 py-2 font-medium">Against the profile</th>
                  <th className="px-2 py-2 font-medium text-right">Target</th>
                  <th className="px-2 py-2 font-medium text-right">Output</th>
                  <th className="px-2 py-2 font-medium text-right">Result</th>
                </tr>
              </thead>
              <tbody>
                {targets.map((t) => (
                  <tr key={t.name} className="border-t border-white/10">
                    <td className="px-2 py-2 text-foreground/80">{t.name}</td>
                    <td className="px-2 py-2 text-right font-mono text-foreground/60">{t.target}</td>
                    <td className="px-2 py-2 text-right font-mono">{t.realised}</td>
                    <td className="px-2 py-2 text-right"><Mark pass={t.pass} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-3 content-start">
            <li className={label}>FHIR structure</li>
            {structure.map((s) => (
              <li key={s.name} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm text-foreground">{s.name}</span>
                  <Mark pass={s.pass} />
                </span>
                <span className="text-xs text-foreground/55">{s.detail}</span>
              </li>
            ))}
            <li className="text-xs text-foreground/50">This is not the HL7 validator. Profile conformance and terminology are not checked.</li>
          </ul>
        </div>
        <p className="text-xs text-foreground/50 max-w-3xl">
          Age and sex targets use the profile file. Where a profile gave no sex split the generator assumes 50% and says so in the row. Comorbidity targets are Illustrative.
        </p>
      </section>

      {/* 3. Inspect and export */}
      <section id="export" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Inspect a patient and take the files</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            The downloads are real. Resources come as FHIR NDJSON, one resource per line, which loads into most FHIR servers. Nothing is uploaded anywhere.
          </p>
        </header>
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
          <ul className="flex flex-col gap-2 max-h-80 overflow-auto pr-1">
            {cohort.meta.slice(0, 12).map((m, i) => (
              <li key={i}>
                <button type="button" onClick={() => setOpen(i)} aria-pressed={open === i}
                  className={`w-full text-left rounded-xl border px-3 py-2.5 text-sm transition-colors ${open === i ? "border-neon-teal/60 bg-neon-teal/10" : "border-white/10 bg-white/5 hover:border-white/25"}`}>
                  <span className="text-foreground">{m.gender === "female" ? "Female" : "Male"}, {m.age}</span>
                  <span className="text-foreground/60"> · {COND_LABEL[m.index]}{m.comorbid.length ? ` + ${m.comorbid.length}` : ""} · {m.payer} · {m.encounters} encounters</span>
                </button>
              </li>
            ))}
          </ul>
          <pre className="rounded-2xl border border-white/10 bg-black/30 p-4 text-xs font-mono text-foreground/80 overflow-auto max-h-80" aria-label="Selected patient FHIR bundle">
            {JSON.stringify(selected, null, 2)}
          </pre>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button type="button" className="inline-flex items-center rounded-full px-6 py-3 font-semibold bg-neon-teal text-background" onClick={() => download(`${profile.id}-${seed}.ndjson`, toNdjson(cohort), "application/fhir+ndjson")}>
            Download FHIR NDJSON
          </button>
          <button type="button" className="glass rounded-full px-6 py-3 text-foreground" onClick={() => download(`${profile.id}-config.json`, JSON.stringify(config, null, 2), "application/json")}>
            Download cohort config
          </button>
          <button type="button" className="glass rounded-full px-6 py-3 text-foreground" onClick={() => download(`${profile.id}-checks.json`, JSON.stringify(report, null, 2), "application/json")}>
            Download check report
          </button>
        </div>
      </section>

      {/* 4. Limits */}
      <section id="limits" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-4 scroll-mt-28">
        <h2 className="text-3xl font-serif text-foreground">What this generator is and is not</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/75">
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Not Synthea.</span> This is a small rule-based generator. It has no disease progression, no medications, no labs and no care pathways.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">No real data.</span> No real patient record was used as input, so none appears in the output. That is the only privacy claim made here.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Not validated against a population.</span> Ages, sex, payer and condition mix follow the profile. Nothing is compared with CMS or any real cohort.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Fit for plumbing tests.</span> Use it to exercise a FHIR pipeline, a prior authorization flow or a dashboard. Do not use it to estimate real outcomes.</li>
        </ul>
      </section>
    </div>
  );
}
