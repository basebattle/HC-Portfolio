import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import RevCycleDemo from "@/components/demos/revcycle/RevCycleDemo";
import { PageHeader, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Revenue leak detection demo | Piyush Sharma",
  description: "Plant a payer denial leak in simulated claims and see how much sooner a control chart catches it than the month-end report.",
};

export default function RevCycleDemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live demo"
        title="Where is revenue leaking before month-end shows it?"
        intro="Month-end reporting finds leakage weeks after the chance to correct it has passed. Plant a leak here and see how much sooner a control chart finds it, and what that is worth."
      />
      <div className={`${shell} pb-24 pt-8 flex flex-col gap-10`}>
        <RevCycleDemo />
        <div className="flex gap-3 flex-wrap">
          <Link href="/projects/hcls-revenue-cycle" className={secondaryButton}>
            <ArrowLeft size={16} /> Back to the case
          </Link>
          <a href="https://github.com/basebattle/HC-Portfolio/tree/main/src/lib/demos/revcycle" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            Source
          </a>
        </div>
      </div>
    </>
  );
}
