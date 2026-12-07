import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-6 pt-32 pb-24 text-center bg-background">
      <span className="text-[11px] font-bold tracking-[0.4em] uppercase text-neon-teal">404</span>
      <h1 className="text-4xl sm:text-5xl font-serif text-foreground">This page doesn&apos;t exist</h1>
      <p className="max-w-md text-foreground/60">The link is old or mistyped. The work and the playbook are still here.</p>
      <div className="flex flex-wrap justify-center gap-4 mt-2">
        <Link href="/projects" className="px-6 py-3 rounded-xl font-semibold bg-neon-blue text-background">
          See the work
        </Link>
        <Link href="/playbook" className="px-6 py-3 rounded-xl font-medium border border-white/20 text-foreground hover:bg-white/5">
          Read the playbook
        </Link>
        <Link href="/" className="px-6 py-3 rounded-xl font-medium text-foreground/60 hover:text-foreground">
          Home
        </Link>
      </div>
    </main>
  );
}
