"use client";

import { useSyncExternalStore } from "react";
import { Figure } from "@/components/Figure";
import { GitHubIcon } from "@/components/Icons";
import { SectionLabel } from "@/components/SectionLabel";
import { CaseStudy, ProjectLinks } from "@/components/sections/CaseStudy";
import { Preview } from "@/components/sections/Preview";
import { projects } from "@/data/projects";
import { site } from "@/data/site";

// The open case study lives in the URL (#work/leap), so it can be shared and Back closes it.
const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const replaceHash = (hash: string) => {
  history.replaceState(null, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};

const soon = "pointer-events-none blur-[5px] select-none";

export function Work() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const open = projects.find((p) => hash === `#work/${p.slug}`);

  return (
    <section id="work" className="scroll-mt-16 py-10">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <SectionLabel number="01" label="Selected work" />
          <a href={`${site.github}?tab=repositories`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-accent-text"><GitHubIcon />All projects</a>
        </div>
        <h2 className="font-display mt-2 text-3xl font-bold tracking-tight md:text-4xl">Selected <span className="text-accent">work</span></h2>

        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {projects.map((p) => (
            <li
              key={p.slug}
              data-ledge
              className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-accent ${p.comingSoon ? "lg:col-span-2 lg:grid lg:grid-cols-2" : ""}`}
            >
              <button type="button" tabIndex={-1} aria-hidden onClick={() => (window.location.hash = `work/${p.slug}`)} className="block cursor-pointer text-left">
                <Preview project={p} paused={Boolean(open)} />
              </button>
              <div className="flex flex-1 flex-col p-5">
                <p aria-hidden={p.comingSoon} className={`font-mono text-[10px] tracking-widest text-accent-text uppercase ${p.comingSoon ? soon : ""}`}>{p.eyebrow}</p>
                <h3 className="font-display mt-1 text-2xl font-bold">{p.name}</h3>
                {p.comingSoon ? <p className="sr-only">Coming soon</p> : null}
                {p.publicLine ? <p className="mt-1 text-sm">{p.publicLine}</p> : null}
                {/* For an unreleased project only the name is readable. */}
                <div aria-hidden={p.comingSoon} className={p.comingSoon ? soon : undefined}>
                <p className="mt-1 leading-snug">{p.tagline}</p>
                {p.metric ? (
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="font-display shrink-0 text-xl font-bold text-accent"><Figure value={p.metric.value} /></span>
                    <span className="text-xs text-muted">{p.metric.label}</span>
                  </p>
                ) : null}
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((t) => (
                    <li key={t} className="rounded-full border border-line px-2.5 text-xs">{t}</li>
                  ))}
                </ul>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button type="button" onClick={() => (window.location.hash = `work/${p.slug}`)} aria-haspopup="dialog" className="min-h-11 rounded-full bg-ink px-4 text-sm text-white hover:bg-accent">
                    Open case study<span className="sr-only">: {p.name}</span>
                  </button>
                  <ProjectLinks project={p} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <CaseStudy project={open} onClose={() => replaceHash("#work")} onShow={(slug) => replaceHash(`#work/${slug}`)} />
    </section>
  );
}
