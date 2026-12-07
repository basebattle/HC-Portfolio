import Link from "next/link";
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";

const link = "hover:text-foreground transition-colors";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 sm:px-6 lg:px-8 pt-14 pb-8" style={{ background: "#080F16" }}>
      <p aria-hidden className="max-w-6xl mx-auto mb-10 font-serif leading-none text-center sm:text-left text-[13vw] xl:text-[10.5rem] text-foreground/[0.07] select-none whitespace-nowrap">Piyush Sharma</p>
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-foreground/50">
        <p>&copy; {new Date().getFullYear()} Piyush Sharma. Views are my own.</p>
        <nav className="flex gap-5" aria-label="Footer">
          <Link href="/contact" className={link}>Contact</Link>
          <a href={`mailto:${EMAIL}`} className={link}>Email</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
