import { GitHubIcon, LinkedInIcon, MailIcon, ResumeIcon } from "@/components/Icons";
import { SectionLabel } from "@/components/SectionLabel";
import { site } from "@/data/site";

const pill = "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-ink";

export function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 py-12">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionLabel number="05" label="Contact" />
        <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
          Let&apos;s build something{" "}
          <br />
          <span className="text-accent">reliable</span> together.
        </h2>
        <p className="mt-4 max-w-lg text-muted">
          I am based in the SF Bay Area. Interested in network systems, observability, AI infrastructure, and open source.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm break-all text-white hover:bg-accent">
            <MailIcon />{site.email}
          </a>
          <a href={site.github} target="_blank" rel="noopener noreferrer" className={pill}><GitHubIcon />GitHub</a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className={pill}><LinkedInIcon />LinkedIn</a>
          <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className={pill}><ResumeIcon />Resume</a>
        </div>
      </div>
    </section>
  );
}
