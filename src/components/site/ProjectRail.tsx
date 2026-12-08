"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectCard, shell } from "@/components/site/ui";

const arrow = "glass grid h-12 w-12 place-items-center rounded-full text-foreground";

// A horizontal row of every case. Touch screens swipe it, and the arrows serve a mouse or keyboard.
export default function ProjectRail({ first }: { first: string[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const ordered = [
    ...first.flatMap((slug) => projects.filter((p) => p.slug === slug)),
    ...projects.filter((p) => !first.includes(p.slug)),
  ];
  const step = (direction: 1 | -1) => {
    const list = rail.current;
    const card = list?.firstElementChild as HTMLElement | null;
    if (list && card) list.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <div>
      <ul
        ref={rail}
        tabIndex={0}
        aria-label="Project cards, scroll sideways"
        className="-mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 scroll-px-4 sm:scroll-px-6 lg:scroll-px-8 flex gap-5 overflow-x-auto snap-x snap-mandatory py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ordered.map((p) => (
          <li key={p.slug} className="flex w-[84%] shrink-0 snap-start sm:w-[24rem]">
            <ProjectCard href={`/projects/${p.slug}`} {...p} reveal={false} />
          </li>
        ))}
      </ul>
      <div className={`${shell} !px-0 mt-4 flex items-center justify-between gap-4`}>
        <p className="text-sm text-foreground/55">Swipe or use the arrows</p>
        <div className="flex gap-3">
          <button type="button" className={arrow} onClick={() => step(-1)} aria-label="Previous projects"><ArrowLeft size={18} /></button>
          <button type="button" className={arrow} onClick={() => step(1)} aria-label="Next projects"><ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
