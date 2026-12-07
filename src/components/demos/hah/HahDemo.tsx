"use client";

import { useMemo, useState } from "react";
import { PARAMS, news2, shiftLoad, simulateCensus, type Consciousness, type Tier, type Vitals } from "@/lib/demos/hah/engine";

const PINK = "#FF007A";
const TEAL = "#00F5D4";
const BLUE = "#00B7FF";
const AMBER = "#FFC857";
const TIER_COLOR: Record<Tier, string> = { Emergency: PINK, Urgent: AMBER, "Urgent review": BLUE, Routine: TEAL };
const SCORE_COLOR = [TEAL, BLUE, AMBER, PINK];

const label = "text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/55";
const field = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-neon-teal/70";

function Basis({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

function Num({ id, text, v, min, max, step = 1, onChange }: { id: string; text: string; v: number; min: number; max: number; step?: number; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-baseline justify-between">
        <span className={label}>{text}</span>
        <span className="font-mono text-sm text-foreground">{v}</span>
      </label>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={v} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Toggle({ text, on, onChange }: { text: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm text-left transition-colors ${on ? "border-neon-teal/50 bg-neon-teal/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/70"}`}>
      {text}
      <span className={`h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${on ? "bg-neon-teal" : "bg-white/20"}`}>
        <span className={`block h-4 w-4 rounded-full bg-background transition-transform ${on ? "translate-x-4" : ""}`} />
      </span>
    </button>
  );
}

export default function HahDemo() {
  const census = useMemo(() => simulateCensus(), []);
  const scored = useMemo(() => census.map((p) => ({ p, n: news2(p.vitals) })), [census]);
  const order = useMemo(() => [...scored].sort((a, b) => b.n.total - a.n.total), [scored]);

  const [selected, setSelected] = useState(order[0].p.id);
  const base = census.find((p) => p.id === selected)!;
  const [edits, setEdits] = useState<Record<string, Vitals>>({});
  const [concern, setConcern] = useState<Record<string, boolean>>({});
  const vitals = edits[selected] ?? base.vitals;
  const setV = <K extends keyof Vitals>(k: K, val: Vitals[K]) => setEdits((e) => ({ ...e, [selected]: { ...vitals, [k]: val } }));
  const result = news2(vitals, !!concern[selected]);

  // The board and the shift load use edited vitals, so a change shows up across the census
  const live = census.map((p) => ({ p, n: news2(edits[p.id] ?? p.vitals, !!concern[p.id]) }));
  const tiers = (["Emergency", "Urgent", "Urgent review", "Routine"] as Tier[]).map((t) => ({ t, n: live.filter((x) => x.n.tier === t).length }));
  const load = shiftLoad(live.map((x) => x.n));
  const lowTelemetry = census.filter((p) => p.telemetry < 80).length;
  const edited = Object.keys(edits).length + Object.values(concern).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Census */}
      <section id="census" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Who needs a nurse in the next hour</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Twenty simulated patients on a home census, ranked by early warning score. The scoring is the published NEWS2 chart. The vital signs come from a seeded generator and no device is connected. Select a patient to open the chart.
          </p>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiers.map(({ t, n }) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
              <span className={label}>{t}</span>
              <span className="text-4xl font-serif" style={{ color: TIER_COLOR[t] }}>{n}</span>
            </div>
          ))}
        </div>

        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {order.map(({ p }) => {
            const n = live.find((x) => x.p.id === p.id)!.n;
            const on = p.id === selected;
            return (
              <li key={p.id}>
                <button type="button" onClick={() => setSelected(p.id)} aria-pressed={on}
                  className={`w-full text-left rounded-2xl border p-4 flex flex-col gap-2 transition-colors ${on ? "border-neon-teal/60 bg-neon-teal/10" : "border-white/10 bg-white/5 hover:border-white/25"}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm text-foreground">{p.id}</span>
                    <span className="font-serif text-3xl leading-none" style={{ color: TIER_COLOR[n.tier] }}>{n.total}</span>
                  </span>
                  <span className="text-sm text-foreground/75">{p.diagnosis}</span>
                  <span className="text-xs text-foreground/50">Age {p.age}. Day {p.daysInProgram}. {n.tier}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 2. Chart */}
      <section id="chart" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Open the chart: {base.id}</h2>
            <Basis>Sourced</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            NEWS2 with the oxygen saturation Scale 1, from the Royal College of Physicians chart. Move any vital sign and the score, the tier and the whole census update. Clinician concern can raise the tier and never lowers it.
          </p>
        </header>

        <div className="grid lg:grid-cols-[1fr_1fr] gap-8">
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5 content-start">
            <Num id="rr" text="Respiration (per min)" v={vitals.respiration} min={4} max={40} onChange={(n) => setV("respiration", n)} />
            <Num id="spo2" text="Oxygen saturation (%)" v={vitals.spo2} min={80} max={100} onChange={(n) => setV("spo2", n)} />
            <Num id="sbp" text="Systolic BP (mmHg)" v={vitals.systolic} min={60} max={230} onChange={(n) => setV("systolic", n)} />
            <Num id="hr" text="Pulse (per min)" v={vitals.heartRate} min={30} max={160} onChange={(n) => setV("heartRate", n)} />
            <Num id="temp" text="Temperature (°C)" v={vitals.temperature} min={34} max={41} step={0.1} onChange={(n) => setV("temperature", Math.round(n * 10) / 10)} />
            <div className="flex flex-col gap-2">
              <label htmlFor="loc" className={label}>Consciousness</label>
              <select id="loc" value={vitals.consciousness} onChange={(e) => setV("consciousness", e.target.value as Consciousness)} className={field}>
                {(["Alert", "Confusion", "Voice", "Pain", "Unresponsive"] as Consciousness[]).map((c) => <option key={c} value={c} className="bg-[#0F1923]">{c}</option>)}
              </select>
            </div>
            <Toggle text="On supplemental oxygen" on={vitals.oxygen} onChange={(x) => setV("oxygen", x)} />
            <Toggle text="Clinician concern" on={!!concern[selected]} onChange={(x) => setConcern((c) => ({ ...c, [selected]: x }))} />
            {edited > 0 && (
              <button type="button" onClick={() => { setEdits({}); setConcern({}); }} className="self-start text-sm underline text-foreground/60 hover:text-foreground sm:col-span-2">
                Reset the census to simulated values
              </button>
            )}
          </div>

          <div className="flex flex-col gap-5" aria-live="polite">
            <div className="flex items-end gap-5">
              <span className="text-8xl font-serif leading-none" style={{ color: TIER_COLOR[result.tier] }}>{result.total}</span>
              <span className="flex flex-col gap-1 pb-2">
                <span className={label}>NEWS2 total</span>
                <span className="text-2xl font-serif text-foreground">{result.tier}</span>
              </span>
            </div>
            <p className="text-foreground/80">{result.action}</p>
            <ul className="flex flex-col gap-2.5">
              {PARAMS.map(({ key, label: text }) => {
                const s = result.parts[key];
                return (
                  <li key={key} className="grid grid-cols-[minmax(0,11rem)_1fr_1.5rem] items-center gap-3 text-sm">
                    <span className="text-foreground/75">{text}</span>
                    <span className="flex gap-1" aria-hidden>
                      {[1, 2, 3].map((i) => (
                        <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i <= s ? SCORE_COLOR[s] : "rgba(255,255,255,0.08)" }} />
                      ))}
                    </span>
                    <span className="font-mono text-right text-foreground/70">{s}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Staffing */}
      <section id="staffing" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">What the census asks of the team</h2>
            <Basis>Modelled</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            The decision is whether the programme can staff and escalate safely. This counts the observation sets one 8 hour shift needs if every patient is observed at the NEWS2 minimum interval. It counts observation sets, not home visits, and it is a floor. Edit a patient above and watch it move.
          </p>
        </header>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
            <span className={label}>Observation sets per shift</span>
            <span className="text-5xl font-serif text-neon-teal">{load.sets}</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
            <span className={label}>Patients on continuous monitoring</span>
            <span className="text-5xl font-serif" style={{ color: PINK }}>{load.continuous}</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
            <span className={label}>Telemetry under 80%</span>
            <span className="text-5xl font-serif" style={{ color: AMBER }}>{lowTelemetry}</span>
            <span className="text-xs text-foreground/50">Share of expected device readings received. A patient with gaps is scored on stale data.</span>
          </div>
        </div>
        <p className="text-sm text-foreground/70 max-w-3xl">
          Each patient on continuous monitoring or hourly observations needs a named clinician who can respond and a transfer route that works at night. Those two items set the staffing, and the score only tells you how many patients need them.
        </p>
      </section>

      {/* 4. Limits */}
      <section id="limits" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-4 scroll-mt-28">
        <h2 className="text-3xl font-serif text-foreground">What this demo is and is not</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/75">
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Scoring.</span> NEWS2 Scale 1 as published by the <a href="https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/" target="_blank" rel="noopener noreferrer" className="underline">Royal College of Physicians</a>. It is a UK tool, so a US programme needs its own clinical governance before use.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Patients.</span> Twenty simulated people from a fixed seed. No device, record or real person is involved.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">No prediction.</span> The score reads current vital signs. It does not predict deterioration, and its escalation accuracy has not been tested against outcomes.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Not clinical advice.</span> Nothing here replaces a clinician&rsquo;s judgement, and nothing leaves your browser.</li>
        </ul>
      </section>
    </div>
  );
}
