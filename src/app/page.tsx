import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { GROUPS, getProject, projects } from "@/data/projects";
import { METHOD } from "@/lib/method";
import { EMAIL, GITHUB_URL, HEADLINE, LINKEDIN_URL } from "@/lib/site";
import ClaimsFlow from "@/components/site/ClaimsFlow";
import { VISUALS } from "@/components/site/visuals";
import { ACCENT, Eyebrow, Section, primaryButton, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = { title: `Piyush Sharma | ${HEADLINE}` };

const FEATURED = ["prior-auth", "claims-denial", "haira"];
const STANDARDS = ["CMS-0057-F", "X12 835", "HL7 FHIR R4", "CDS Hooks", "HFMA"];
const LAYERS = [
  { name: "Readiness", text: "Governance comes first, because it decides what may be deployed." },
  { name: "Interoperability", text: "Governed access to clinical data, built once and reused." },
  { name: "Efficiency", text: "Administrative work such as prior auth and denials." },
  { name: "Care Delivery", text: "Monitoring and escalation at the bedside and at home." },
];
const PATH = ["Physiotherapy", "Healthcare administration", "Consulting"];
const [LEAD, ACCENTED] = HEADLINE.split("agentic AI").length > 1 ? [HEADLINE.split("agentic AI")[0], "agentic AI"] : [HEADLINE, ""];

export default function Home() {
  return (
    <main>
      <section className={`${shell} pt-28 sm:pt-32 grid lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-center`}>
        <div className="flex flex-col gap-7 min-w-0 py-4 lg:py-10">
          <div className="rise"><Eyebrow>Healthcare consultant · BPT, MHA</Eyebrow></div>
          <h1 className="rise text-[3.25rem] leading-[1.02] sm:text-7xl lg:text-[5.25rem] font-serif tracking-tight text-foreground" style={{ animationDelay: "0.08s" }}>
            {LEAD}
            <em className="accent-text">{ACCENTED}</em>
          </h1>
          <p className="rise text-lg sm:text-xl text-foreground/70 max-w-xl" style={{ animationDelay: "0.16s" }}>
            I help provider CFOs, CIOs and revenue cycle leaders decide where AI pays off, then build the working proof to test it.
          </p>
          <div className="rise flex flex-wrap gap-4" style={{ animationDelay: "0.24s" }}>
            <Link href="/projects" className={primaryButton}>See the work <ArrowRight size={18} /></Link>
            <a href="#denials" className={secondaryButton}>Try the denial model <ArrowDown size={18} /></a>
          </div>
        </div>

        <div className="rise relative" style={{ animationDelay: "0.18s" }}>
          <div className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(0,183,255,0.28),transparent)] blur-2xl" aria-hidden />
          <div className="relative aspect-square lg:aspect-[5/6.4] overflow-hidden rounded-[2rem] border border-white/15">
            <Image
              src="/speaker-bg.jpg"
              alt="Piyush Sharma speaking at a conference"
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="hero-photo object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background via-background/60 to-transparent" aria-hidden />
            <p className="absolute left-6 bottom-5 right-6 font-serif text-2xl text-foreground">
              Piyush Sharma
              <span className="block font-sans text-sm text-foreground/70">Bedside training. Balance sheet questions.</span>
            </p>
          </div>
        </div>
      </section>

      <div className={`${shell} mt-12 sm:mt-16`}>
        <dl className="grid sm:grid-cols-3 border-y border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          <div className="py-6 sm:pr-6">
            <dt className="text-3xl font-serif text-foreground">MHA and BPT</dt>
            <dd className="text-sm text-foreground/60">Healthcare administration on clinical training.</dd>
          </div>
          <div className="py-6 sm:px-6">
            <dt className="text-3xl font-serif text-foreground">
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-neon-teal/50 underline-offset-4">
                {projects.length} prototypes
              </a>
            </dt>
            <dd className="text-sm text-foreground/60">On synthetic or test data. Sourced: public repositories.</dd>
          </div>
          <div className="py-6 sm:pl-6">
            <dt className="text-3xl font-serif text-foreground">US standards</dt>
            <dd className="text-xs font-mono text-foreground/60 mt-1">{STANDARDS.join(" · ")}</dd>
          </div>
        </dl>
      </div>

      <Section id="denials" eyebrow="Try the thinking" title="What is a prevented denial worth?">
        <ClaimsFlow />
      </Section>

      <Section eyebrow="Where I help" title="Decisions I help with">
        <div className="border-b border-white/10">
          {GROUPS.map((g, i) => (
            <div key={g.id} className="reveal grid lg:grid-cols-[1fr_1.4fr] gap-6 border-t border-white/10 py-10" style={{ "--accent": ACCENT[g.id] } as React.CSSProperties}>
              <div className="flex gap-5">
                <span className="font-mono text-sm pt-3" style={{ color: ACCENT[g.id] }}>0{i + 1}</span>
                <div>
                  <h3 className="text-3xl sm:text-4xl font-serif text-foreground">
                    <Link href={`/projects#${g.id}`} className="hover:underline underline-offset-8 decoration-1">{g.title}</Link>
                  </h3>
                  <p className="text-sm text-foreground/60 mt-2">{g.blurb}</p>
                </div>
              </div>
              <ul>
                {projects.filter((p) => p.group === g.id).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="question-row">
                      <span>{p.question}</span>
                      <ArrowUpRight size={18} className="shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Selected work" title="From a leader's question to a testable proof">
        <div className="flex flex-col gap-8">
          {FEATURED.map((slug, i) => {
            const p = getProject(slug)!;
            const Visual = VISUALS[slug]!;
            return (
              <article key={slug} className="panel reveal grid lg:grid-cols-[1.25fr_1fr] overflow-hidden" style={{ "--accent": ACCENT[p.group] } as React.CSSProperties}>
                <div className="p-7 sm:p-10 flex flex-col gap-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: ACCENT[p.group] }}>{p.name}</p>
                  <h3 className="text-3xl sm:text-4xl font-serif leading-tight text-foreground">{p.question}</h3>
                  <p className="text-foreground/70">{p.problem}</p>
                  <p className="text-foreground/70"><span className="text-foreground">Built: </span>{p.built}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                    <Link href={`/projects/${slug}`} className={secondaryButton}>Read the case <ArrowRight size={16} /></Link>
                    {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4 text-foreground/80 hover:text-foreground">Open the live demo</a>}
                  </div>
                </div>
                <div className={`visual-bed p-7 sm:p-10 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-white/10 ${i % 2 ? "lg:order-first lg:border-l-0 lg:border-r" : ""}`}>
                  <Visual />
                </div>
              </article>
            );
          })}
        </div>
        <Link href="/projects" className="inline-flex items-center gap-2 mt-10 text-lg text-foreground underline underline-offset-8 decoration-neon-teal/60">
          All {projects.length} cases <ArrowRight size={18} />
        </Link>
      </Section>

      <Section eyebrow="Method" title="How I work">
        <ol className="grid gap-10 md:grid-cols-4 md:gap-6">
          {METHOD.map((m, i) => (
            <li key={m.step} className="reveal relative border-t border-white/15 pt-6">
              <span className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-neon-teal shadow-[0_0_14px_#00F5D4]" />
              <span className="block font-serif text-6xl text-outline">{i + 1}</span>
              <h3 className="text-xl font-serif text-foreground mt-3 mb-2">{m.step}</h3>
              <p className="text-sm text-foreground/65">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Point of view" title="Healthcare AI, minus the hype">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
          <div className="reveal flex flex-col gap-6 items-start">
            <p className="text-lg text-foreground/70">
              The Cognitive Health Stack is the order I would build in. Each layer depends on the one before it.
            </p>
            <Link href="/playbook" className={secondaryButton}>Read the essay <ArrowRight size={16} /></Link>
          </div>
          {/* Reversed so the first layer sits at the bottom of the stack */}
          <ol className="flex flex-col-reverse gap-3">
            {LAYERS.map((layer, i) => (
              <li key={layer.name} className="slab reveal" style={{ marginInline: `${i * 4}%` }}>
                <span className="font-mono text-xs text-neon-teal">0{i + 1}</span>
                <div>
                  <h3 className="text-2xl font-serif text-foreground">{layer.name}</h3>
                  <p className="text-sm text-foreground/65">{layer.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section eyebrow="Experience" title="Where the perspective comes from">
        <ol className="reveal flex flex-col md:flex-row md:items-center gap-4 mb-10">
          {PATH.map((step, i) => (
            <li key={step} className="flex flex-col md:flex-row md:items-center gap-4">
              <span className="font-serif text-3xl sm:text-4xl text-foreground">{step}</span>
              {i < PATH.length - 1 && <ArrowRight className="text-neon-teal rotate-90 md:rotate-0" aria-hidden />}
            </li>
          ))}
        </ol>
        <p className="text-foreground/70 max-w-3xl mb-6">
          I trained in physiotherapy, moved into healthcare administration and then into consulting. My work has spanned payer operations,
          provider technology and healthcare research and advisory. None of the work shown here is client work.
        </p>
        <Link href="/about" className="underline underline-offset-4 text-foreground">More about me</Link>
      </Section>

      <section className={`${shell} py-16 sm:py-24`}>
        <div className="cta reveal rounded-[2.5rem] border border-white/15 px-6 py-16 sm:p-20 text-center flex flex-col items-center gap-7">
          <h2 className="text-4xl sm:text-6xl font-serif leading-[1.08] text-foreground text-balance max-w-3xl">Facing one of these decisions?</h2>
          <p className="text-lg text-foreground/75 max-w-xl">Send me the decision you are weighing and your timeline.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href={`mailto:${EMAIL}`} className={primaryButton}>Email me</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={secondaryButton}>LinkedIn</a>
          </div>
        </div>
      </section>
    </main>
  );
}
