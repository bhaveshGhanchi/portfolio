import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-4 text-xs text-muted md:px-8">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <p>{site.location}, California</p>
        <p>Built with care. No tracking.</p>
      </div>
    </footer>
  );
}
