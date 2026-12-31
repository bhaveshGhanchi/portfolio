"use client";

import { useEffect, useRef, useState } from "react";
import { Globe } from "@/components/graphics/Globe";
import { CITIES, cityName, placesIn, type CityId } from "@/data/journey";

/** The small hero globe, and the large one in a dialog with the places marked. */
export function GlobeExplorer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState<CityId | null>(null);

  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Keep the page still behind the dialog, however it gets closed.
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // On a narrow screen the story sits under the globe, so bring it into view.
  useEffect(() => {
    if (city && window.matchMedia("(max-width: 767px)").matches) {
      panel.current?.scrollIntoView({ block: "nearest" });
    }
  }, [city]);

  const show = () => {
    opener.current = document.activeElement as HTMLElement | null;
    setCity(null);
    setOpen(true);
    dialog.current?.showModal();
  };

  const goTo = (id: string) => {
    opener.current = null; // Focus moves to the card instead.
    dialog.current?.close();
    const target = document.getElementById(id);
    if (!target) return;
    history.pushState(null, "", `#${id}`);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
    target.classList.remove("arrived");
    void target.offsetWidth; // restart the highlight
    target.classList.add("arrived");
  };

  return (
    <>
      <figure className="mx-auto w-full max-w-[20rem]">
        <Globe onOpen={show} paused={open} />
        <figcaption className="text-center">
          <button type="button" onClick={show} className="font-mono text-[11px] text-muted underline-offset-4 hover:text-accent-text hover:underline">
            Click the globe to explore where I&apos;ve studied and worked
          </button>
        </figcaption>
      </figure>

      <dialog
        ref={dialog}
        onClose={() => {
          setOpen(false);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        aria-labelledby="globe-title"
        className="globe-dialog m-auto max-h-[92dvh] w-[min(64rem,94vw)] overflow-y-auto overscroll-contain rounded-3xl border border-line bg-bg p-0 text-ink"
      >
        {open && (
          <>
          {/* Stays in reach while the dialog scrolls. */}
          <div className="sticky top-0 z-10 flex h-0 justify-end">
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="mt-3 mr-3 h-11 w-11 rounded-full border border-line bg-bg hover:border-ink">✕</button>
          </div>
          <div className="grid gap-4 px-5 pt-16 pb-5 md:grid-cols-[minmax(0,1fr)_19rem] md:px-7 md:pt-7 md:pb-7">
            <div>
              {/* Leaves room for the close button once the dialog scrolls. */}
              <div className="flex flex-wrap gap-2 pr-12 md:pr-0">
                {CITIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={city === c.id}
                    onClick={() => setCity(c.id)}
                    className="min-h-11 rounded-full border border-line px-4 text-sm hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="mx-auto mt-2 w-full max-w-[min(34rem,62dvh)]">
                <Globe large focus={city} onPin={setCity} />
              </div>
              <p className="text-center font-mono text-[11px] text-muted">Drag to spin. Pick a pin to read about it.</p>
              <p className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-accent" />Worked here</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-[3px] border-ink bg-accent" />Studied and worked here</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-teal-700" />Countries: India, United States</span>
                <span>Number: schools and employers</span>
              </p>
            </div>
            <div ref={panel} aria-live="polite">
              <div className="md:pr-12">
                <h2 id="globe-title" className="font-display text-2xl font-bold">
                  {city ? cityName(city) : "My path"}
                </h2>
              </div>
              {city ? (
                <>
                  <ul className="mt-3 space-y-3">
                    {placesIn(city).map((place) => (
                      <li key={place.title} className="rounded-xl border border-line bg-surface p-4">
                        <p className="font-mono text-[10px] tracking-widest text-accent-text uppercase">{place.kind}</p>
                        <p className="mt-1 font-semibold leading-snug">{place.title}</p>
                        {place.entries.map((s) => (
                          <div key={s.id} className="mt-2">
                            <p className="text-xs text-muted">{s.detail}</p>
                            <p className="mt-1 text-sm">{s.story}</p>
                            <button type="button" onClick={() => goTo(s.id)} className="mt-2 min-h-11 rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-white">
                              Jump to {s.kind === "worked" ? "experience" : "education"}
                            </button>
                          </div>
                        ))}
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => setCity(null)} className="mt-2 min-h-11 text-sm text-accent-text hover:underline">Show all places</button>
                </>
              ) : (
                <ul className="mt-3 space-y-2">
                  {CITIES.map((c) => (
                    <li key={c.id}>
                      <button type="button" onClick={() => setCity(c.id)} className="min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-left hover:border-accent">
                        <span className="block font-semibold leading-snug">{c.name}</span>
                        <span className="block text-xs text-muted">{placesIn(c.id).map((p) => p.title).join(", ")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          </>
        )}
      </dialog>
    </>
  );
}
