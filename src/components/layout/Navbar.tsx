"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "Work", href: "/projects" },
  { label: "Playbook", href: "/playbook" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const pathname = usePathname();

  const isActive = (href: string) => {
    const [path, hash] = href.split("#");
    if (hash) return pathname === "/" && activeSection === hash;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visibleEntries = entries.filter((entry) => entry.isIntersecting);
      if (visibleEntries.length > 0) {
        visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        setActiveSection(visibleEntries[0].target.id);
      }
    }, { rootMargin: "-30% 0px -70% 0px" });

    NAV_ITEMS.forEach((item) => {
      const hash = item.href.split("#")[1];
      const el = hash ? document.getElementById(hash) : null;
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
            ? "bg-black/80 backdrop-blur-lg border-b border-white/10"
            : "bg-transparent"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 shrink-0"
              aria-label="Piyush Sharma, home"
            >
              {/* PS badge */}
              <span
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-sm font-bold text-[#F5ECD7]"
                style={{
                  background: "linear-gradient(135deg, var(--primary) 0%, var(--clinical) 100%)",
                }}
              >
                PS
              </span>
              {/* Name */}
              <span
                className="hidden sm:block text-[17px] font-medium tracking-tight text-[#F5ECD7]"
                style={{ fontFamily: "var(--font-dm-serif)" }}
              >
                Piyush Sharma
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1 relative" aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative px-4 py-2 text-sm font-medium text-[#F5ECD7]/70 hover:text-[#F5ECD7] rounded-lg hover:bg-white/5 transition-colors duration-150 cursor-pointer"
                  style={{ fontFamily: "var(--font-dm-sans)" }}
                >
                  {item.label}
                  {isActive(item.href) && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-neon-teal"
                      style={{ boxShadow: "0 0 10px var(--neon-teal)" }}
                    />
                  )}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA + mobile hamburger */}
            <div className="flex items-center gap-3">
              {/* CTA */}
              <Link
                href="/#contact"
                onClick={closeMenu}
                className="hidden md:inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold text-[#1A2B4A] transition-opacity duration-150 hover:opacity-95 active:opacity-90"
                style={{
                  background: "var(--foreground)",
                  fontFamily: "var(--font-dm-sans)",
                }}
              >
                Book a Walkthrough
              </Link>

              {/* Hamburger */}
              <button
                className="md:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors duration-150"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"
            }`}
          onClick={() => setMobileOpen(false)}
        />

        {/* Drawer */}
        <nav
          className={`absolute top-16 left-0 right-0 bg-[#0F1923]/95 backdrop-blur-lg border-b border-white/10 transition-all duration-300 ${mobileOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
            }`}
          aria-label="Mobile navigation"
        >
          <div className="px-4 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="w-full text-left px-4 py-3 text-base font-medium text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors duration-150 cursor-pointer"
                style={{ fontFamily: "var(--font-dm-sans)" }}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 pb-1">
              <Link
                href="/#contact"
                onClick={closeMenu}
                className="flex items-center justify-center w-full px-4 py-3 rounded-lg text-base font-semibold text-white transition-opacity duration-150 hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #0D7377 0%, #00BFA5 100%)",
                  fontFamily: "var(--font-dm-sans)",
                }}
              >
                Book a Walkthrough
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
