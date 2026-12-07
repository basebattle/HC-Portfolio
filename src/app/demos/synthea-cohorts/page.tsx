import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import CohortDemo from "@/components/demos/cohorts/CohortDemo";
import { PageHeader, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Synthetic FHIR cohort demo | Piyush Sharma",
  description: "Build a synthetic FHIR R4 test cohort in the browser, see exactly what its checks prove, and download the files.",
};

export default function CohortDemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live demo"
        title="Can you test a healthcare AI pipeline without real patients?"
        intro="Build a synthetic FHIR cohort for a named use case, see what its checks prove and what they leave open, and take the files."
      />
      <div className={`${shell} pb-24 pt-8 flex flex-col gap-10`}>
        <CohortDemo />
        <div className="flex gap-3 flex-wrap">
          <Link href="/projects/synthea-cohorts" className={secondaryButton}>
            <ArrowLeft size={16} /> Back to the case
          </Link>
          <a href="https://github.com/basebattle/HC-Portfolio/tree/main/src/lib/demos/cohorts" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            Source
          </a>
        </div>
      </div>
    </>
  );
}
