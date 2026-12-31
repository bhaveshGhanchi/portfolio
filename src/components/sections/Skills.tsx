import { SectionLabel } from "@/components/SectionLabel";
import { site } from "@/data/site";

export function Skills() {
  return (
    <section id="skills" className="scroll-mt-16 border-t border-line py-14">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionLabel number="04" label="Skills" />
        <h2 className="font-display mt-3 text-4xl font-bold tracking-tight">Technical skills</h2>
        <dl className="mt-6">
          {Object.entries(site.skills).map(([group, skills]) => (
            <div key={group} className="grid gap-2 border-t border-line py-4 md:grid-cols-[14rem_1fr]">
              <dt className="font-semibold">{group}</dt>
              <dd className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-line bg-surface px-3 py-0.5 text-sm">{skill}</span>
                ))}
              </dd>
            </div>
          ))}
          <div className="grid gap-2 border-t border-line py-4 md:grid-cols-[14rem_1fr]">
            <dt className="font-semibold">Open source</dt>
            <dd className="text-muted">Starting regular contributions in observability and infrastructure, beginning with OpenTelemetry. Merged PRs will be listed here.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
