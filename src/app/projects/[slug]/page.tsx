import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GROUPS, getProject, projects } from "@/data/projects";
import { Eyebrow, FigureBlock, card, primaryButton, secondaryButton } from "@/components/site/ui";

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

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/10 pt-8 flex flex-col gap-4">
      <h2 className="text-2xl font-serif text-foreground">{title}</h2>
      {children}
    </section>
  );
}

const body = "text-foreground/70 leading-relaxed";
const link = "underline text-foreground";

export default async function CasePage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const group = GROUPS.find((g) => g.id === p.group)!;
  const related = getProject(p.related)!;

  return (
    <main className="bg-background min-h-screen">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20 flex flex-col gap-10">
        <header className="flex flex-col gap-4">
          <Link href={`/projects#${group.id}`}><Eyebrow>{group.title}</Eyebrow></Link>
          <h1 className="text-4xl sm:text-5xl font-serif text-foreground">{p.question}</h1>
          <p className="text-sm font-bold uppercase tracking-widest text-foreground/40">{p.name} · Prototype on synthetic or test data</p>
        </header>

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
            {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className={primaryButton}>Live demo</a>}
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
    </main>
  );
}
