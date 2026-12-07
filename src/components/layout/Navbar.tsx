"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Menu, X } from "lucide-react";
import { EMAIL, GITHUB_URL } from "@/lib/site";

const NAV_ITEMS = [
  { label: "Work", href: "/projects" },
  { label: "Insights", href: "/insights", also: "/playbook" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = NAV_ITEMS.map((item) => {
    const active = pathname.startsWith(item.href) || pathname === item.also;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${active ? "bg-white/10 text-foreground" : "text-foreground/65 hover:text-foreground"}`}
      >
        {item.label}
      </Link>
    );
  });

  return (
    <header className="fixed top-3 inset-x-3 z-50 max-w-6xl mx-auto rounded-[2rem] border border-white/12 backdrop-blur-xl" style={{ background: "rgba(10,18,27,0.82)" }}>
      <div className="pl-6 pr-3 h-16 flex items-center justify-between gap-4">
        <Link href="/" onClick={() => setOpen(false)} className="flex flex-col leading-tight">
          <span className="font-serif text-lg text-[#F5ECD7]">Piyush Sharma</span>
          <span className="text-[10px] tracking-widest text-foreground/50">BPT, MHA</span>
        </Link>
        <nav className="hidden md:flex items-center" aria-label="Primary">{links}</nav>
        <div className="flex items-center gap-1">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-2 text-foreground/60 hover:text-foreground">
            <Github size={18} />
          </a>
          <a href={`mailto:${EMAIL}`} className="hidden sm:inline-flex ml-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-neon-teal text-background hover:shadow-[0_0_24px_rgba(0,245,212,0.45)] transition-shadow">
            Email me
          </a>
          <button className="md:hidden p-2 text-foreground" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && <nav className="md:hidden flex flex-col items-start px-4 pb-4" aria-label="Mobile">{links}</nav>}
    </header>
  );
}
