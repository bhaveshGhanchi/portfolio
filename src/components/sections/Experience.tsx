import { SectionLabel } from "@/components/SectionLabel";
import { anchorId, cityName, STOPS } from "@/data/journey";
import { site } from "@/data/site";

const bold = (text: string) =>
  text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink">{part}</strong> : part));

export function Experience() {
  return (
    <section id="experience" className="scroll-mt-16 border-t border-line py-14">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionLabel number="02" label="Experience" />
        <h2 className="font-display mt-3 text-4xl font-bold tracking-tight md:text-5xl">Experience</h2>

        <ol className="mt-8 ml-1.5 border-l border-line">
          {site.experience.map((job) => (
            <li key={job.org} id={anchorId("exp", job.org)} tabIndex={-1} className="relative scroll-mt-20 pb-4 pl-6 last:pb-0 md:pl-8">
              <span className="absolute top-7 -left-[7px] h-3 w-3 rounded-full border-2 border-accent bg-bg" />
              <div data-ledge className="grid gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent md:grid-cols-[minmax(0,1fr)_11rem] md:p-6">
                <div>
                  <p className="font-mono text-xs text-accent-text">{job.period} · {job.location}</p>{" "}
                  <h3 className="font-display mt-2 text-2xl font-bold tracking-tight">{job.org}</h3>{" "}
                  <p className="font-semibold">{job.role}</p>{" "}
                  <ul className="mt-3 space-y-1.5 text-muted">
                    {job.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span aria-hidden className="text-accent">▸</span>
                        <span>{bold(point)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="border-t border-line pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                  <span className="font-display block text-3xl font-bold text-accent">{job.stat.value}</span>
                  <span className="text-sm text-muted">{job.stat.label}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>

        <h3 className="font-display mt-12 text-2xl font-bold">Education</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {site.education.map((edu) => (
            <li key={edu.school} id={anchorId("edu", edu.school)} tabIndex={-1} data-ledge className="scroll-mt-20 rounded-2xl bg-panel p-6 text-white">
              <p className="font-mono text-xs text-accent">
                {edu.period} · {cityName(STOPS.find((s) => s.id === anchorId("edu", edu.school))!.city)}
              </p>{" "}
              <p className="font-display mt-2 text-xl font-bold">{edu.school}</p>{" "}
              <p className="text-white/75">{edu.degree}</p>
              <p className="mt-4">
                <span className="font-display text-4xl font-bold">{edu.score}</span>
                <span className="ml-2 text-sm text-white/65">{edu.scale}</span>
              </p>
            </li>
          ))}
        </ul>

        <div id="publications" className="mt-12 scroll-mt-20">
          <SectionLabel number="03" label="Publication: Preprint (arXiv)" />
          {site.publications.map((pub) => (
            <article key={pub.url} data-ledge className="mt-4 grid gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[minmax(0,1fr)_11rem]">
              <div>
                <h3 className="font-display text-xl font-bold">{pub.title}</h3>
                <p className="mt-1">{pub.authors}</p>
                <p className="font-mono text-xs text-muted">{pub.venue}</p>
                <p className="mt-3 max-w-2xl text-muted">{pub.summary}</p>
              </div>
              <div className="md:border-l md:border-line md:pl-5">
                <p className="font-display text-3xl font-bold text-accent">{pub.stat.value}</p>
                <p className="text-sm text-muted">{pub.stat.label}</p>
                <a href={pub.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-accent-text hover:underline">Read paper</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
