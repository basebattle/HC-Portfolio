"use client";

import { useState } from "react";
import { GROUPS, projects, type Tag } from "@/data/projects";
import { ProjectCard, Section } from "@/components/site/ui";

const TAGS: Tag[] = ["Clinical Intelligence", "Financial Optimization", "Strategic Governance"];

export default function WorkIndex() {
  const [tag, setTag] = useState<Tag | null>(null);
  const shown = tag ? projects.filter((p) => p.tag === tag) : projects;

  return (
    <>
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by domain">
        {[null, ...TAGS].map((t) => (
          <button
            key={t ?? "all"}
            onClick={() => setTag(t)}
            aria-pressed={tag === t}
            className={`px-4 py-2 rounded-full text-sm border cursor-pointer ${tag === t ? "border-neon-teal bg-neon-teal text-background font-semibold" : "glass border-white/15 text-foreground/65 hover:text-foreground"}`}
          >
            {t ?? "All"}
          </button>
        ))}
      </div>
      {GROUPS.map((g) => {
        const items = shown.filter((p) => p.group === g.id);
        if (!items.length) return null;
        return (
          <Section key={g.id} id={g.id} eyebrow={g.blurb} title={g.title}>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProjectCard key={p.slug} href={`/projects/${p.slug}`} {...p} live={Boolean(p.live)} />
              ))}
            </div>
          </Section>
        );
      })}
    </>
  );
}
