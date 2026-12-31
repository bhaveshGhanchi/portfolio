import Image from "next/image";
import { Figure } from "@/components/Figure";
import { LeapArchitecture } from "@/components/arch/LeapArchitecture";
import { NimbusArchitecture } from "@/components/arch/NimbusArchitecture";
import { OtasArchitecture } from "@/components/arch/OtasArchitecture";
import { SectionLabel } from "@/components/SectionLabel";
import { projects, type Project } from "@/data/projects";
import { site } from "@/data/site";

const external = { target: "_blank", rel: "noopener noreferrer" };
const explorers = { leap: LeapArchitecture, nimbuskv: NimbusArchitecture, otas: OtasArchitecture };

function Visual({ project }: { project: Project }) {
  if (project.slug === "preploop") {
    return (
      <a href={project.liveUrl} {...external} className="block overflow-hidden rounded-2xl border border-line">
        <Image src="/preploop.png" alt="PrepLoop home screen with coding, system design, and behavioral practice cards" width={1280} height={800} className="w-full" />
      </a>
    );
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

export function Work() {
  return (
    <section id="work" className="scroll-mt-16 py-14">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <SectionLabel number="01" label="Selected work" />
          <a href={`${site.github}?tab=repositories`} {...external} className="hover:text-accent-text">All projects ↗</a>
        </div>
        <h2 className="font-display mt-3 text-4xl font-bold tracking-tight md:text-5xl">Selected work</h2>

        {projects.map((p, i) => (
          <article key={p.slug} className="border-b border-line py-12 last:border-b-0">
            <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-accent-text uppercase">
                  0{i + 1} · {p.eyebrow}
                </p>
                <h3 className="font-display mt-2 text-3xl font-bold tracking-tight md:text-4xl">{p.name}</h3>
                <p className="mt-2 max-w-2xl text-xl leading-snug">{p.tagline}</p>
                <p className="mt-2 max-w-2xl text-muted">{p.summary}</p>
                {p.note ? <p className="mt-2 max-w-2xl text-sm text-muted">{p.note}</p> : null}
              </div>
              <div className="flex flex-col items-start gap-4 lg:items-end lg:text-right">
                {p.metric ? (
                  <p>
                    <span className="font-display block text-3xl font-bold text-accent"><Figure value={p.metric.value} /></span>
                    <span className="text-sm text-muted">{p.metric.label}</span>
                  </p>
                ) : null}
                <ul className="flex flex-wrap gap-2 lg:justify-end">
                  {p.stack.map((t) => (
                    <li key={t} className="rounded-full border border-line bg-surface px-3 py-0.5 text-sm">{t}</li>
                  ))}
                </ul>
                <p className="flex gap-3">
                  {p.liveUrl ? (
                    <a href={p.liveUrl} {...external} className="rounded-full bg-accent-text px-4 py-1.5 text-white hover:bg-ink">Live ↗</a>
                  ) : null}
                  {p.repoUrl ? (
                    <a href={p.repoUrl} {...external} className="rounded-full border border-ink px-4 py-1.5 hover:bg-ink hover:text-white">GitHub ↗</a>
                  ) : null}
                </p>
              </div>
            </div>
            <Visual project={p} />
          </article>
        ))}
      </div>
    </section>
  );
}
