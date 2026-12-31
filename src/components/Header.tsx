import { ResumeIcon } from "@/components/Icons";
import { site } from "@/data/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 md:px-8">
        <a href="#top" className="flex items-center gap-2 font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-64.png" alt="" width={28} height={28} className="h-7 w-7 rounded-full border border-line" />
          {site.name}
          <span className="-ml-1.5 text-accent">.</span>
        </a>
        <div className="flex items-center gap-8">
          <nav className="hidden gap-7 text-sm md:flex">
            {site.nav.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-accent">
                {item.label}
              </a>
            ))}
          </nav>
          <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm hover:border-ink">
            <ResumeIcon />Resume
          </a>
        </div>
      </div>
    </header>
  );
}
