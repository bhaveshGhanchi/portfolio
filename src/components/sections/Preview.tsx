"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";

const FLOWS = {
  leap: ["Sender", "UDP loss", "Receiver"],
  nimbuskv: ["Client", "Leader", "2 followers"],
  otas: ["Agent", "CLI", "Brain", "Dashboard"],
};

const ADDRESS: Record<Project["slug"], string> = {
  leap: "github.com/bhaveshGhanchi/leap",
  nimbuskv: "github.com/bhaveshGhanchi/NimbusKV",
  otas: "github.com/bhaveshGhanchi/otas",
  preploop: "prep-loop-two.vercel.app",
  terrapulse: "TerraPulse, development build",
};

const DESIGN_WIDTH = 1280;

/** The real site, scaled down. The screenshot shows until it loads, or if it never does. */
function LiveFrame({ src, paused }: { src: string; paused: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const seen = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "100px" });
    size.observe(el);
    seen.observe(el);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, []);

  const show = near && !paused && width > 0;
  return (
    <span ref={ref} className="absolute inset-0 block overflow-hidden">
      <Image src="/preploop.png" alt="" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-top" />
      {show ? (
        <iframe
          src={src}
          title="Live preview of PrepLoop"
          tabIndex={-1}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          onLoad={() => setLoaded(true)}
          className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
          style={{ width: DESIGN_WIDTH, height: 900, transform: `scale(${width / DESIGN_WIDTH})` }}
        />
      ) : null}
    </span>
  );
}

export function ComingSoon() {
  return (
    <span className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center bg-ink/90 py-3 text-white">
      <span className="font-display text-2xl font-bold">Coming <span className="text-accent">soon</span></span>
      <span className="font-mono text-[10px] tracking-widest text-white/70 uppercase">In development</span>
    </span>
  );
}

function Art({ project, paused }: { project: Project; paused: boolean }) {
  if (project.slug === "preploop") return <LiveFrame src={project.liveUrl!} paused={paused} />;
  if (project.slug === "terrapulse") {
    return (
      <>
        <Image src="/terrapulse.jpg" alt="" fill sizes="(min-width: 1024px) 560px, 100vw" className="scale-110 object-cover object-top blur-md" />
        <ComingSoon />
      </>
    );
  }
  return (
    <span className="crosshatch absolute inset-0 flex items-center justify-center bg-bg px-3">
      {FLOWS[project.slug].map((label, i) => (
        <span key={label} className="flex items-center">
          {i > 0 ? <span className="h-px w-3 bg-accent sm:w-6" /> : null}
          <span className={`rounded-lg border px-2 py-2 text-xs sm:px-3 sm:text-sm ${i === 1 ? "border-accent bg-accent/10" : "border-line bg-surface"}`}>{label}</span>
        </span>
      ))}
    </span>
  );
}

/** A small browser window around each project's picture. */
export function Preview({ project, paused }: { project: Project; paused: boolean }) {
  return (
    <span className={`flex h-full flex-col border-line ${project.comingSoon ? "border-b lg:border-r lg:border-b-0" : "border-b"}`}>
      <span className="flex items-center gap-1.5 border-b border-line bg-bg px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className={`ml-2 min-w-0 flex-1 truncate rounded-md border border-line bg-surface px-2 py-0.5 text-left font-mono text-[10px] text-muted ${project.comingSoon ? "blur-[3px]" : ""}`}>{ADDRESS[project.slug]}</span>
      </span>
      <span className={`relative block w-full overflow-hidden ${project.comingSoon ? "h-52 lg:h-auto lg:flex-1" : "h-52"}`}>
        <Art project={project} paused={paused} />
      </span>
    </span>
  );
}
