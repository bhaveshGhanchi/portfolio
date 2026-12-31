import { site } from "@/data/site";

export type CityId = "mumbai" | "la" | "bay";

export const CITIES: { id: CityId; name: string; lng: number; lat: number }[] = [
  { id: "mumbai", name: "Mumbai", lng: 72.87, lat: 19.07 },
  { id: "la", name: "Los Angeles", lng: -118.24, lat: 34.05 },
  { id: "bay", name: "SF Bay Area", lng: -122.1, lat: 37.6 },
];

export const anchorId = (kind: "exp" | "edu", name: string) =>
  `${kind}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const cityOf = (location: string): CityId =>
  location.includes("Mumbai") ? "mumbai" : location.includes("Los Angeles") ? "la" : "bay";

// Education entries carry no location in site.ts.
const SCHOOL_CITY: Record<string, CityId> = {
  "University of Southern California": "la",
  "K. J. Somaiya College of Engineering": "mumbai",
};

const plain = (text: string) => text.replaceAll("**", "");

export const STOPS = [
  ...site.experience.map((job) => ({
    id: anchorId("exp", job.org),
    kind: "worked" as const,
    city: cityOf(job.location),
    title: job.org,
    detail: `${job.role} · ${job.period}`,
    story: plain(job.points[0]),
  })),
  ...site.education.map((edu) => ({
    id: anchorId("edu", edu.school),
    kind: "studied" as const,
    city: SCHOOL_CITY[edu.school],
    title: edu.school,
    detail: `${edu.degree} · ${edu.period}`,
    story: `${edu.scale.split(" ")[0]} ${edu.score}.`,
  })),
];

export const cityName = (id: CityId) => CITIES.find((c) => c.id === id)!.name;
export const stopsIn = (id: CityId) => STOPS.filter((s) => s.city === id);

/** A school and a job at the same place are one entry. */
export const placesIn = (id: CityId) =>
  [...new Set(stopsIn(id).map((s) => s.title))].map((title) => {
    const entries = stopsIn(id).filter((s) => s.title === title);
    const kinds = new Set(entries.map((s) => s.kind));
    return { title, entries, kind: kinds.size > 1 ? "studied and worked" : entries[0].kind };
  });
