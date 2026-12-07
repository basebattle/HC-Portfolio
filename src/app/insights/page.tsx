import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader, card } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Insights | Piyush Sharma",
  description: "Essays on where healthcare AI pays off, built on public sources.",
};

export default function InsightsPage() {
  return (
    <main className="bg-background min-h-[70vh] pb-20">
      <PageHeader eyebrow="Insights" title="Healthcare AI, minus the hype" intro="Written from public sources, with every number labelled." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link href="/playbook" className={`${card} block max-w-2xl hover:border-neon-teal/50 transition-colors`}>
          <p className="text-xs font-bold uppercase tracking-widest text-neon-teal mb-3">Deep dive</p>
          <h2 className="text-2xl font-serif text-foreground mb-2">The Cognitive Health Stack</h2>
          <p className="text-sm text-foreground/70">Why readiness governs interoperability, and why both come before efficiency and care delivery.</p>
        </Link>
      </div>
    </main>
  );
}
