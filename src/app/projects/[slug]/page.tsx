import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GROUPS, getProject, projects } from "@/data/projects";
import { VISUALS } from "@/components/site/visuals";
import { ACCENT, Eyebrow, FigureBlock, card, primaryButton, secondaryButton, shell } from "@/components/site/ui";

// Unknown slugs return 404
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Not Found" };
  return { title: `${project.name} | Piyush Sharma`, description: project.question };
}

const SECTIONS = ["The problem", "The decision", "What the work shows", "Grounded in", "How it was built", "Try it", "Limits", "Next"];
const anchor = (title: string) => title.toLowerCase().replaceAll(" ", "-");

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section id={anchor(title)} className="glass reveal scroll-mt-28 rounded-3xl p-6 sm:p-8 flex flex-col gap-4">
      <h2 className="text-3xl font-serif text-foreground">{title}</h2>
      {children}
    </section>
  );
}

const body = "text-lg text-foreground/70 leading-relaxed";
const link = "underline text-foreground";

export default async function CasePage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const group = GROUPS.find((g) => g.id === p.group)!;
  const related = getProject(p.related)!;
  const Visual = VISUALS[p.slug];
  const accent = ACCENT[p.group];

  return (
    <main className="min-h-screen" style={{ "--accent": accent } as React.CSSProperties}>
      <header className={`${shell} pt-36 sm:pt-44 pb-14 grid gap-10 items-center ${Visual ? "lg:grid-cols-[1.5fr_1fr]" : ""}`}>
        <div className="rise flex flex-col gap-6">
          <Link href={`/projects#${group.id}`}><Eyebrow>{group.title}</Eyebrow></Link>
          <h1 className="text-4xl sm:text-6xl font-serif leading-[1.06] text-foreground text-balance max-w-4xl">{p.question}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>{p.name}</p>
          <p className="text-sm font-mono text-foreground/55">Prototype on synthetic or test data</p>
        </div>
        {Visual && <div className="glass panel visual-bed rise p-7" style={{ animationDelay: "0.12s" }}><Visual /></div>}
      </header>

      <div className={`${shell} pb-24 grid lg:grid-cols-[14rem_1fr] gap-12`}>
        <nav aria-label="On this page" className="hidden lg:block">
          <ol className="glass !sticky top-28 rounded-3xl p-3 flex flex-col">
            {SECTIONS.map((title) => (
              <li key={title}>
                <a href={`#${anchor(title)}`} className="block px-3 py-1.5 rounded-full text-sm text-foreground/65 hover:bg-white/10 hover:text-foreground">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-3xl flex flex-col gap-6 min-w-0">
        <Block title="The problem">
          <p className={body}>{p.problem}</p>
          {p.market && <div className={card}><FigureBlock figure={p.market} /></div>}
        </Block>

        <Block title="The decision">
          <p className={body}>{p.decision}</p>
        </Block>

        <Block title="What the work shows">
          <p className={body}>{p.shows}</p>
          {p.figure && <div className={card}><FigureBlock figure={p.figure} /></div>}
        </Block>

        <Block title="Grounded in">
          <p className={body}>
            {p.grounding.text}{" "}
            {p.grounding.url && <a href={p.grounding.url} target="_blank" rel="noopener noreferrer" className={link}>Source</a>}
          </p>
        </Block>

        <Block title="How it was built">
          <p className={body}>{p.built} {p.approach}</p>
          <details className="text-sm text-foreground/60">
            <summary className="cursor-pointer">Stack</summary>
            <p className="mt-2">{p.stack.join(", ")}</p>
          </details>
        </Block>

        <Block title="Try it">
          <div className="flex flex-wrap gap-3">
            {p.live && <Link href={p.live} target={p.live.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" className={primaryButton}>Live demo</Link>}
            {p.simulation && <a href={p.simulation} target="_blank" rel="noopener noreferrer" className={secondaryButton}>Simulator</a>}
            <a href={p.github} target="_blank" rel="noopener noreferrer" className={secondaryButton}>Source code</a>
          </div>
          {!p.live && <p className="text-sm text-foreground/50">The live demo is offline.</p>}
        </Block>

        <Block title="Limits">
          <ul className={`${body} list-disc pl-5 flex flex-col gap-2`}>
            {p.limits.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </Block>

        <Block title="Next">
          <p className={body}>
            Related case: <Link href={`/projects/${related.slug}`} className={link}>{related.question}</Link>
          </p>
          <p className={body}>
            The thinking behind it: <Link href="/playbook" className={link}>The Cognitive Health Stack</Link>
          </p>
        </Block>
        </article>
      </div>
    </main>
  );
}
