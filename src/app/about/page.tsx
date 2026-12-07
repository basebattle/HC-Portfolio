import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { METHOD } from "@/lib/method";
import { GITHUB_URL } from "@/lib/site";
import { PageHeader, Section, card, primaryButton } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "About | Piyush Sharma",
  description: "Healthcare consultant with clinical and administration training who builds his own proof.",
};

const SETTINGS = ["Payer operations", "Provider technology", "Healthcare research and advisory"];
const SHAPES = [
  { name: "Decision brief", output: "The decision, the options, a sized model with its assumptions and a recommendation." },
  { name: "Working prototype", output: "A testable build on synthetic data, with its limits written down." },
  { name: "AI readiness review", output: "A maturity profile from the 35-question HAIRA assessment and a prioritised action list." },
];
const CREDENTIALS = [
  "Master of Hospital Administration (MHA)",
  "Bachelor of Physiotherapy (BPT)",
  "PAHM, Professional, Academy for Healthcare Management",
  "Lean Six Sigma Green Belt",
  "Microsoft Certified: Azure AI Fundamentals",
  "AWS Certified AI Practitioner",
];

export default function AboutPage() {
  return (
    <main className="pb-16">
      <PageHeader eyebrow="About" title="Piyush Sharma" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid gap-10 md:grid-cols-[2fr_1fr] items-start">
        <p className="glass panel p-6 sm:p-10 text-2xl leading-relaxed font-serif text-foreground/85">
          I am a healthcare consultant who helps leaders decide where AI is worth the money and the risk. I trained as a physiotherapist
          and then in hospital administration, so I look at a workflow from both the bedside and the balance sheet. I build my own proof,
          because a working prototype exposes bad assumptions faster than a slide does.
        </p>
        <Image src="/hero-profile.png" alt="Portrait of Piyush Sharma" width={320} height={320} className="rounded-[2rem] bg-white w-full max-w-xs border border-white/15 shadow-[0_30px_80px_-30px_rgba(0,183,255,0.5)]" />
      </div>

      <Section title="Where the perspective comes from">
        <ul className="grid gap-4 md:grid-cols-3">
          {SETTINGS.map((s) => <li key={s} className={`${card} text-lg font-serif text-foreground`}>{s}</li>)}
        </ul>
      </Section>

      <Section title="How I work">
        <ol className="flex flex-col gap-6 max-w-3xl">
          {METHOD.map((m, i) => (
            <li key={m.step}>
              <h3 className="text-lg font-serif text-foreground">{i + 1}. {m.step}</h3>
              <p className="text-foreground/70">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Ways to work with me">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {SHAPES.map((s) => (
            <div key={s.name} className={card}>
              <h3 className="text-xl font-serif text-foreground mb-2">{s.name}</h3>
              <p className="text-sm text-foreground/70">{s.output}</p>
            </div>
          ))}
        </div>
        <Link href="/contact" className={primaryButton}>Get in touch</Link>
      </Section>

      <Section title="Credentials">
        <ul className="list-disc pl-5 text-foreground/70 flex flex-col gap-2">
          {CREDENTIALS.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <p className="mt-6 text-foreground/70">
          Code for every prototype is on <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="underline text-foreground">GitHub</a>.
        </p>
      </Section>
    </main>
  );
}
