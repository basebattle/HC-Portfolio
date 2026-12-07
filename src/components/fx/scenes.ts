// Particle scenes, one per page or case. Motion is decorative and carries no data.
export type Ctx = CanvasRenderingContext2D;
export type Pointer = { x: number; y: number } | null;
export type Frame = (t: number, dt: number, pointer: Pointer) => void;
type Scene = (ctx: Ctx, w: number, h: number) => Frame;

const TEAL = "0,245,212";
const PINK = "255,0,122";
const BLUE = "0,183,255";
const SLATE = "150,180,205";
const TAU = Math.PI * 2;

const rgba = (c: string, a: number) => `rgba(${c},${a})`;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
// Fewer particles on small screens
const count = (n: number, w: number) => Math.round(n * Math.max(0.4, Math.min(1, w / 1300)));
const list = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

function dot(ctx: Ctx, x: number, y: number, r: number, c: string, a: number) {
  ctx.fillStyle = rgba(c, a * 0.18);
  ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, c: string, a: number) {
  ctx.strokeStyle = rgba(c, a);
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// Home: a drifting network that gathers around the pointer
const network: Scene = (ctx, w, h) => {
  const ps = list(count(95, w), () => ({ x: rand(0, w), y: rand(0, h), vx: rand(-12, 12), vy: rand(-12, 12), c: Math.random() < 0.7 ? TEAL : BLUE }));
  return (_, dt, p) => {
    for (const a of ps) {
      a.x = (a.x + a.vx * dt + w) % w;
      a.y = (a.y + a.vy * dt + h) % h;
      if (p && Math.hypot(p.x - a.x, p.y - a.y) < 180) { a.x += (p.x - a.x) * dt * 0.4; a.y += (p.y - a.y) * dt * 0.4; }
    }
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const d = Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y);
        if (d < 130) line(ctx, ps[i].x, ps[i].y, ps[j].x, ps[j].y, ps[i].c, 0.22 * (1 - d / 130));
      }
      dot(ctx, ps[i].x, ps[i].y, 1.6, ps[i].c, 0.7);
    }
  };
};

// Claims denial: claims stream across, some turn pink at the last gate and drop
const denials: Scene = (ctx, w, h) => {
  const make = (x: number) => ({ x, y: rand(h * 0.08, h * 0.72), v: rand(60, 150), bad: Math.random() < 0.28, fall: 0 });
  const ps = list(count(120, w), () => make(rand(0, w)));
  const gate = w * 0.7;
  return (_, dt) => {
    line(ctx, gate, 0, gate, h, PINK, 0.22);
    ps.forEach((a, i) => {
      a.x += a.v * dt;
      const denied = a.bad && a.x > gate;
      if (denied) { a.fall += 260 * dt; a.y += a.fall * dt; }
      if (a.x > w + 20 || a.y > h + 20) ps[i] = make(-20);
      const c = denied ? PINK : a.bad ? PINK : SLATE;
      line(ctx, a.x - a.v * 0.2, a.y, a.x, a.y, c, 0.25);
      dot(ctx, a.x, a.y, a.bad ? 2.6 : 1.7, c, a.bad ? 0.85 : 0.55);
    });
  };
};

// Revenue cycle: money moves along pipes and drips out at weak joints
const leaks: Scene = (ctx, w, h) => {
  const pipes = [0.22, 0.45, 0.68].map((f) => h * f);
  const joints = [0.35, 0.62, 0.84].map((f) => w * f);
  const ps = list(count(110, w), (i) => ({ x: rand(0, w), pipe: i % 3, v: rand(45, 90), drop: 0, vy: 0 }));
  return (t, dt) => {
    pipes.forEach((y) => line(ctx, 0, y, w, y, BLUE, 0.18));
    joints.forEach((x, i) => {
      const r = 8 + ((t * 18 + i * 9) % 26);
      ctx.strokeStyle = rgba(PINK, 0.4 * (1 - (r - 8) / 26));
      ctx.beginPath(); ctx.arc(x, pipes[i], r, 0, TAU); ctx.stroke();
    });
    for (const a of ps) {
      if (a.drop) { a.vy += 220 * dt; a.drop += a.vy * dt; }
      else {
        const before = a.x;
        a.x += a.v * dt;
        const j = joints[a.pipe];
        if (before < j && a.x >= j && Math.random() < 0.3) a.drop = 0.1;
      }
      const y = pipes[a.pipe] + a.drop;
      if (a.x > w || y > h) { a.x = 0; a.drop = 0; a.vy = 0; }
      dot(ctx, a.x, y, 2, a.drop ? PINK : TEAL, a.drop ? 0.8 : 0.6);
    }
  };
};

