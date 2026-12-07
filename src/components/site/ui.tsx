import Link from "next/link";
import type { Figure } from "@/data/projects";

export const primaryButton = "inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold bg-neon-blue text-background hover:opacity-90 transition-opacity";
export const secondaryButton = "inline-flex items-center justify-center px-6 py-3 rounded-xl font-medium border border-white/20 text-foreground hover:bg-white/5 transition-colors";
export const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-6";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="block text-xs font-bold tracking-[0.25em] uppercase text-neon-teal">{children}</span>;
}

export function Section({ eyebrow, title, id, children }: { eyebrow?: string; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20">
      <div className="flex flex-col gap-3 mb-8">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="text-3xl sm:text-4xl font-serif text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-32 pb-4 flex flex-col gap-4">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="text-4xl sm:text-5xl font-serif text-foreground max-w-3xl">{title}</h1>
      {intro && <p className="text-lg text-foreground/70 max-w-2xl">{intro}</p>}
    </header>
  );
}

// The basis is printed, not hidden in a tooltip, so it works on touch screens.
export function FigureBlock({ figure }: { figure: Figure }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className="text-4xl font-serif text-neon-teal">{figure.value}</span>
        <span className="text-[10px] font-bold uppercase tracking-widest border border-white/20 rounded-full px-2 py-1 text-foreground/70">
          {figure.label}
        </span>
      </div>
      <figcaption className="text-sm text-foreground">{figure.caption}</figcaption>
      <p className="text-xs text-foreground/50">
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

export function ProjectCard({ href, question, name, problem, built, figure, live }: {
  href: string; question: string; name: string; problem: string; built: string; figure?: Figure; live: boolean;
}) {
  return (
    <Link href={href} className={`${card} flex flex-col gap-4 hover:border-neon-teal/50 transition-colors`}>
      <h3 className="text-xl font-serif text-foreground">{question}</h3>
      <p className="text-xs font-bold uppercase tracking-widest text-foreground/40">{name}</p>
      <p className="text-sm text-foreground/70">{problem}</p>
      <p className="text-sm text-foreground/70"><span className="text-foreground">Built: </span>{built}</p>
      {figure && (
        <p className="text-sm text-foreground/70">
          <span className="text-2xl font-serif text-neon-teal">{figure.value}</span>{" "}
          {figure.caption}. <span className="text-foreground/50">{figure.label}.</span>
        </p>
      )}
      <span className="mt-auto text-xs font-semibold text-foreground/50">{live ? "Live demo" : "Demo offline"}</span>
    </Link>
  );
}
