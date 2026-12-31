"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { LeapArchitecture } from "@/components/arch/LeapArchitecture";
import { NimbusArchitecture } from "@/components/arch/NimbusArchitecture";
import { OtasArchitecture } from "@/components/arch/OtasArchitecture";
import { Figure } from "@/components/Figure";
import { projects, type Project } from "@/data/projects";

const external = { target: "_blank", rel: "noopener noreferrer" };
const explorers = { leap: LeapArchitecture, nimbuskv: NimbusArchitecture, otas: OtasArchitecture };

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.liveUrl ? (
        <a href={project.liveUrl} {...external} className="inline-flex min-h-11 items-center rounded-full bg-accent-text px-4 text-sm text-white hover:bg-ink">Live ↗</a>
      ) : null}
      {project.repoUrl ? (
        <a href={project.repoUrl} {...external} className="inline-flex min-h-11 items-center rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-white">GitHub ↗</a>
      ) : null}
    </>
  );
}

function Visual({ project }: { project: Project }) {
  if (project.slug === "preploop") {
    return <Image src="/preploop.png" alt="PrepLoop home screen with coding, system design, and behavioral practice cards" width={1280} height={800} className="w-full rounded-2xl border border-line" />;
  }
  if (project.slug === "earthquakemap") {
    return (
      <figure className="overflow-hidden rounded-2xl border border-line bg-panel">
        <Image src="/earthquakemap.png" alt="EarthQuakeMap showing California as colored earthquake hexagons, with the detail panel for one hexagon open" width={1920} height={1200} className="w-full" />
        <figcaption className="px-4 py-3 text-sm text-white/75">
          Development build as of Dec 30, 2026. Data: USGS, CHP, Caltrans, CAL FIRE. Not an emergency service, and it does not predict earthquakes.
        </figcaption>
      </figure>
    );
  }
  const Explorer = explorers[project.slug];
  return <Explorer />;
}

type Props = {
  project?: Project;
  onClose: () => void;
  onShow: (slug: Project["slug"]) => void;
};

/** A full-screen sheet on phones and a large dialog on wider screens. */
export function CaseStudy({ project, onClose, onShow }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const open = Boolean(project);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    close.current?.focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      dialog.close();
    };
  }, [open]);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [project?.slug]);

  const index = projects.findIndex((p) => p.slug === project?.slug);
  const step = (by: number) => onShow(projects[(index + by + projects.length) % projects.length].slug);
  const nav = "h-11 w-11 shrink-0 rounded-full border border-line hover:border-ink";

  return (
    <dialog
      ref={ref}
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="globe-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-ink md:m-auto md:h-fit md:max-h-[92dvh] md:w-[min(68rem,94vw)] md:rounded-3xl md:border md:border-line"
    >
      {project ? (
        <div>
          <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur md:px-7">
            <div className="flex items-center gap-2">
              <h3 id="case-title" className="font-display min-w-0 flex-1 truncate text-2xl font-bold">{project.name}</h3>
              <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={nav}>←</button>
              <button type="button" onClick={() => step(1)} aria-label="Next project" className={nav}>→</button>
              <button ref={close} type="button" onClick={onClose} aria-label="Close" className={nav}>✕</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <ProjectLinks project={project} />
            </div>
          </div>
          <div className="px-4 py-5 md:px-7">
            <p className="font-mono text-[11px] tracking-widest text-accent-text uppercase">{project.eyebrow}</p>
            <p className="mt-2 max-w-2xl text-xl leading-snug">{project.tagline}</p>
            <p className="mt-2 max-w-2xl text-muted">{project.summary}</p>
            {project.note ? <p className="mt-2 max-w-2xl text-sm text-muted">{project.note}</p> : null}
            {project.metric ? (
              <p className="mt-3">
                <span className="font-display text-2xl font-bold text-accent"><Figure value={project.metric.value} /></span>
                <span className="ml-2 text-sm text-muted">{project.metric.label}</span>
              </p>
            ) : null}
            <div className="mt-5">
              <Visual key={project.slug} project={project} />
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
