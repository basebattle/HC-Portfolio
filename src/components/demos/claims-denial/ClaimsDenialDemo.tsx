"use client";

import { useMemo, useState } from "react";
import {
  DEFAULTS, PAYERS, RULES, SERVICE_LINES, ROOT_CAUSE_LABEL, scoreClaim, sensitivity, simulateClaims, value, money,
  type Claim, type Inputs, type Payer, type ServiceLine,
} from "@/lib/demos/claims-denial/engine";

const PINK = "#FF007A";
const TEAL = "#00F5D4";
const BLUE = "#00B7FF";
const BAND_COLOR = { Low: TEAL, Elevated: BLUE, High: PINK } as const;

const BLANK: Claim = {
  id: "YOUR-CLAIM", payer: "commercial_a", serviceLine: "Advanced imaging", billed: 2400, auth: "on_file",
  eligibilityVerified: true, benefit: "covered", documentation: "complete", codingChecked: true,
  possibleDuplicate: false, daysSinceService: 12,
};

const PRESETS: { label: string; claim: Partial<Claim> }[] = [
  { label: "Clean claim", claim: {} },
  { label: "No authorization", claim: { auth: "missing", eligibilityVerified: false } },
  { label: "Thin documentation", claim: { documentation: "missing", codingChecked: false } },
  { label: "Uncovered service", claim: { benefit: "not_covered" } },
];

const label = "text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/55";
const field = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-neon-teal/70";

