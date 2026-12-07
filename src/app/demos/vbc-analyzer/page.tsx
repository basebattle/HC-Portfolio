import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import VbcDemo from "@/components/demos/vbc/VbcDemo";
import { PageHeader, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Value-based contract risk demo | Piyush Sharma",
  description: "Write a value-based oncology contract, see who pays when it flips, and see how group size changes the downside. Every number states its basis.",
};

export default function VbcDemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live demo"
        title="Should we take on downside risk?"
        intro="Downside risk gets signed before anyone has modelled episode cost against the benchmark. Write the contract here, then see who repays and how group size changes the odds."
      />
      <div className={`${shell} pb-24 pt-8 flex flex-col gap-10`}>
        <VbcDemo />
        <div className="flex gap-3 flex-wrap">
          <Link href="/projects/vbc-analyzer" className={secondaryButton}>
            <ArrowLeft size={16} /> Back to the case
          </Link>
          <a href="https://github.com/basebattle/HC-Portfolio/tree/main/src/lib/demos/vbc" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            Source
          </a>
        </div>
      </div>
    </>
  );
}
