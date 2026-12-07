import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import ClaimsDenialDemo from "@/components/demos/claims-denial/ClaimsDenialDemo";
import { PageHeader, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Claims denial prevention demo | Piyush Sharma",
  description: "Score a claim before release, see where a prevention queue starts and test what prevention is worth. Every number states its basis.",
};

export default function ClaimsDenialDemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live demo"
        title="Where can we stop denials before they happen?"
        intro="A revenue cycle leader chooses between more staff on the denial queue and prevention before submission. This demo scores claims at release, ranks the queue and prices the choice."
      />
      <div className={`${shell} pb-24 pt-8 flex flex-col gap-10`}>
        <ClaimsDenialDemo />
        <div className="flex gap-3 flex-wrap">
          <Link href="/projects/claims-denial" className={secondaryButton}>
            <ArrowLeft size={16} /> Back to the case
          </Link>
          <a href="https://github.com/basebattle/HC-Portfolio/tree/main/src/lib/demos/claims-denial" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            Source
          </a>
        </div>
      </div>
    </>
  );
}
