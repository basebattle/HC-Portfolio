"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Same assumptions as the claims denial case in data/projects.ts
const DENIALS = 15000;
const REWORK = 35;
const DEFAULTS = { prevented: 20, claim: 2000, writeOff: 15 };

const STAGES = ["Eligibility", "Prior auth", "Coding", "Adjudication"];
const GATES = [0.17, 0.39, 0.61, 0.83];
// X12 claim adjustment reason codes, and the front-end stage that can catch each
const REASONS = [
  { code: "CARC 27", text: "Coverage had ended", gate: 0 },
  { code: "CARC 197", text: "No prior authorization", gate: 1 },
  { code: "CARC 50", text: "Not deemed medically necessary", gate: 1 },
  { code: "CARC 11", text: "Diagnosis does not match procedure", gate: 2 },
  { code: "CARC 16", text: "Missing or wrong information", gate: 2 },
];

const TEAL = "#00F5D4";
const PINK = "#FF007A";
const CLEAN = "#6F8CA3";

type Dot = {
  x: number; y: number; lane: number; speed: number;
  // roll is compared with the prevention rate, so moving the slider recolours claims at once
  reason: number | null; roll: number; caught: boolean; checked: boolean; fall: number; flash: number;
};

const money = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1000)}K`);

function spawn(x: number): Dot {
  const atRisk = Math.random() < 0.3;
  return {
    x, y: 0, lane: Math.random(), speed: 0.055 + Math.random() * 0.035,
    reason: atRisk ? Math.floor(Math.random() * REASONS.length) : null,
    roll: Math.random(), caught: false, checked: false, fall: 0, flash: 0,
  };
}

export default function ClaimsFlow() {
  const [prevented, setPrevented] = useState(DEFAULTS.prevented);
  const [claim, setClaim] = useState(DEFAULTS.claim);
  const [writeOff, setWriteOff] = useState(DEFAULTS.writeOff);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rate = useRef(prevented / 100);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { rate.current = prevented / 100; redraw.current(); }, [prevented]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mono = getComputedStyle(canvas).fontFamily;
    let w = 0, h = 0, frame = 0, last = 0, visible = true;
    let pointer: { x: number; y: number } | null = null;
    const dots = Array.from({ length: 150 }, () => spawn(Math.random()));

    const step = (dt: number) => {
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const slow = pointer ? 0.25 : 1;
        d.x += d.speed * dt * slow;
        d.flash = Math.max(0, d.flash - dt);
        if (d.reason !== null && !d.checked && d.x >= GATES[REASONS[d.reason].gate]) {
          d.checked = true;
          if (d.roll < rate.current) d.flash = 0.7;
        }
        d.caught = d.checked && d.roll < rate.current;
        if (d.reason !== null && !d.caught && d.x > GATES[3]) d.fall = Math.min(1, d.fall + dt * 1.4 * slow);
        if (d.x > 1.03) dots[i] = spawn(-0.03);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const top = 34, laneH = h - 92, queueY = h - 22;
      ctx.font = `${w < 520 ? 9 : 11}px ${mono}`;
      ctx.textAlign = "center";
      GATES.forEach((g, i) => {
        const x = g * w;
        const grad = ctx.createLinearGradient(0, top, 0, top + laneH);
        grad.addColorStop(0, "rgba(232,237,240,0)");
        grad.addColorStop(0.5, i === 3 ? "rgba(255,0,122,0.45)" : "rgba(0,183,255,0.4)");
        grad.addColorStop(1, "rgba(232,237,240,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x - 0.5, top, 1, laneH);
        ctx.fillStyle = "rgba(232,237,240,0.7)";
        ctx.fillText(STAGES[i].toUpperCase(), x, 18);
      });
      ctx.fillStyle = "rgba(255,0,122,0.08)";
      ctx.fillRect(GATES[3] * w, queueY - 18, w - GATES[3] * w, 30);
      ctx.fillStyle = "rgba(255,0,122,0.9)";
      ctx.textAlign = "right";
      ctx.fillText("DENIAL QUEUE", GATES[3] * w - 10, queueY + 2);

      let probe: Dot | null = null;
      let best = 26;
      for (const d of dots) {
        d.caught = d.checked && d.roll < rate.current;
        if (d.caught) d.fall = 0;
        const wave = Math.sin(d.x * 7 + d.lane * 12) * 6;
        const x = d.x * w;
        const laneY = top + 10 + d.lane * (laneH - 20) + wave;
        const y = laneY + (queueY - 4 - laneY) * d.fall * d.fall;
        d.y = y;
        const color = d.reason === null ? CLEAN : d.caught ? TEAL : PINK;
        ctx.strokeStyle = color;
        ctx.globalAlpha = d.reason === null ? 0.2 : 0.4;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = d.reason === null ? 0.65 : 1;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, d.reason === null ? 2 : 3, 0, Math.PI * 2); ctx.fill();
        if (d.flash > 0) {
          ctx.globalAlpha = d.flash;
          ctx.beginPath(); ctx.arc(x, y, 4 + (0.7 - d.flash) * 22, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (pointer && d.reason !== null) {
          const dist = Math.hypot(x - pointer.x, y - pointer.y);
          if (dist < best) { best = dist; probe = d; }
        }
      }

      if (probe && probe.reason !== null) {
        const r = REASONS[probe.reason];
        const line = probe.caught ? `Caught at ${STAGES[r.gate].toLowerCase()}` : probe.checked ? "Missed. Heads to denial" : `Catchable at ${STAGES[r.gate].toLowerCase()}`;
        const px = probe.x * w;
        ctx.font = `12px ${mono}`;
        const bw = Math.max(ctx.measureText(`${r.code}  ${r.text}`).width, ctx.measureText(line).width) + 24;
        const bx = Math.min(Math.max(8, px - bw / 2), w - bw - 8);
        const by = probe.y > 100 ? probe.y - 60 : probe.y + 14;
        ctx.fillStyle = "rgba(8,15,22,0.96)";
        ctx.strokeStyle = probe.caught ? TEAL : PINK;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, 46, 8); ctx.fill(); ctx.stroke();
        ctx.textAlign = "left";
        ctx.fillStyle = "#E8EDF0";
        ctx.fillText(`${r.code}  ${r.text}`, bx + 12, by + 19);
        ctx.fillStyle = probe.caught ? TEAL : PINK;
        ctx.fillText(line, bx + 12, by + 36);
        ctx.beginPath(); ctx.arc(px, probe.y, 7, 0, Math.PI * 2); ctx.stroke();
      }
    };

    redraw.current = () => { if (still && w) draw(); };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      step(dt);
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
      if (still) draw();
    };
    const leave = () => { pointer = null; if (still) draw(); };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !still) { last = 0; frame = requestAnimationFrame(loop); }
    });
    // Warm up so the first frame already shows caught and denied claims
    for (let i = 0; i < 200; i++) step(0.05);
    resize();
    io.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  const value = DENIALS * (prevented / 100) * (REWORK + claim * (writeOff / 100));
  const sliders = [
    { label: "Denials prevented", value: prevented, set: setPrevented, min: 0, max: 50, step: 1, show: `${prevented}%` },
    { label: "Average claim", value: claim, set: setClaim, min: 500, max: 5000, step: 100, show: `$${claim.toLocaleString("en-US")}` },
    { label: "Written off if denied", value: writeOff, set: setWriteOff, min: 5, max: 40, step: 1, show: `${writeOff}%` },
  ];

  return (
    <div className="glass panel overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 sm:px-8 pt-6">
        <p className="text-sm text-foreground/70">
          Claims moving to adjudication. <span className="text-neon-pink">Pink</span> will be denied.{" "}
          <span className="text-neon-teal">Teal</span> was caught first.
        </p>
        <p className="text-xs font-mono text-foreground/55">Hover or tap a pink claim · Illustrative flow, dots are not data</p>
      </div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Illustrative animation of claims passing eligibility, prior authorization and coding checks before adjudication. Some are caught early and others are denied."
        className="block w-full h-[300px] sm:h-[360px] font-mono cursor-crosshair touch-pan-y"
      />
      <div className="grid lg:grid-cols-[1.5fr_1fr] border-t border-white/10">
        <div className="p-5 sm:p-8 flex flex-col gap-5">
          {sliders.map((s) => (
            <label key={s.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
              <span className="text-foreground/70">{s.label}</span>
              <span className="font-mono text-foreground">{s.show}</span>
              <input
                type="range" min={s.min} max={s.max} step={s.step} value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="range col-span-2"
              />
            </label>
          ))}
        </div>
        <div className="p-5 sm:p-8 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col gap-3 justify-center">
          <div className="flex items-center gap-3 flex-wrap">
            <output className="text-6xl sm:text-7xl font-serif text-neon-teal tabular-nums">{money(value)}</output>
            <span className="chip">Modelled</span>
          </div>
          <p className="text-foreground">a year from preventing denials</p>
          <p className="text-xs text-foreground/55">
            Assumes 15,000 denials a year and $35 rework cost each, plus the three settings you control. Not a forecast for any organisation.
          </p>
          <Link href="/projects/claims-denial" className="text-sm underline decoration-neon-teal/60 underline-offset-4 hover:text-neon-teal w-fit">
            Read the denials case
          </Link>
        </div>
      </div>
    </div>
  );
}
