import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology Playbook | Piyush Sharma",
  description: "The Cognitive Health Stack: a digital transformation methodology for healthcare.",
};

export default function PlaybookLayout({ children }: { children: React.ReactNode }) {
  return children;
}
