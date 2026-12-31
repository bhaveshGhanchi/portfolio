export type Project = {
  slug: "leap" | "nimbuskv" | "otas" | "preploop" | "earthquakemap";
  name: string;
  tagline: string;
  summary: string;
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
  metric?: { value: string; label: string };
  note?: string;
  comingSoon?: boolean;
  eyebrow: string;
};

export const projects: Project[] = [
  {
    slug: "leap",
    eyebrow: "Networking",
    name: "LEAP",
    tagline: "UDP is fast but unreliable. LEAP adds TCP-style reliability from scratch.",
    summary:
      "TCP-style reliable transport in Java with a sliding window, fast retransmission, congestion control, adaptive timeout, and SHA-256 integrity checks.",
    stack: ["Java", "UDP", "Maven"],
    repoUrl: "https://github.com/bhaveshGhanchi/leap",
    metric: { value: "46.2 MB/s", label: "at 0% loss, 88.8% efficiency at 10% loss" },
  },
  {
    slug: "nimbuskv",
    eyebrow: "Distributed systems",
    name: "NimbusKV",
    tagline: "When one database node fails, data and writes have to survive.",
    summary:
      "Written in Go with the standard library only. Raft-style leader election, majority writes, dynamic membership, and crash-safe persistence.",
    stack: ["Go", "HTTP", "Docker Compose", "Raft"],
    repoUrl: "https://github.com/bhaveshGhanchi/NimbusKV",
    metric: { value: "~100 ms", label: "median failover in local 3-node tests" },
  },
  {
    slug: "preploop",
    eyebrow: "Live product",
    name: "PrepLoop",
    tagline: "Interview prep is scattered. PrepLoop keeps one approach-first practice loop.",
    summary:
      "Coding practice, system design, and behavioral stories, with cross-device sync and offline caching.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Vercel"],
    repoUrl: "https://github.com/bhaveshGhanchi/PrepLoop",
    liveUrl: "https://prep-loop-two.vercel.app",
  },
  {
    slug: "otas",
    eyebrow: "Observability · personal fork of Anirudh-RV/otas",
    name: "OTAS",
    tagline: "Agents call tools, fail, retry, and hand off. Teams need to see what happened.",
    summary:
      "Captures prompts, tool calls, latency, outcomes, and execution lineage across multi-agent runs, handoffs, retries, and failures.",
    note: "My work in this fork: OpenTelemetry tracing, canonical events, MCP ingestion, CLI hooks.",
    stack: ["Python", "Django", "OpenTelemetry", "PostgreSQL", "MCP"],
    repoUrl: "https://github.com/bhaveshGhanchi/otas",
    metric: { value: "149 ms", label: "p95 latency with 10 concurrent agents across 800 sessions" },
  },
  {
    slug: "earthquakemap",
    eyebrow: "In development",
    name: "EarthQuakeMap",
    tagline: "California public data exists, but it is scattered across agencies.",
    summary:
      "Earthquake history since 1996 by hexagon, plus live incidents, cameras, closures, and wildfires from government feeds.",
    stack: ["Next.js", "MapLibre", "H3"],
    comingSoon: true,
  },
];
