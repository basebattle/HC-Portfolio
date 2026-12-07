import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import HahDemo from "@/components/demos/hah/HahDemo";
import { PageHeader, secondaryButton, shell } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Hospital-at-home monitoring demo | Piyush Sharma",
  description: "Rank a simulated home census by NEWS2, open any chart and see what the census asks of the team. Every number states its basis.",
};

export default function HahDemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live demo"
        title="Are we ready to run hospital at home?"
        intro="Home monitoring produces vital signs. It does not say who needs a nurse in the next hour. This demo scores a simulated census with NEWS2 and shows what that asks of the team."
      />
      <div className={`${shell} pb-24 pt-8 flex flex-col gap-10`}>
        <HahDemo />
        <div className="flex gap-3 flex-wrap">
          <Link href="/projects/hah-monitoring" className={secondaryButton}>
            <ArrowLeft size={16} /> Back to the case
          </Link>
          <a href="https://github.com/basebattle/HC-Portfolio/tree/main/src/lib/demos/hah" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            Source
          </a>
        </div>
      </div>
    </>
  );
}
