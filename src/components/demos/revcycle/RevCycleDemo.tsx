"use client";

import { useMemo, useState } from "react";
import {
  DAYS, PAYERS, REASONS, dateOf, detect, generateClaims, kpis, leakDollars, money, rolling, settleClaims, type Leak,
} from "@/lib/demos/revcycle/engine";

const PINK = "#FF007A";
const TEAL = "#00F5D4";
const BLUE = "#00B7FF";

const label = "text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/55";
const field = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-neon-teal/70";

function Basis({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

function Slider({ id, text, min, max, step, v, fmt, onChange, disabled }: {
  id: string; text: string; min: number; max: number; step: number; v: number; fmt: (n: number) => string; onChange: (n: number) => void; disabled?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-2 transition-opacity ${disabled ? "opacity-35 pointer-events-none" : ""}`}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3">
        <span className={label}>{text}</span>
        <span className="font-mono text-sm text-foreground">{fmt(v)}</span>
      </label>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={v} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export default function RevCycleDemo() {
  const base = useMemo(() => generateClaims(), []);
  const [on, setOn] = useState(true);
  const [payer, setPayer] = useState(0);
  const [month, setMonth] = useState(12);
  const [shiftPts, setShiftPts] = useState(10);
  const [h, setH] = useState(6);
  const [owned, setOwned] = useState(60);
  const [filter, setFilter] = useState<number | "all">("all");

  const leak: Leak = { on, payer, startDay: Math.round(month * 30.4), shift: shiftPts / 100 };
  const rows = useMemo(() => settleClaims(base, leak), [base, on, payer, month, shiftPts]); // eslint-disable-line react-hooks/exhaustive-deps
  const det = useMemo(() => detect(rows, leak, h), [rows, h]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = filter === "all" ? rows : rows.filter((r) => r.payer === filter);
  const kpiRows = kpis(shown);

  const series = useMemo(() => rolling(rows, payer), [rows, payer]);
  const baseRate = useMemo(() => {
    const mine = rows.filter((r) => r.payer === payer && r.day < 150);
    return mine.filter((r) => r.denied).length / Math.max(1, mine.length);
  }, [rows, payer]);

  const W = 640, H = 190, padL = 48, padB = 22;
  const maxRate = Math.max(0.2, ...series.map((s) => s.rate)) * 1.1;
  const x = (d: number) => padL + (d / DAYS) * (W - padL - 8);
  const y = (r: number) => 8 + (1 - r / maxRate) * (H - padB - 8);
  const path = series.map((s, i) => `${i ? "L" : "M"}${x(s.day).toFixed(1)},${y(s.rate).toFixed(1)}`).join(" ");

  const alarmDay = det.leakAlarmDay;
  const toAlarm = on && alarmDay !== null ? leakDollars(rows, leak.startDay, alarmDay) : 0;
  const toReport = on && det.reportDay !== null ? leakDollars(rows, leak.startDay, det.reportDay) : 0;
  const avoided = (toReport - toAlarm) * (owned / 100);
  const total = leakDollars(rows, leak.startDay, DAYS);
  const years = DAYS / 365;

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Measures */}
      <section id="measures" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">The measures a month-end report shows</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Fifteen thousand simulated claims over two years, with the payer mix, denial rates and lags set by hand as Illustrative inputs. Every figure is computed from those claims. Pick a payer to filter. The leak you plant below changes these numbers too.
          </p>
        </header>
        <div className="flex gap-2 flex-wrap" role="group" aria-label="Payer filter">
          {(["all", ...PAYERS.map((_, i) => i)] as (number | "all")[]).map((p) => (
            <button key={p} type="button" aria-pressed={filter === p} onClick={() => setFilter(p)}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${filter === p ? "bg-neon-teal text-background font-semibold" : "glass text-foreground"}`}>
              {p === "all" ? "All payers" : PAYERS[p].label}
            </button>
          ))}
        </div>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {kpiRows.map((k) => (
            <li key={k.key} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1.5">
              <span className={label}>{k.label}</span>
              <span className="text-3xl font-serif text-neon-teal">{k.value}</span>
              <span className="text-xs text-foreground/50">{k.how}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-foreground/50 max-w-3xl">
          No benchmark lines are shown, because I have no verified source for them. Add your own targets before you read any of these as good or bad.
        </p>
      </section>

      {/* 2. Leak */}
      <section id="leak" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Plant a leak and see who notices first</h2>
            <Basis>Modelled</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Pick a payer and make it start denying more claims, mostly {REASONS[0].toLowerCase()} denials. A control chart watches every payer claim by claim. The month-end report only shows the problem once the month closes and ten days pass. The gap between the two is what detection buys.
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="flex flex-col gap-5">
            <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm text-left transition-colors ${on ? "border-neon-teal/50 bg-neon-teal/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/70"}`}>
              Leak switched on
              <span className={`h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${on ? "bg-neon-teal" : "bg-white/20"}`}>
                <span className={`block h-4 w-4 rounded-full bg-background transition-transform ${on ? "translate-x-4" : ""}`} />
              </span>
            </button>
            <div className={`flex flex-col gap-2 ${on ? "" : "opacity-35 pointer-events-none"}`}>
              <label htmlFor="lp" className={label}>Payer that starts denying more</label>
              <select id="lp" value={payer} onChange={(e) => setPayer(Number(e.target.value))} className={field}>
                {PAYERS.map((p, i) => (p.id === "self" ? null : <option key={p.id} value={i} className="bg-[#0F1923]">{p.label}</option>))}
              </select>
            </div>
            <Slider id="lm" text="Leak starts" min={6} max={21} step={1} v={month} fmt={(m) => dateOf(Math.round(m * 30.4))} onChange={setMonth} disabled={!on} />
            <Slider id="ls" text="Extra denials" min={3} max={20} step={1} v={shiftPts} fmt={(n) => `+${n} points`} onChange={setShiftPts} disabled={!on} />
            <Slider id="h" text="Alert sensitivity" min={3} max={10} step={1} v={h} fmt={(n) => (n <= 4 ? "High" : n <= 7 ? "Medium" : "Low")} onChange={setH} />
            <Slider id="ow" text="Alerts someone works" min={0} max={100} step={10} v={owned} fmt={(n) => `${n}%`} onChange={setOwned} disabled={!on} />
          </div>

          <div className="flex flex-col gap-5" aria-live="polite">
            <figure className="flex flex-col gap-2">
              <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Four week denial rate for ${PAYERS[payer].label}`} className="chart w-full">
                {[0, 0.5, 1].map((f) => (
                  <g key={f}>
                    <line x1={padL} x2={W - 8} y1={y(maxRate * f)} y2={y(maxRate * f)} stroke="rgba(255,255,255,0.08)" />
                    <text x={padL - 6} y={y(maxRate * f) + 3} textAnchor="end" fontSize="9" fill="rgba(232,237,240,0.55)">{(maxRate * f * 100).toFixed(0)}%</text>
                  </g>
                ))}
                <line x1={padL} x2={W - 8} y1={y(baseRate)} y2={y(baseRate)} stroke="rgba(232,237,240,0.45)" strokeDasharray="4 4" />
                <path d={path} fill="none" stroke={BLUE} strokeWidth="2" />
                {on && <line x1={x(leak.startDay)} x2={x(leak.startDay)} y1="6" y2={H - padB} stroke={PINK} strokeDasharray="3 3" />}
                {on && alarmDay !== null && <line x1={x(alarmDay)} x2={x(alarmDay)} y1="6" y2={H - padB} stroke={TEAL} strokeWidth="2" />}
                {on && det.reportDay !== null && <line x1={x(det.reportDay)} x2={x(det.reportDay)} y1="6" y2={H - padB} stroke="#FFC857" strokeDasharray="2 3" />}
                {det.alarms.filter((a) => a.payer !== payer || !on || a.day < leak.startDay).filter((a) => a.payer === payer).map((a, i) => (
                  <circle key={i} cx={x(a.day)} cy={H - padB - 4} r="3" fill="none" stroke="rgba(232,237,240,0.6)" />
                ))}
                <text x={padL} y={H - 6} fontSize="9" fill="rgba(232,237,240,0.55)">Jan 2024</text>
                <text x={W - 8} y={H - 6} textAnchor="end" fontSize="9" fill="rgba(232,237,240,0.55)">Dec 2025</text>
              </svg>
              <figcaption className="text-xs text-foreground/55 flex gap-x-4 gap-y-1 flex-wrap">
                <span><span style={{ color: BLUE }}>&#9632;</span> Four week denial rate, {PAYERS[payer].label}</span>
                <span>Dashed grey: baseline</span>
                {on && <span style={{ color: PINK }}>Leak starts</span>}
                {on && <span style={{ color: TEAL }}>First alert</span>}
                {on && <span style={{ color: "#FFC857" }}>Month-end report</span>}
                <span>Rings: false alerts</span>
              </figcaption>
            </figure>

            {!on ? (
              <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-foreground/75">
                No leak is planted, so every alert is a false alarm. At this sensitivity the detector raised {det.alarms.length} alerts across all payers in two years. Switch the leak on to see what an alert is worth.
              </p>
            ) : alarmDay === null ? (
              <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-foreground/80">
                The detector never fired for this leak at this sensitivity. The leak cost {money(total)} over the window. Raise the sensitivity or the size of the leak.
              </p>
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>First alert</dt><dd className="text-xl font-serif mt-1" style={{ color: TEAL }}>{dateOf(alarmDay)}</dd><dd className="text-xs text-foreground/50 mt-1">{alarmDay - leak.startDay} days after the leak began</dd></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Month-end report</dt><dd className="text-xl font-serif mt-1" style={{ color: "#FFC857" }}>{dateOf(det.reportDay!)}</dd><dd className="text-xs text-foreground/50 mt-1">{det.reportDay! - alarmDay} days after the alert</dd></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Leaked before the alert</dt><dd className="text-2xl font-serif mt-1 text-foreground">{money(toAlarm)}</dd></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Leaked before the report</dt><dd className="text-2xl font-serif mt-1 text-foreground">{money(toReport)}</dd></div>
                </dl>
                <div className="rounded-2xl border border-neon-teal/30 bg-neon-teal/5 p-4 flex flex-col gap-1">
                  <span className={label}>Value of acting on the alert</span>
                  <span className="text-4xl font-serif text-neon-teal">{money(avoided)}</span>
                  <span className="text-xs text-foreground/60">
                    Leak dollars between the alert and the report, times the share of alerts someone works. The same detector raised {det.falseAlarms} false alerts over two years, about {(det.falseAlarms / years).toFixed(1)} a year, and each one needs someone to look at it. At 0% ownership the value is zero.
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
        <p className="text-sm text-foreground/70 max-w-3xl">
          Detection pays only when someone owns the follow-up and the false alerts stay few enough to be worth working. Turn sensitivity up and watch the leak surface sooner and the false alerts multiply.
        </p>
      </section>

      {/* 3. Limits */}
      <section id="limits" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-4 scroll-mt-28">
        <h2 className="text-3xl font-serif text-foreground">What this demo is and is not</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/75">
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Claims.</span> Simulated from a fixed seed. No real hospital, payer or patient is involved, and the payers are generic labels.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Detector.</span> A standard CUSUM control chart on denial rate, set to catch an eight point rise. It is not a language model and it does not read notes or remittances.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Leak.</span> You plant it, so the timing shows how the method behaves and says nothing about how often real leaks occur. Dollars are 80% of the allowed amount on each flipped claim.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Measures.</span> A short list that this simulated data can support. Net collection reads low because no patient balances are collected.</li>
        </ul>
      </section>
    </div>
  );
}
