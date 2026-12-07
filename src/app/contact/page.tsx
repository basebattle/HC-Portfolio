import type { Metadata } from "next";
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import { PageHeader, primaryButton, secondaryButton } from "@/components/site/ui";

export const metadata: Metadata = { title: "Contact | Piyush Sharma", description: "Send the decision you are weighing and your timeline." };

export default function ContactPage() {
  return (
    <main className="bg-background min-h-[70vh] pb-20">
      <PageHeader eyebrow="Contact" title="Send me the decision you are facing" intro="Say what you are deciding and by when." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-wrap gap-4">
        <a href={`mailto:${EMAIL}`} className={primaryButton}>{EMAIL}</a>
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={secondaryButton}>LinkedIn</a>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={secondaryButton}>GitHub</a>
      </div>
    </main>
  );
}
