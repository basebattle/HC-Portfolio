"use client";

import { useMemo, useState } from "react";
import { DX, PROVIDERS, benchmarkFor, breakEven, buildEpisodes, money, panelRisk, settle, type Design, type Terms } from "@/lib/demos/vbc/engine";

const PINK = "#FF007A";
const TEAL = "#00F5D4";
const BLUE = "#00B7FF";

const label = "text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/55";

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

const DESIGNS: { id: Design; name: string; text: string }[] = [
  { id: "ffs", name: "Fee for service", text: "No risk. The baseline to beat." },
  { id: "upside", name: "Upside only", text: "Share savings. Never repay." },
  { id: "twosided", name: "Two-sided risk", text: "Share savings and repay losses." },
];

export default function VbcDemo() {
  const episodes = useMemo(() => buildEpisodes(), []);
  const start = useMemo(() => {
    const t: Terms = { design: "twosided", benchmark: 20000, riskAdjust: true, savingsShare: 0.5, lossShare: 0.5, band: 0.02 };
    return { ...t, benchmark: Math.round(breakEven(episodes, t) / 500) * 500 };
  }, [episodes]);
  const [t, setT] = useState<Terms>(start);
  const [size, setSize] = useState(100);
  const set = <K extends keyof Terms>(k: K, v: Terms[K]) => setT((x) => ({ ...x, [k]: v }));

  const meanTcoc = episodes.reduce((s, e) => s + e.tcoc, 0) / episodes.length;
  const be = useMemo(() => breakEven(episodes, t), [episodes, t.riskAdjust, t.design]); // eslint-disable-line react-hooks/exhaustive-deps
  const whole = settle(episodes, t);
  const under = episodes.filter((e) => e.tcoc < benchmarkFor(e, t)).length / episodes.length;
  const risk = useMemo(() => panelRisk(episodes, t, size), [episodes, t, size]);

  const byProvider = PROVIDERS.map((name, i) => {
    const eps = episodes.filter((e) => e.provider === i);
    return { name, n: eps.length, net: settle(eps, t), mean: eps.reduce((s, e) => s + e.tcoc, 0) / Math.max(1, eps.length) };
  });

  // Histogram of panel settlements
  const bins = 29; // odd, so the middle bin holds the zero settlements
  const lo = Math.min(risk.p5 * 1.5, -1), hi = Math.max(risk.p95 * 1.5, 1);
  const edge = Math.max(Math.abs(lo), Math.abs(hi));
  const hist = Array.from({ length: bins }, () => 0);
  risk.pays.forEach((p) => { hist[Math.min(bins - 1, Math.max(0, Math.floor(((p + edge) / (2 * edge)) * bins)))]++; });
  const maxBin = Math.max(...hist, 1);
  const flat = t.design === "ffs";

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Terms and result */}
      <section id="contract" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-8 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Write the contract and see who pays</h2>
            <Basis>Modelled</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            {episodes.length.toLocaleString("en-US")} simulated oncology episodes, each priced against a benchmark. Pick a contract design and set its terms. The benchmark starts at the point where the whole population breaks even, so what you see first is spread and not a windfall.
          </p>
        </header>

        <div className="grid sm:grid-cols-3 gap-3" role="group" aria-label="Contract design">
          {DESIGNS.map((d) => (
            <button key={d.id} type="button" aria-pressed={t.design === d.id} onClick={() => set("design", d.id)}
              className={`text-left rounded-2xl border p-4 flex flex-col gap-1 transition-colors ${t.design === d.id ? "border-neon-teal/60 bg-neon-teal/10" : "border-white/10 bg-white/5 hover:border-white/25"}`}>
              <span className="text-foreground font-medium">{d.name}</span>
              <span className="text-sm text-foreground/60">{d.text}</span>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="flex flex-col gap-5">
            <Slider id="bm" text="Benchmark per episode" min={8000} max={30000} step={500} v={t.benchmark} fmt={(n) => `$${n.toLocaleString("en-US")}`} onChange={(n) => set("benchmark", n)} disabled={flat} />
            <Slider id="ss" text="Share of savings kept" min={10} max={80} step={5} v={Math.round(t.savingsShare * 100)} fmt={(n) => `${n}%`} onChange={(n) => set("savingsShare", n / 100)} disabled={flat} />
            <Slider id="ls" text="Share of losses repaid" min={10} max={80} step={5} v={Math.round(t.lossShare * 100)} fmt={(n) => `${n}%`} onChange={(n) => set("lossShare", n / 100)} disabled={t.design !== "twosided"} />
            <Slider id="bd" text="Minimum band either side" min={0} max={10} step={1} v={Math.round(t.band * 100)} fmt={(n) => `${n}%`} onChange={(n) => set("band", n / 100)} disabled={flat} />
            <button type="button" role="switch" aria-checked={t.riskAdjust} onClick={() => set("riskAdjust", !t.riskAdjust)} disabled={flat}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm text-left transition-colors disabled:opacity-35 ${t.riskAdjust ? "border-neon-teal/50 bg-neon-teal/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/70"}`}>
              Adjust the benchmark for diagnosis risk
              <span className={`h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${t.riskAdjust ? "bg-neon-teal" : "bg-white/20"}`}>
                <span className={`block h-4 w-4 rounded-full bg-background transition-transform ${t.riskAdjust ? "translate-x-4" : ""}`} />
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-5" aria-live="polite">
            <div className="flex flex-col gap-1">
              <span className={label}>Whole population settlement</span>
              <span className="text-6xl font-serif" style={{ color: whole < 0 ? PINK : TEAL }}>{flat ? "$0" : money(whole)}</span>
              <span className="text-sm text-foreground/60">{flat ? "Fee for service pays the same whatever the episode costs." : whole < 0 ? "A repayment to the payer." : whole > 0 ? "Paid to the provider group." : "Inside the minimum band, so nothing moves."}</span>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Break-even benchmark</dt><dd className="text-2xl font-serif text-foreground mt-1">${Math.round(be / 100) * 100 >= 1000 ? (Math.round(be / 100) * 100).toLocaleString("en-US") : Math.round(be)}</dd></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Episodes under benchmark</dt><dd className="text-2xl font-serif text-foreground mt-1">{Math.round(under * 100)}%</dd></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Mean episode cost</dt><dd className="text-2xl font-serif text-foreground mt-1">${Math.round(meanTcoc).toLocaleString("en-US")}</dd></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><dt className={label}>Episodes</dt><dd className="text-2xl font-serif text-foreground mt-1">{episodes.length.toLocaleString("en-US")}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* 2. Panel risk */}
      <section id="risk" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">The same contract on a smaller group</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            A contract that breaks even across a thousand episodes still hands a small group a coin flip. This draws 2,000 random groups of the size you choose and settles each one under your terms. Shrink the group and watch the tails widen.
          </p>
        </header>
        <Slider id="size" text="Episodes in the group" min={25} max={500} step={25} v={size} fmt={(n) => `${n}`} onChange={setSize} />
        <div className="grid sm:grid-cols-4 gap-3">
          {[
            { k: "Chance of repaying", v: flat ? "0%" : `${Math.round(risk.repay * 100)}%`, c: PINK },
            { k: "Chance of a bonus", v: flat ? "0%" : `${Math.round(risk.bonus * 100)}%`, c: TEAL },
            { k: "Worst 5% of groups", v: money(risk.p5), c: PINK },
            { k: "Best 5% of groups", v: money(risk.p95), c: BLUE },
          ].map((x) => (
            <div key={x.k} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1">
              <span className={label}>{x.k}</span>
              <span className="text-3xl font-serif" style={{ color: x.c }}>{x.v}</span>
            </div>
          ))}
        </div>
        <figure className="flex flex-col gap-2">
          <svg viewBox="0 0 560 150" role="img" aria-label="Distribution of settlements across 2,000 simulated groups" className="chart w-full">
            {hist.map((n, i) => {
              const mid = -edge + ((i + 0.5) / bins) * 2 * edge;
              const h = (n / maxBin) * 120;
              return <rect key={i} x={i * (560 / bins) + 2} y={130 - h} width={560 / bins - 4} height={h} rx={3} fill={i === (bins - 1) / 2 ? BLUE : mid < 0 ? PINK : TEAL} opacity={0.85} />;
            })}
            <line x1="280" x2="280" y1="6" y2="134" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            <text x="280" y="148" textAnchor="middle" fontSize="10" fill="rgba(232,237,240,0.6)">$0</text>
            <text x="4" y="148" fontSize="10" fill="rgba(232,237,240,0.6)">{money(-edge)}</text>
            <text x="556" y="148" textAnchor="end" fontSize="10" fill="rgba(232,237,240,0.6)">{money(edge)}</text>
          </svg>
          <figcaption className="text-xs text-foreground/50">Pink bars are repayments, teal bars are bonuses and the blue bar is no payment. Under upside-only, every losing group lands in the blue bar.</figcaption>
        </figure>
      </section>

      {/* 3. Providers */}
      <section id="providers" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-6 scroll-mt-28">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-serif text-foreground">Who carries the downside</h2>
            <Basis>Simulated</Basis>
          </div>
          <p className="text-foreground/70 max-w-3xl">
            Each episode is attributed to the provider with the most claims in it, then every provider is settled on its own episodes. Panel size differs, so the spread is wide even though the cost of care is drawn the same way for everyone.
          </p>
        </header>
        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-xs sm:text-sm sm:min-w-[480px]">
            <thead>
              <tr className="text-left text-foreground/50">
                <th className="px-2 py-2 font-medium">Provider</th>
                <th className="px-2 py-2 font-medium text-right">Episodes</th>
                <th className="px-2 py-2 font-medium text-right">Mean cost</th>
                <th className="px-2 py-2 font-medium text-right">Settlement</th>
              </tr>
            </thead>
            <tbody>
              {byProvider.map((p) => (
                <tr key={p.name} className="border-t border-white/10">
                  <td className="px-2 py-2.5 text-foreground/80">{p.name}</td>
                  <td className="px-2 py-2.5 text-right font-mono">{p.n}</td>
                  <td className="px-2 py-2.5 text-right font-mono text-foreground/70">${Math.round(p.mean).toLocaleString("en-US")}</td>
                  <td className="px-2 py-2.5 text-right font-mono" style={{ color: p.net < 0 ? PINK : p.net > 0 ? TEAL : undefined }}>{money(p.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-foreground/75">
          <summary className="cursor-pointer text-foreground">Risk weights used when the adjustment is on</summary>
          <ul className="mt-3 grid sm:grid-cols-2 gap-1.5">
            {DX.map((d) => <li key={d.code} className="flex justify-between gap-3"><span>{d.label} <span className="font-mono text-foreground/50">{d.code}</span></span><span className="font-mono">{d.weight.toFixed(2)}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-foreground/55">Hand-set by the author. Illustrative, and not the CMS-HCC model. In this synthetic data episode cost does not depend on diagnosis, so the weights move money without tracking cost. Real weights are fit to cost.</p>
        </details>
      </section>

      {/* 4. Limits */}
      <section id="limits" className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-4 scroll-mt-28">
        <h2 className="text-3xl font-serif text-foreground">What this demo is and is not</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/75">
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Claims.</span> Simulated from a fixed seed, with cost ranges set by the author per service type. No real claim, payer or provider is involved.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Episodes.</span> One per patient, a 90 day window from the first claim. Claims after the window are dropped, which removes about four in ten claims in this data.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">Contract terms.</span> A teaching version of savings share, loss share and a minimum band. It leaves out quality scores, caps, stop-loss and trend factors that real contracts carry.</li>
          <li className="rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-foreground">A real decision.</span> It needs the contract text and at least two years of your own claims. Treat the shape of the risk here as the lesson and the dollar figures as placeholders.</li>
        </ul>
      </section>
    </div>
  );
}
