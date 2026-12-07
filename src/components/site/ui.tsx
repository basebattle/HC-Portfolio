import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Figure, GroupId } from "@/data/projects";

export const primaryButton = "inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-semibold bg-neon-teal text-background hover:shadow-[0_0_32px_rgba(0,245,212,0.45)] transition-shadow";
export const secondaryButton = "inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-medium border border-white/25 text-foreground hover:border-white/60 hover:bg-white/5 transition-colors";
export const card = "rounded-3xl border border-white/10 bg-white/[0.03] p-6";
export const shell = "max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8";

// One colour per decision group, used wherever a case appears
export const ACCENT: Record<GroupId, string> = { revenue: "#FF007A", access: "#00F5D4", safety: "#00B7FF" };

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-3 text-[11px] font-bold tracking-[0.2em] sm:tracking-[0.35em] uppercase text-neon-teal">
      <span className="h-px w-10 bg-neon-teal/60" />
      {children}
    </span>
  );
}

export function Section({ eyebrow, title, id, children }: { eyebrow?: string; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`${shell} py-16 sm:py-24 scroll-mt-20`}>
      <div className="reveal flex flex-col gap-4 mb-10 sm:mb-14">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif leading-[1.08] text-foreground text-balance max-w-4xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className={`${shell} pt-36 sm:pt-44 pb-6 flex flex-col gap-6`}>
      <div className="rise"><Eyebrow>{eyebrow}</Eyebrow></div>
      <h1 className="rise text-5xl sm:text-7xl font-serif leading-[1.04] text-foreground text-balance max-w-4xl" style={{ animationDelay: "0.08s" }}>{title}</h1>
      {intro && <p className="rise text-lg sm:text-xl text-foreground/70 max-w-2xl" style={{ animationDelay: "0.16s" }}>{intro}</p>}
    </header>
  );
}

// The basis is printed, not hidden in a tooltip, so it works on touch screens.
export function FigureBlock({ figure }: { figure: Figure }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="flex items-center gap-4 flex-wrap">
        <span className="text-6xl font-serif text-neon-teal">{figure.value}</span>
        <span className="chip">{figure.label}</span>
      </div>
      <figcaption className="text-base text-foreground">{figure.caption}</figcaption>
      <p className="text-xs text-foreground/55">
        {figure.basis}{" "}
        {figure.url && (
          <a href={figure.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            Source
          </a>
        )}
      </p>
    </figure>
  );
}

export function ProjectCard({ href, group, question, name, problem, built, figure, live }: {
  href: string; group: GroupId; question: string; name: string; problem: string; built: string; figure?: Figure; live: boolean;
}) {
  return (
    <Link href={href} className="lift reveal flex flex-col gap-4" style={{ "--accent": ACCENT[group] } as React.CSSProperties}>
      <span className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: ACCENT[group] }}>{name}</span>
        <ArrowUpRight size={18} className="shrink-0 text-foreground/50" />
      </span>
      <h3 className="text-2xl font-serif leading-snug text-foreground">{question}</h3>
      <p className="text-sm text-foreground/70">{problem}</p>
      <p className="text-sm text-foreground/70"><span className="text-foreground">Built: </span>{built}</p>
      {figure && (
        <p className="text-sm text-foreground/70 border-t border-white/10 pt-4">
          <span className="text-3xl font-serif" style={{ color: ACCENT[group] }}>{figure.value}</span>{" "}
          {figure.caption}. <span className="text-foreground/50">{figure.label}.</span>
        </p>
      )}
      <span className="mt-auto flex items-center gap-2 text-xs font-mono text-foreground/55">
        <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-neon-teal" : "bg-white/30"}`} />
        {live ? "Live demo" : "Demo offline"}
      </span>
    </Link>
  );
}
