"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { Figure } from "@/components/Figure";
import { SectionLabel } from "@/components/SectionLabel";
import { CaseStudy, ProjectLinks } from "@/components/sections/CaseStudy";
import { projects, type Project } from "@/data/projects";
import { site } from "@/data/site";

const FLOWS = {
  leap: ["Sender", "UDP loss", "Receiver"],
  nimbuskv: ["Client", "Leader", "2 followers"],
  otas: ["Agent", "CLI", "Brain", "Dashboard"],
};

// The open case study lives in the URL (#work/leap), so it can be shared and Back closes it.
const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const replaceHash = (hash: string) => {
  history.replaceState(null, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};

function Preview({ project }: { project: Project }) {
  const frame = "relative h-44 w-full overflow-hidden";
  if (project.slug === "preploop" || project.slug === "earthquakemap") {
    return (
      <span className={`${frame} block bg-panel ${project.comingSoon ? "lg:h-full lg:min-h-64" : ""}`}>
        <Image
          src={project.slug === "preploop" ? "/preploop.png" : "/earthquakemap.png"}
          alt=""
          fill
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover object-top"
        />
      </span>
    );
  }
  return (
    <span className={`${frame} crosshatch flex items-center justify-center gap-2 bg-panel px-4`}>
      {FLOWS[project.slug].map((label, i) => (
        <span key={label} className="flex items-center gap-2">
          {i > 0 ? <span className="text-accent">→</span> : null}
          <span className={`rounded-lg border px-2.5 py-2 text-xs text-white sm:px-3 sm:text-sm ${i === 1 ? "border-accent bg-accent/20" : "border-white/25"}`}>{label}</span>
        </span>
      ))}
    </span>
  );
}

export function Work() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const open = projects.find((p) => hash === `#work/${p.slug}`);

  return (
    <section id="work" className="scroll-mt-16 py-10">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <SectionLabel number="01" label="Selected work" />
          <a href={`${site.github}?tab=repositories`} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">All projects ↗</a>
        </div>
        <h2 className="font-display mt-2 text-3xl font-bold tracking-tight md:text-4xl">Selected work</h2>

        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {projects.map((p) => (
            <li
              key={p.slug}
              className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-accent ${p.comingSoon ? "lg:col-span-2 lg:grid lg:grid-cols-2" : ""}`}
            >
              <button type="button" tabIndex={-1} aria-hidden onClick={() => (window.location.hash = `work/${p.slug}`)} className="block cursor-pointer">
                <Preview project={p} />
              </button>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[10px] tracking-widest text-accent-text uppercase">{p.eyebrow}</p>
                <h3 className="font-display mt-1 text-2xl font-bold">{p.name}</h3>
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