// Value-based care: episode costs swing either side of a benchmark
const benchmark: Scene = (ctx, w, h) => {
  const ps = list(count(130, w), () => ({ x: rand(0, w), amp: rand(10, h * 0.3), ph: rand(0, TAU), v: rand(18, 45) }));
  return (t, dt) => {
    const mid = h * 0.46;
    ctx.setLineDash([8, 10]);
    line(ctx, 0, mid, w, mid, SLATE, 0.45);
    ctx.setLineDash([]);
    for (const a of ps) {
      a.x = (a.x + a.v * dt) % w;
      const off = Math.sin(t * 0.7 + a.ph + a.x * 0.006) * a.amp;
      const c = off < 0 ? PINK : TEAL;
      line(ctx, a.x, mid, a.x, mid + off, c, 0.09);
      dot(ctx, a.x, mid + off, 2, c, 0.65);
    }
  };
};

// Prior auth: requests step through seven checkpoints, pausing at each
const checkpoints: Scene = (ctx, w, h) => {
  const xs = list(7, (i) => w * (0.07 + i * 0.143));
  const make = () => ({ i: 0, p: 0, wait: rand(0, 1.6), y: rand(h * 0.1, h * 0.9), v: rand(0.8, 1.6) });
  const ps = list(count(46, w), () => ({ ...make(), i: Math.floor(rand(0, 6)) }));
  return (_, dt) => {
    xs.forEach((x) => line(ctx, x, 0, x, h, TEAL, 0.13));
    ps.forEach((a, k) => {
      if (a.wait > 0) a.wait -= dt;
      else {
        a.p += dt * a.v;
        if (a.p >= 1) { a.p = 0; a.i++; a.wait = rand(0.2, 1.2); }
      }
      if (a.i >= 6) { ps[k] = make(); return; }
      const e = a.p * a.p * (3 - 2 * a.p);
      const x = xs[a.i] + (xs[a.i + 1] - xs[a.i]) * e;
      if (a.wait > 0) {
        ctx.strokeStyle = rgba(TEAL, 0.5);
        ctx.beginPath(); ctx.arc(x, a.y, 7, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, a.wait)); ctx.stroke();
      } else line(ctx, x - 26, a.y, x, a.y, TEAL, 0.35);
      dot(ctx, x, a.y, 2.4, a.i === 5 ? BLUE : TEAL, 0.8);
    });
  };
};

// Hospital at home: vital sign traces with a travelling pulse
const vitals: Scene = (ctx, w, h) => {
  const rows = [0.16, 0.36, 0.58, 0.8].map((f, i) => ({ y: h * f, speed: 120 + i * 22, off: i * 260, c: i === 2 ? PINK : TEAL }));
  const beat = (x: number) => {
    const m = ((x % 240) + 240) % 240;
    if (m < 100 || m > 150) return Math.sin(x * 0.05) * 2;
    return m < 112 ? -(m - 100) : m < 124 ? -12 + (m - 112) * 5 : m < 138 ? 48 - (m - 124) * 5 : -22 + (m - 138) * 1.8;
  };
  return (t) => {
    for (const r of rows) {
      const head = (t * r.speed + r.off) % (w + 360);
      for (let x = Math.max(0, head - 360); x < Math.min(w, head); x += 4) {
        const a = 0.75 * (1 - (head - x) / 360);
        line(ctx, x, r.y - beat(x), x + 4, r.y - beat(x + 4), r.c, a);
      }
      if (head < w) dot(ctx, head, r.y - beat(head), 2.6, r.c, 0.9);
      line(ctx, 0, r.y, w, r.y, r.c, 0.06);
    }
  };
};