function Basis({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

function Select<T extends string>({ id, text, value: v, options, onChange }: {
  id: string; text: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={label}>{text}</label>
      <select id={id} value={v} onChange={(e) => onChange(e.target.value as T)} className={field}>
        {options.map((o) => <option key={o.value} value={o.value} className="bg-[#0F1923]">{o.label}</option>)}
      </select>
    </div>
  );
}

function Toggle({ text, on, onChange }: { text: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm text-left transition-colors ${on ? "border-neon-teal/50 bg-neon-teal/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/70"}`}>
      {text}
      <span className={`h-5 w-9 rounded-full p-0.5 transition-colors ${on ? "bg-neon-teal" : "bg-white/20"}`}>
        <span className={`block h-4 w-4 rounded-full bg-background transition-transform ${on ? "translate-x-4" : ""}`} />
      </span>
    </button>
  );
}

function Gauge({ score, band }: { score: number; band: keyof typeof BAND_COLOR }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`Risk score ${score} out of 100, ${band}`}>
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle cx="64" cy="64" r={r} fill="none" stroke={BAND_COLOR[band]} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset .5s ease, stroke .3s" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-serif" style={{ color: BAND_COLOR[band] }}>{score}</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/55">{band}</span>
      </div>
    </div>
  );
}

function Slider({ id, text, min, max, step, v, fmt, onChange }: {
  id: string; text: string; min: number; max: number; step: number; v: number; fmt: (n: number) => string; onChange: (n: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3">
        <span className={label}>{text}</span>
        <span className="font-mono text-sm text-foreground">{fmt(v)}</span>
      </label>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={v} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export default function ClaimsDenialDemo() {
  const [claim, setClaim] = useState<Claim>(BLANK);
  const set = <K extends keyof Claim>(k: K, v: Claim[K]) => setClaim((c) => ({ ...c, [k]: v }));
  const result = useMemo(() => scoreClaim(claim), [claim]);

  const worklist = useMemo(() => simulateClaims().map(scoreClaim), []);
  const top = useMemo(() => [...worklist].sort((a, b) => b.exposure - a.exposure).slice(0, 8), [worklist]);
  const flagged = worklist.filter((s) => s.band !== "Low");
  const drivers = useMemo(
    () => RULES.map((r) => ({ rule: r, n: flagged.filter((s) => s.fired.some((f) => f.id === r.id)).length })).filter((d) => d.n).sort((a, b) => b.n - a.n),
    [flagged],
  );
  const flaggedPoints = flagged.reduce((s, x) => s + x.totalPoints, 0);
  const fixableShare = flaggedPoints ? Math.round((flagged.reduce((s, x) => s + x.fixablePoints, 0) / flaggedPoints) * 100) : 0;

  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const setIn = (k: keyof Inputs) => (n: number) => setInputs((i) => ({ ...i, [k]: n }));
  const v = value(inputs);
  const swing = sensitivity(inputs);
  const maxSwing = Math.max(...swing.map((s) => Math.max(Math.abs(s.low), Math.abs(s.high))), 1);

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Score one claim */}
      <section id="score" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Score a claim before it goes out</h2>
            <Basis>Modelled</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Set the facts the front end knows at release. Each rule that fires adds points and names the denial code it tends to produce. The weights are hand-set and nothing here is trained, so read the score as a checklist ranking and not a probability.
          </p>
          <div className="flex gap-2 flex-wrap pt-1" aria-label="Example claims">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" onClick={() => setClaim({ ...BLANK, ...p.claim })} className="glass rounded-full px-4 py-2 text-sm text-foreground">
                {p.label}
              </button>
            ))}
          </div>
        </header>

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
          <div className="grid sm:grid-cols-2 gap-4 content-start">
            <Select<Payer> id="payer" text="Payer" value={claim.payer} onChange={(x) => set("payer", x)}
              options={(Object.keys(PAYERS) as Payer[]).map((p) => ({ value: p, label: PAYERS[p].label }))} />
            <Select<ServiceLine> id="line" text="Service line" value={claim.serviceLine} onChange={(x) => set("serviceLine", x)}
              options={SERVICE_LINES.map((s) => ({ value: s, label: s }))} />
            <Select id="auth" text="Authorization" value={claim.auth} onChange={(x) => set("auth", x)}
              options={[{ value: "on_file", label: "On file" }, { value: "missing", label: "Required, missing" }, { value: "not_required", label: "Not required" }]} />
            <Select id="benefit" text="Benefit check" value={claim.benefit} onChange={(x) => set("benefit", x)}
              options={[{ value: "covered", label: "Covered" }, { value: "unknown", label: "Not checked" }, { value: "not_covered", label: "Not covered" }]} />
            <Select id="doc" text="Documentation" value={claim.documentation} onChange={(x) => set("documentation", x)}
              options={[{ value: "complete", label: "Complete" }, { value: "partial", label: "Incomplete" }, { value: "missing", label: "Missing" }]} />
            <div className="flex flex-col gap-2">
              <label htmlFor="days" className={label}>Days since service</label>
              <input id="days" type="number" min={0} max={400} value={claim.daysSinceService}
                onChange={(e) => set("daysSinceService", Math.max(0, Number(e.target.value) || 0))} className={field} />
              <span className="text-xs text-foreground/50">
                Filing window {PAYERS[claim.payer].filingDays} days. <span className="font-mono">{PAYERS[claim.payer].basis}</span>
              </span>
            </div>
            <Toggle text="Eligibility verified" on={claim.eligibilityVerified} onChange={(x) => set("eligibilityVerified", x)} />
            <Toggle text="Coding checked" on={claim.codingChecked} onChange={(x) => set("codingChecked", x)} />
            <Toggle text="Possible duplicate on account" on={claim.possibleDuplicate} onChange={(x) => set("possibleDuplicate", x)} />
            <div className="flex flex-col gap-2">
              <label htmlFor="billed" className={label}>Billed charge ($)</label>
              <input id="billed" type="number" min={0} step={50} value={claim.billed}
                onChange={(e) => set("billed", Math.max(0, Number(e.target.value) || 0))} className={field} />
            </div>
          </div>

          <div className="flex flex-col gap-5" aria-live="polite">
            <div className="flex items-center gap-6">
              <Gauge score={result.score} band={result.band} />
              <div className="flex flex-col gap-1">
                <span className={label}>Charge at risk, ranked</span>
                <span className="text-4xl font-serif text-foreground">{money(result.exposure)}</span>
                <span className="text-xs text-foreground/50">Billed charge scaled by score. A ranking aid, not an expected loss.</span>
              </div>
            </div>
            {result.fired.length === 0 ? (
              <p className="rounded-2xl border border-neon-teal/30 bg-neon-teal/5 p-4 text-sm text-foreground/80">
                No rule fires. Release the claim.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                <li className="text-xs text-foreground/50 list-none">
                  <span style={{ color: TEAL }}>Teal points</span> come from causes the front end can change. <span style={{ color: PINK }}>Pink points</span> cannot be changed before service.
                </li>
                {result.fired.map((r) => (
                  <li key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-foreground font-medium">{r.label}</span>
                      <span className="flex items-center gap-2 font-mono text-xs text-foreground/60">
                        CARC {r.carc}
                        <span style={{ color: r.fixable ? TEAL : PINK }}>+{r.points}</span>
                      </span>
                    </div>
                    <p className="text-xs text-foreground/50">{ROOT_CAUSE_LABEL[r.rootCause]}. {r.carcText}</p>
                    <p className="text-sm text-foreground/75">{r.fix}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 2. Worklist */}
      <section id="worklist" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Where the prevention queue starts</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            {worklist.length} claims generated from a fixed seed, then scored by the same rules. The feature mix is set by the generator, so these counts show how the queue would look and prove nothing about any real provider. Select a row to load it above.
          </p>
        </header>

        <div className="grid sm:grid-cols-3 gap-4">
          {(["High", "Elevated", "Low"] as const).map((b) => (
            <div key={b} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
              <span className={label}>{b}</span>
              <span className="text-4xl font-serif" style={{ color: BAND_COLOR[b] }}>{worklist.filter((s) => s.band === b).length}</span>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm sm:min-w-[560px]">
            <thead>
              <tr className="text-left text-foreground/50">
                <th className="px-2 py-2 font-medium">Claim</th>
                <th className="px-2 py-2 font-medium">Payer</th>
                <th className="px-2 py-2 font-medium hidden sm:table-cell">Service</th>
                <th className="px-2 py-2 font-medium text-right">At risk</th>
                <th className="px-2 py-2 font-medium text-right">Score</th>
                <th className="px-2 py-2 font-medium hidden sm:table-cell">Main driver</th>
              </tr>
            </thead>
            <tbody>
              {top.map((s) => (
                <tr key={s.claim.id} className="border-t border-white/10">
                  <td className="px-2 py-2.5">
                    <button type="button" className="font-mono whitespace-nowrap text-neon-teal underline underline-offset-4"
                      onClick={() => { setClaim(s.claim); document.getElementById("score")?.scrollIntoView({ behavior: "smooth" }); }}>
                      {s.claim.id}
                    </button>
                  </td>
                  <td className="px-2 py-2.5 text-foreground/70">
                    {PAYERS[s.claim.payer].label}
                    <span className="block sm:hidden text-xs text-foreground/50">{s.fired[0]?.label ?? "None"}</span>
                  </td>
                  <td className="px-2 py-2.5 text-foreground/70 hidden sm:table-cell">{s.claim.serviceLine}</td>
                  <td className="px-2 py-2.5 text-right font-mono">{money(s.exposure)}</td>
                  <td className="px-2 py-2.5 text-right font-mono" style={{ color: BAND_COLOR[s.band] }}>{s.score}</td>
                  <td className="px-2 py-2.5 text-foreground/70 hidden sm:table-cell">{s.fired[0]?.label ?? "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-serif text-foreground">What fires most across flagged claims</h3>
          <ul className="flex flex-col gap-2.5">
            {drivers.map(({ rule, n }) => (
              <li key={rule.id} className="grid grid-cols-[minmax(0,12.5rem)_1fr_2.5rem] items-center gap-3 text-sm">
                <span className="text-foreground/75">{rule.label}</span>
                <span className="h-2.5 rounded-full bg-white/8 overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                  <span className="block h-full rounded-full" style={{ width: `${(n / drivers[0].n) * 100}%`, background: rule.fixable ? TEAL : PINK }} />
                </span>
                <span className="font-mono text-right text-foreground/70">{n}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-foreground/70 max-w-3xl">
            In this simulated queue, {fixableShare}% of the points on flagged claims come from causes the front end can change. Pink bars are causes it cannot, such as a service the plan does not cover. That share decides whether prevention beats adding staff to the denial queue, and it is the number to measure on your own remittance history before spending anything.
          </p>
        </div>
      </section>

      {/* 3. Value */}
      <section id="value" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">What prevention is worth</h2>
            <Basis>Modelled</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            The result restates your inputs and measures nothing. Defaults are placeholders. Replace them with your own denial counts and write-off history.
          </p>
        </header>
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="flex flex-col gap-5">
            <Slider id="den" text="Denials per year" min={5000} max={50000} step={1000} v={inputs.denials} fmt={(n) => n.toLocaleString("en-US")} onChange={setIn("denials")} />
            <Slider id="prev" text="Share prevented" min={5} max={40} step={1} v={inputs.preventedPct} fmt={(n) => `${n}%`} onChange={setIn("preventedPct")} />
            <Slider id="rew" text="Rework cost per denial" min={15} max={75} step={1} v={inputs.reworkCost} fmt={(n) => `$${n}`} onChange={setIn("reworkCost")} />
            <Slider id="clm" text="Average claim value" min={500} max={5000} step={100} v={inputs.claimValue} fmt={(n) => `$${n.toLocaleString("en-US")}`} onChange={setIn("claimValue")} />
            <Slider id="wo" text="Share otherwise written off" min={5} max={30} step={1} v={inputs.writeOffPct} fmt={(n) => `${n}%`} onChange={setIn("writeOffPct")} />
            <button type="button" onClick={() => setInputs(DEFAULTS)} className="self-start text-sm underline text-foreground/60 hover:text-foreground">Reset to defaults</button>
          </div>
          <div className="flex flex-col gap-6" aria-live="polite">
            <div className="flex flex-col gap-1">
              <span className={label}>Annual value</span>
              <span className="text-6xl font-serif text-neon-teal">{money(v.total)}</span>
              <span className="text-sm text-foreground/60">
                {Math.round(v.prevented).toLocaleString("en-US")} denials prevented. Rework avoided {money(v.rework)}. Write-offs avoided {money(v.writeOff)}.
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-xl font-serif text-foreground">What moves the answer</h3>
              <p className="text-xs text-foreground/50">Change in annual value when one input moves 25% either way.</p>
              <ul className="flex flex-col gap-2.5">
                {swing.map((s) => (
                  <li key={s.label} className="grid grid-cols-[minmax(0,10rem)_1fr_4rem] items-center gap-3 text-sm">
                    <span className="text-foreground/75 truncate">{s.label}</span>
                    <span className="relative h-2.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <span className="absolute inset-y-0 rounded-full" style={{ left: "50%", width: `${(s.high / maxSwing) * 50}%`, background: BLUE }} />
                      <span className="absolute inset-y-0 rounded-full" style={{ right: "50%", width: `${(Math.abs(s.low) / maxSwing) * 50}%`, background: PINK }} />
                    </span>
                    <span className="font-mono text-right text-foreground/70">±{money(s.high)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Limits */}
      <section id="limits" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-4 scroll-mt-28">
        <h2 className="text-3xl font-serif text-foreground">What this demo is and is not</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/75">
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Rule weights.</span> Hand-set by the author. A real rollout fits them to remittance history and checks them against a measured baseline.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">No language model.</span> Scoring is plain rules that run in your browser. Nothing you enter leaves the page.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Claims.</span> Every claim is simulated from a fixed seed. No patient or provider data is used.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Filing windows.</span> Only the Medicare fee-for-service window is sourced (<a href="https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-B/part-424/subpart-C/section-424.44" target="_blank" rel="noopener noreferrer" className="underline">42 CFR 424.44</a>). The others are illustrative, so use your contracts.</li>
        </ul>
      </section>
    </div>
  );
}
