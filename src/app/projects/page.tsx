import type { Metadata } from "next";
import WorkIndex from "@/components/site/WorkIndex";
import { PageHeader } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Work | Piyush Sharma",
  description: "Healthcare AI prototypes, grouped by the decision they help a leader make.",
};

export default function WorkPage() {
  return (
    <main className="bg-background min-h-screen pb-16">
      <PageHeader eyebrow="Work" title="Find your decision" intro="Each case starts with a leader's question and ends with what the prototype cannot prove." />
      <WorkIndex />
    </main>
  );
}
