import { Figure } from "@/components/Figure";
import { GitHubIcon, LinkedInIcon } from "@/components/Icons";
import { GlobeExplorer } from "@/components/graphics/GlobeExplorer";
import { site } from "@/data/site";

export function Hero() {
  return (
    <section id="top" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-8 md:px-8 md:pt-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-accent-text uppercase">{site.location}</p>
            <h1 className="font-display mt-4 text-[clamp(2.7rem,7.5vw,5.25rem)] leading-[0.95] font-extrabold tracking-tight">
              {site.name.split(" ")[0]}{" "}
              <br />
              <span className="text-accent">{site.name.split(" ")[1]}</span>
            </h1>
            <p className="font-display mt-5 text-xl font-semibold md:text-2xl">
              {site.role.join(" ")}
            </p>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">{site.intro}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#work" className="rounded-full bg-ink px-5 py-2.5 text-white hover:bg-accent">View selected work</a>
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 hover:border-ink"><GitHubIcon />GitHub</a>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 hover:border-ink"><LinkedInIcon />LinkedIn</a>
            </div>
          </div>
          <GlobeExplorer />
        </div>
        <dl data-ledge className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {site.proof.map((p) => (
            <div key={p.label} className="flex flex-col-reverse bg-surface px-5 py-4">
              <dt className="text-sm text-muted">{p.label}</dt>
              <dd className="font-display text-3xl font-bold text-accent"><Figure value={p.value} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