// Governance: particles orbit a seven-axis radar with a slow sweep
const radar: Scene = (ctx, w, h) => {
  const cx = w * (w > 900 ? 0.74 : 0.5), cy = h * 0.46, R = Math.min(w, h) * 0.42;
  const ps = list(count(110, w), () => ({ a: rand(0, TAU), ring: Math.ceil(rand(0, 5)), v: rand(0.03, 0.12) }));
  const at = (a: number, r: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  return (t, dt) => {
    for (let l = 1; l <= 5; l++) {
      ctx.strokeStyle = rgba(BLUE, 0.16);
      ctx.beginPath();
      for (let i = 0; i <= 7; i++) {
        const [x, y] = at((TAU * i) / 7 - Math.PI / 2, (R * l) / 5);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    const sweep = (t * 0.6) % TAU;
    for (let k = 0; k < 18; k++) {
      const [x, y] = at(sweep - k * 0.025, R);
      line(ctx, cx, cy, x, y, BLUE, 0.16 * (1 - k / 18));
    }
    for (const a of ps) {
      a.a = (a.a + a.v * dt) % TAU;
      const lit = ((sweep - a.a + TAU) % TAU) < 0.9;
      const [x, y] = at(a.a, (R * a.ring) / 5);
      dot(ctx, x, y, lit ? 2.8 : 1.5, lit ? TEAL : BLUE, lit ? 0.95 : 0.45);
    }
  };
};

// Decision support: a hook fires and cards float up, each tied to its reason
const cards: Scene = (ctx, w, h) => {
  const make = (y: number) => ({ x: rand(w * 0.04, w * 0.94), y, v: rand(16, 40), sx: rand(-70, 70), c: Math.random() < 0.25 ? PINK : BLUE });
  const ps = list(count(26, w), () => make(rand(0, h)));
  return (_, dt) => {
    ps.forEach((a, i) => {
      a.y -= a.v * dt;
      if (a.y < -60) ps[i] = make(h + 60);
      ctx.strokeStyle = rgba(a.c, 0.4);
      ctx.fillStyle = rgba(a.c, 0.07);
      ctx.beginPath(); ctx.roundRect(a.x, a.y, 46, 28, 6); ctx.fill(); ctx.stroke();
      line(ctx, a.x + 7, a.y + 10, a.x + 36, a.y + 10, a.c, 0.5);
      line(ctx, a.x + 7, a.y + 18, a.x + 28, a.y + 18, a.c, 0.3);
      line(ctx, a.x + 23, a.y + 28, a.x + 23 + a.sx, a.y + 80, TEAL, 0.22);
      dot(ctx, a.x + 23 + a.sx, a.y + 80, 2, TEAL, 0.7);
    });
  };
};

// Synthetic cohorts: records assemble into three groups, scatter and reform
const cohorts: Scene = (ctx, w, h) => {
  const homes = [[0.2, 0.3], [0.75, 0.25], [0.6, 0.72]].map(([x, y]) => [w * x, h * y]);
  const colors = [TEAL, BLUE, PINK];
  const ps = list(count(210, w), (i) => ({ x: rand(0, w), y: rand(0, h), g: i % 3, a: rand(0, TAU), r: Math.sqrt(Math.random()) * Math.min(w, h) * 0.17 }));
  return (t, dt) => {
    const gathered = (t % 11) < 7.5;
    for (const p of ps) {
      p.a += dt * 0.15;
      const tx = gathered ? homes[p.g][0] + Math.cos(p.a) * p.r : (p.x + Math.cos(p.a * 5) * 90 + w) % w;
      const ty = gathered ? homes[p.g][1] + Math.sin(p.a) * p.r : (p.y + Math.sin(p.a * 4) * 90 + h) % h;
      const k = Math.min(1, dt * (gathered ? 1.1 : 0.5));
      p.x += (tx - p.x) * k;
      p.y += (ty - p.y) * k;
      dot(ctx, p.x, p.y, 1.7, colors[p.g], 0.65);
    }
  };
};

// FHIR-MCP bridge: many agents and records, one governed hub between them
const bridge: Scene = (ctx, w, h) => {
  const hub = [w * 0.52, h * 0.46];
  const left = list(5, (i) => [w * 0.08, h * (0.14 + i * 0.17)]);
  const right = list(5, (i) => [w * 0.92, h * (0.14 + i * 0.17)]);
  const make = () => ({ from: Math.floor(rand(0, 5)), to: Math.floor(rand(0, 5)), p: 0, v: rand(0.18, 0.4), back: Math.random() < 0.5 });
  const ps = list(count(34, w), () => ({ ...make(), p: Math.random() }));
  return (t, dt) => {
    [...left, ...right].forEach(([x, y], i) => { line(ctx, x, y, hub[0], hub[1], BLUE, 0.15); dot(ctx, x, y, 4, i < 5 ? TEAL : BLUE, 0.8); });
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = rgba(TEAL, 0.35 - k * 0.1);
      ctx.beginPath(); ctx.arc(hub[0], hub[1], 16 + k * 14 + Math.sin(t * 2 + k) * 3, 0, TAU); ctx.stroke();
    }
    ps.forEach((a, i) => {
      a.p += a.v * dt;
      if (a.p >= 1) { ps[i] = make(); return; }
      const p = a.back ? 1 - a.p : a.p;
      const [s, e, f] = p < 0.5 ? [left[a.from], hub, p * 2] : [hub, right[a.to], (p - 0.5) * 2];
      dot(ctx, s[0] + (e[0] - s[0]) * f, s[1] + (e[1] - s[1]) * f, 2.4, a.back ? BLUE : TEAL, 0.9);
    });
  };
};

// Gateway: requests pass one authenticated ring, then fan out to three backends
const gateway: Scene = (ctx, w, h) => {
  const gx = w * 0.55, gy = h * 0.46;
  const ends = [0.18, 0.46, 0.74].map((f) => h * f);
  const make = (p: number) => ({ y: rand(h * 0.1, h * 0.85), p, v: rand(0.14, 0.3), end: Math.floor(rand(0, 3)) });
  const ps = list(count(80, w), () => make(Math.random()));
  return (t, dt) => {
    ctx.strokeStyle = rgba(TEAL, 0.45);
    ctx.setLineDash([22, 14]);
    ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.arc(gx, gy, 46, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ends.forEach((y) => { line(ctx, gx, gy, w, y, BLUE, 0.15); });
    ps.forEach((a, i) => {
      a.p += a.v * dt;
      if (a.p >= 1) { ps[i] = make(0); return; }
      const out = a.p > 0.5;
      const f = out ? (a.p - 0.5) * 2 : a.p * 2;
      const x = out ? gx + (w - gx) * f : gx * f;
      const y = out ? gy + (ends[a.end] - gy) * f : a.y + (gy - a.y) * f * f * f;
      dot(ctx, x, y, 2, out ? TEAL : SLATE, out ? 0.85 : 0.55);
    });
  };
};

// Work index: three streams, one per decision group
const streams: Scene = (ctx, w, h) => {
  const colors = [PINK, TEAL, BLUE];
  const ps = list(count(180, w), (i) => ({ x: rand(0, w), band: i % 3, v: rand(30, 80), off: rand(-26, 26) }));
  return (t, dt) => {
    for (const a of ps) {
      a.x = (a.x + a.v * dt) % w;
      const y = h * (0.22 + a.band * 0.28) + Math.sin(a.x * 0.005 + t * 0.5 + a.band * 2) * h * 0.09 + a.off;
      dot(ctx, a.x, y, 1.8, colors[a.band], 0.6);
    }
  };
};

// Insights and the playbook: four layers, with signals rising from the bottom one
const stack: Scene = (ctx, w, h) => {
  const ys = [0.82, 0.62, 0.42, 0.22].map((f) => h * f);
  const flat = list(count(150, w), (i) => ({ x: rand(0, w), l: i % 4, v: rand(-16, 16) }));
  const make = (y: number) => ({ x: rand(0, w), y, v: rand(25, 60) });
  const up = list(count(34, w), () => make(rand(0, h)));
  return (_, dt) => {
    ys.forEach((y) => line(ctx, 0, y, w, y, TEAL, 0.14));
    for (const a of flat) { a.x = (a.x + a.v * dt + w) % w; dot(ctx, a.x, ys[a.l], 1.6, a.l % 2 ? BLUE : TEAL, 0.55); }
    up.forEach((a, i) => {
      a.y -= a.v * dt;
      if (a.y < ys[3]) up[i] = make(ys[0]);
      line(ctx, a.x, a.y, a.x, a.y + 18, TEAL, 0.3);
      dot(ctx, a.x, a.y, 1.8, TEAL, 0.75);
    });
  };
};

// About: two orbits that overlap, bedside and balance sheet
const orbits: Scene = (ctx, w, h) => {
  const R = Math.min(w, h) * 0.3, cy = h * 0.45;
  const ps = list(count(170, w), (i) => ({ a: rand(0, TAU), side: i % 2, r: R + rand(-30, 30), v: rand(0.08, 0.22) }));
  return (_, dt) => {
    for (const p of ps) {
      p.a += p.v * dt * (p.side ? -1 : 1);
      const cx = w * 0.5 + (p.side ? R * 0.65 : -R * 0.65);
      dot(ctx, cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r, 1.7, p.side ? BLUE : TEAL, 0.65);
    }
  };
};

// Contact: particles lean in toward the pointer, or the middle of the screen
const gather: Scene = (ctx, w, h) => {
  const ps = list(count(140, w), () => ({ x: rand(0, w), y: rand(0, h), vx: 0, vy: 0 }));
  return (t, dt, p) => {
    const tx = p?.x ?? w * 0.62, ty = p?.y ?? h * 0.5;
    for (const a of ps) {
      const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy) || 1;
      a.vx = (a.vx + ((dx - dy * 0.9) / d) * 60 * dt) * 0.985;
      a.vy = (a.vy + ((dy + dx * 0.9) / d) * 60 * dt) * 0.985;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      line(ctx, a.x - a.vx * 0.12, a.y - a.vy * 0.12, a.x, a.y, TEAL, 0.35);
      dot(ctx, a.x, a.y, 1.5, t % 2 > 1 ? TEAL : BLUE, 0.65);
    }
  };
};

export const SCENES: Record<string, Scene> = {
  "/": network,
  "/projects": streams,
  "/projects/claims-denial": denials,
  "/demos/claims-denial": denials,
  "/projects/hcls-revenue-cycle": leaks,
  "/demos/hcls-revenue-cycle": leaks,
  "/projects/vbc-analyzer": benchmark,
  "/demos/vbc-analyzer": benchmark,
  "/projects/prior-auth": checkpoints,
  "/projects/hah-monitoring": vitals,
  "/demos/hah-monitoring": vitals,
  "/projects/haira": radar,
  "/projects/cds-hooks": cards,
  "/projects/synthea-cohorts": cohorts,
  "/demos/synthea-cohorts": cohorts,
  "/projects/fhir-mcp-bridge": bridge,
  "/projects/fhir-llm-gateway": gateway,
  "/insights": stack,
  "/playbook": stack,
  "/about": orbits,
  "/contact": gather,
};
