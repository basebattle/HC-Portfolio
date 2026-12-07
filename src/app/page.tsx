import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { GROUPS, getProject, projects } from "@/data/projects";
import { METHOD } from "@/lib/method";
import { EMAIL, GITHUB_URL, HEADLINE, LINKEDIN_URL } from "@/lib/site";
import { Eyebrow, ProjectCard, Section, card, primaryButton, secondaryButton } from "@/components/site/ui";

export const metadata: Metadata = { title: `Piyush Sharma | ${HEADLINE}` };

const FEATURED = ["prior-auth", "claims-denial", "haira"];
const STANDARDS = ["CMS-0057-F", "X12 835", "HL7 FHIR R4", "CDS Hooks", "HFMA"];
const LAYERS = [
  { name: "Readiness", text: "Governance comes first, because it decides what may be deployed." },
  { name: "Interoperability", text: "Governed access to clinical data, built once and reused." },
  { name: "Efficiency", text: "Administrative work such as prior auth and denials." },
  { name: "Care Delivery", text: "Monitoring and escalation at the bedside and at home." },
];

export default function Home() {
  return (
    <main className="bg-background">
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-32 pb-16 grid lg:grid-cols-[3fr_2fr] gap-10 items-center">
          <div className="flex flex-col gap-6 min-w-0">
            <Eyebrow>Healthcare consultant · BPT, MHA</Eyebrow>
            <h1 className="text-4xl sm:text-5xl font-serif leading-tight text-balance text-foreground">{HEADLINE}</h1>
            <p className="text-lg text-foreground/70 max-w-xl">
              I help provider CFOs, CIOs and revenue cycle leaders decide where AI pays off, then build the working proof to test it.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/projects" className={primaryButton}>See the work</Link>
              <Link href="/playbook" className={secondaryButton}>Read the playbook</Link>
            </div>
          </div>
          <div className="relative hidden lg:block h-[560px]">
            <Image
              src="/speaker-bg.jpg"
              alt="Piyush Sharma speaking at a conference"
              fill
              priority
              sizes="40vw"
              className="object-cover rounded-3xl opacity-80"
              style={{ objectPosition: "30% center" }}
            />
          </div>
        </div>
      </section>

      <div className="border-y border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid gap-6 md:grid-cols-3 text-sm">
          <p className="text-foreground/70"><span className="block text-2xl font-serif text-foreground">MHA and BPT</span>Healthcare administration on clinical training.</p>
          <p className="text-foreground/70">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="block text-2xl font-serif text-foreground underline decoration-white/20">
              {projects.length} prototypes
            </a>
            On synthetic or test data. Sourced: public repositories.
          </p>
          <p className="text-foreground/70"><span className="block text-2xl font-serif text-foreground">US standards</span>{STANDARDS.join(" · ")}</p>
        </div>
      </div>

      <Section eyebrow="Where I help" title="Decisions I help with">
        <div className="grid gap-6 md:grid-cols-3">
          {GROUPS.map((g) => (
            <Link key={g.id} href={`/projects#${g.id}`} className={`${card} hover:border-neon-teal/50 transition-colors`}>
              <h3 className="text-2xl font-serif text-foreground mb-2">{g.title}</h3>
              <p className="text-sm text-foreground/70">{g.blurb}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section eyebrow="Selected work" title="From a leader's question to a testable proof">
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURED.map((slug) => {
            const p = getProject(slug)!;
            return <ProjectCard key={slug} href={`/projects/${slug}`} {...p} live={Boolean(p.live)} />;
          })}
        </div>
      </Section>

      <Section eyebrow="Method" title="How I work">
        <ol className="grid gap-6 md:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m.step} className={card}>
              <span className="text-neon-blue font-mono text-sm">{i + 1}</span>
              <h3 className="text-lg font-serif text-foreground my-2">{m.step}</h3>
              <p className="text-sm text-foreground/70">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Point of view" title="Healthcare AI, minus the hype">
        <p className="text-foreground/70 max-w-2xl mb-8">
          The Cognitive Health Stack is the order I would build in. Each layer depends on the one before it.
        </p>
        <ol className="grid gap-4 md:grid-cols-4 mb-8">
          {LAYERS.map((layer) => (
            <li key={layer.name} className="border-t-2 border-neon-teal/50 pt-4">
              <h3 className="text-lg font-serif text-foreground mb-1">{layer.name}</h3>
              <p className="text-sm text-foreground/60">{layer.text}</p>
            </li>
          ))}
        </ol>
        <Link href="/playbook" className={secondaryButton}>Read the essay</Link>
      </Section>

      <Section eyebrow="Experience" title="Where the perspective comes from">
        <p className="text-foreground/70 max-w-3xl mb-6">
          I trained in physiotherapy, moved into healthcare administration and then into consulting. My work has spanned payer operations,
          provider technology and healthcare research and advisory. None of the work shown here is client work.
        </p>
        <Link href="/about" className="underline text-foreground">More about me</Link>
      </Section>

      <Section title="Facing one of these decisions?">
        <p className="text-foreground/70 max-w-xl mb-6">Send me the decision you are weighing and your timeline.</p>
        <div className="flex flex-wrap gap-4">
          <a href={`mailto:${EMAIL}`} className={primaryButton}>Email me</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={secondaryButton}>LinkedIn</a>
        </div>
      </Section>
    </main>
  );
}
