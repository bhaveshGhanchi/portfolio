export type Project = {
  slug: string;
  name: string;
  summary: string;
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  externalUrl?: string;
  featured?: boolean;
  role?: string;
  highlights?: string[];
  metric?: { label: string; value: string };
  result?: string;
  note?: string;
};

export const featuredProject: Project = {
  slug: "otas",
  name: "OTAS",
  summary:
    "Observability for agentic AI systems: prompts, tool calls, latency, outcomes, and execution lineage across multi-agent runs, handoffs, retries, and failures.",
  stack: [
    "Python",
    "Django",
    "PostgreSQL",
    "Redis",
    "Celery",
    "OpenTelemetry",
    "MCP",
    "Docker",
  ],
  repoUrl: "https://github.com/bhaveshGhanchi/otas",
  featured: true,
  role: "Personal fork of Anirudh-RV/otas. My work: OpenTelemetry tracing, canonical events, MCP ingestion, CLI hooks.",
  highlights: [
    "Co-engineered an observability and monitoring platform for agentic AI systems, capturing prompts, tool calls, latency, and outcomes while reconstructing execution lineage across multi-agent runs, handoffs, retries, and failures.",
    "Built OpenTelemetry tracing and a Pydantic-validated MCP ingestion server with CLI hooks for Claude Code, Cursor, and Codex.",
    "Load-tested 10 concurrent agents across 800 sessions at 149 ms p95 latency.",
  ],
  metric: { label: "p95 latency", value: "149 ms" },
};

export const projects: Project[] = [
  {
    slug: "leap",
    name: "LEAP",
    summary:
      "TCP-style reliable transport over UDP in Java. Sliding window, fast retransmission, congestion control, adaptive timeout, and SHA-256 integrity checks.",
    result: "46.2 MB/s at 0% loss; 88.8% efficiency at 10% loss.",
    stack: ["Java", "UDP", "Maven"],
    repoUrl: "https://github.com/bhaveshGhanchi/leap",
  },
  {
    slug: "nimbuskv",
    name: "NimbusKV",
    summary:
      "Replicated key-value store in Go, standard library only. Raft-style leader election, majority writes, dynamic membership, and crash-safe persistence.",
    result: "~100 ms median failover in local 3-node tests.",
    stack: ["Go", "HTTP", "Docker Compose", "Raft"],
    repoUrl: "https://github.com/bhaveshGhanchi/NimbusKV",
  },
  {
    slug: "otas",
    name: "OTAS",
    summary: featuredProject.summary,
    note: featuredProject.role,
    result: "149 ms p95 latency with 10 concurrent agents across 800 sessions.",
    stack: ["Python", "Django", "OpenTelemetry", "PostgreSQL", "MCP"],
    repoUrl: featuredProject.repoUrl,
  },
  {
    slug: "preploop",
    name: "PrepLoop",
    summary:
      "Interview prep workspace for coding practice, system design, and behavioral stories, with cross-device sync and offline caching.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Vercel"],
    repoUrl: "https://github.com/bhaveshGhanchi/PrepLoop",
    liveUrl: "https://prep-loop-two.vercel.app",
  },
  {
    slug: "biomedical-rag",
    name: "Biomedical RAG",
    summary:
      "Biomedical question-answering with MiniLM embeddings, FAISS retrieval, and QLoRA-tuned Mistral-7B.",
    result: "0.88–0.90 BERTScore F1 on MedQuAD.",
    stack: ["PyTorch", "FAISS", "QLoRA", "Mistral-7B"],
    externalUrl: "https://arxiv.org/abs/2509.05505",
  },
];
