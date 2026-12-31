"use client";

import { Chevron, GitHubIcon, ExternalIcon } from "@/components/Icons";
import { useEffect, useRef } from "react";
import { LeapArchitecture } from "@/components/arch/LeapArchitecture";
import { NimbusArchitecture } from "@/components/arch/NimbusArchitecture";
import { OtasArchitecture } from "@/components/arch/OtasArchitecture";
import { Figure } from "@/components/Figure";
import { Preview } from "@/components/sections/Preview";
import { projects, type Project } from "@/data/projects";

const external = { target: "_blank", rel: "noopener noreferrer" };
const explorers = { leap: LeapArchitecture, nimbuskv: NimbusArchitecture, otas: OtasArchitecture };

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.liveUrl ? (
        <a href={project.liveUrl} {...external} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-text px-4 text-sm text-white hover:bg-ink"><ExternalIcon />Live site</a>
      ) : null}
      {project.repoUrl ? (
        <a href={project.repoUrl} {...external} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-white"><GitHubIcon />GitHub</a>
      ) : null}
    </>
  );
}

/** The real site, usable inside the dialog. */
function LiveSite({ project }: { project: Project }) {
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface">
      <p className="border-b border-line bg-bg px-3 py-2 font-mono text-xs text-muted">{project.liveUrl!.replace("https://", "")}</p>
      {/* On wider screens the desktop layout is scaled down to fit the small window. */}
      <div className="h-72 overflow-hidden md:h-[22rem]">
        <iframe
          src={project.liveUrl}
          title={`${project.name}, live site`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="block h-full w-full origin-top-left border-0 md:h-[166.667%] md:w-[166.667%] md:scale-60"
        />
      </div>
    </div>
  );
}

function Visual({ project }: { project: Project }) {
  if (project.comingSoon) {
    return (
      <div className="h-72 overflow-hidden rounded-2xl border border-line md:h-[28rem]">
        <Preview project={project} paused />
      </div>
    );
  }
  if (project.slug === "leap" || project.slug === "nimbuskv" || project.slug === "otas") {
    const Explorer = explorers[project.slug];
    return <Explorer />;
  }
  return <LiveSite project={project} />;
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
  const nav = "inline-flex items-center justify-center h-11 w-11 shrink-0 rounded-full border border-line hover:border-ink";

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
              <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={nav}><Chevron back /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next project" className={nav}><Chevron /></button>
              <button ref={close} type="button" onClick={onClose} aria-label="Close" className={nav}>✕</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <ProjectLinks project={project} />
            </div>
          </div>
          <div className="px-4 py-5 md:px-7">
            {project.comingSoon ? <p className="sr-only">Coming soon</p> : null}
            {project.publicLine ? <p className="mb-3 text-sm">{project.publicLine}. It does not predict earthquakes.</p> : null}
            <div aria-hidden={project.comingSoon} className={project.comingSoon ? "pointer-events-none blur-[5px] select-none" : undefined}>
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
            </div>
            <div className="mt-5">
              <Visual key={project.slug} project={project} />
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
