// One drawing per featured case. Each states its basis when it shows anything numeric.
const STEPS = ["Triage", "Provider check", "Clinical validation", "Medical necessity", "Denial risk", "Draft decision", "Appeal"];

function Pipeline() {
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-4">
            <span className="flex flex-col items-center self-stretch">
              <span className="flow-node mt-3" style={{ animationDelay: `${i * 0.45}s` }} />
              {i < STEPS.length - 1 && <span className="w-px flex-1 bg-white/15" />}
            </span>
            <span className="py-1.5 text-sm font-mono text-foreground/80">{s}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-foreground/50">The agent steps in the prototype. A person can review each one.</p>
    </div>
  );
}

// 15,000 denials x 20% prevented, split by what the value comes from
const PARTS = [
  { name: "Write-offs avoided", value: "$900K", width: "100%" },
  { name: "Rework avoided", value: "$105K", width: "11.7%" },
];

function ValueSplit() {
  return (
    <div className="flex flex-col gap-6">
      {PARTS.map((p) => (
        <div key={p.name} className="flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-foreground/70">{p.name}</span>
            <span className="font-mono text-foreground">{p.value}</span>
          </div>
          <div className="h-8 rounded-md bg-white/5">
            <div className="grow-bar h-full rounded-md bg-gradient-to-r from-neon-pink/40 to-neon-pink" style={{ width: p.width }} />
          </div>
        </div>
      ))}
      <p className="text-xs text-foreground/50">
        Modelled: 15,000 denials a year, 20% prevented, $35 rework each, $2,000 average claim, 15% otherwise written off.
      </p>
    </div>
  );
}

function Radar() {
  const point = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / 7 - Math.PI / 2;
    return `${(110 + Math.cos(a) * r).toFixed(1)},${(110 + Math.sin(a) * r).toFixed(1)}`;
  };
  const profile = [82, 54, 66, 38, 74, 46, 60];
  return (
    <div className="flex flex-col items-center gap-3">
      <svg viewBox="0 0 220 220" className="w-full max-w-[260px]" role="img" aria-label="Illustrative maturity radar with seven axes and five levels">
        {[1, 2, 3, 4, 5].map((l) => (
          <polygon key={l} points={profile.map((_, i) => point(i, l * 20)).join(" ")} fill="none" stroke="rgba(232,237,240,0.14)" />
        ))}
        {profile.map((_, i) => <line key={i} x1="110" y1="110" x2={point(i, 100).split(",")[0]} y2={point(i, 100).split(",")[1]} stroke="rgba(232,237,240,0.14)" />)}
        <polygon points={profile.map((r, i) => point(i, r)).join(" ")} fill="rgba(0,183,255,0.22)" stroke="#00B7FF" strokeWidth="1.5" />
        {profile.map((r, i) => <circle key={i} cx={point(i, r).split(",")[0]} cy={point(i, r).split(",")[1]} r="3" fill="#00B7FF" />)}
      </svg>
      <p className="text-xs text-foreground/50">Illustrative profile: seven domains, five levels.</p>
    </div>
  );
}

export const VISUALS: Partial<Record<string, () => React.JSX.Element>> = {
  "prior-auth": Pipeline,
  "claims-denial": ValueSplit,
  haira: Radar,
};
