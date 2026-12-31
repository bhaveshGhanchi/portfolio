export const site = {
  name: "Bhavesh Ghanchi",
  shortName: "BG",
  title: "Network and distributed systems",
  location: "SF Bay Area",
  tagline:
    "USC MS CS '26. I build systems that have to keep working when packets drop, machines fail, and agents do unexpected things.",
  email: "bhaveshghanchi27@gmail.com",
  phone: "(323) 815-2582",
  github: "https://github.com/bhaveshGhanchi",
  linkedin: "https://www.linkedin.com/in/bhaveshghanchi",
  resumeUrl: "/BhaveshGhanchi_Resume.pdf",
  education: [
    {
      school: "University of Southern California",
      degree: "M.S. Computer Science",
      detail: "GPA 3.83/4.00 · May 2026",
      location: "Los Angeles, CA",
      coursework: "",
    },
    {
      school: "K. J. Somaiya College of Engineering",
      degree: "B.Tech Computer Engineering",
      detail: "CGPA 9.64/10 · Jun 2024",
      location: "Mumbai, India",
      coursework: "",
    },
  ],
  experience: [
    {
      role: "Core Gameplay Lead",
      org: "Easley-Dunn Robot Race",
      period: "2026 – Jan 2027",
      location: "SF Bay Area",
      stack: "C#, vehicle simulation, multiplayer sync",
      points: [
        "Architected a reusable C# vehicle-simulation and state-machine framework that unified Robot, Car, and Plane handling while centralizing physics tuning, transformations, drifting, combat, and recovery across 6 tracks.",
        "Profiled the multiplayer networking layer to root-cause a client-server tick mismatch, then rebuilt fault-tolerant state sync for 6-player races, delivering 67% fewer transform updates at 10 Hz against a 30 Hz tick with connectivity recovery.",
        "Led handoff planning, code documentation, and transition to next Core Gameplay lead before January 31, 2027 end date.",
      ],
    },
    {
      role: "Software Developer Intern",
      org: "Streets Are For Everyone (SAFE)",
      period: "Jun 2025 – Aug 2025",
      location: "Los Angeles, CA",
      stack: "React, Node.js, Python, GIS, LLM",
      points: [
        "Architected a geospatial intelligence platform using React, Node.js, and Python, designing an ETL and graph-construction pipeline that converted 497 GIS features into 1,248 routable segments, increasing routing granularity by 151% with 100% coverage.",
        "Launched an LLM-assisted route planner for a 60-cyclist beta, extracting safety preferences from natural-language requests, grounding recommendations in GIS data, and iterating on rider feedback before wider rollout.",
      ],
    },
    {
      role: "Full-Stack Intern",
      org: "Colgate-Palmolive",
      period: "Jan 2024 – Jun 2024",
      location: "Mumbai, India",
      stack: "React, TypeScript, Redis, SQL, CI/CD",
      points: [
        "Built a scalable React and TypeScript design system with 25+ reusable components, still in production on the Hill's Pet Hub, standardizing component architecture and frontend delivery across 7 international markets.",
        "Automated multi-environment CI/CD releases, improving reliability for a launch drawing 100,000+ visits and 20,000 unique logins on day one, then cut peak API latency 25% by profiling slow queries and adding Redis caching.",
      ],
    },
    {
      role: "Research Intern",
      org: "K. J. Somaiya College of Engineering",
      period: "Mar 2023 – May 2023",
      location: "Mumbai, India",
      stack: "Python, BERT, SciSpacy, NLP",
      points: [
        "Built a Python clinical NLP pipeline processing 5,000+ healthcare documents, fine-tuning BERT with SciSpacy to extract medical entities and classify content across 12 categories, achieving an 89% F1 score.",
      ],
    },
  ],
  publications: [
    {
      title: "Biomedical Literature Q&A System Using RAG",
      authors: "M. Garg, L. Wang, B. Ghanchi, et al.",
      venue: "arXiv:2509.05505, Sep 2025",
      url: "https://arxiv.org/abs/2509.05505",
      summary:
        "Co-developed a biomedical RAG question-answering system using MiniLM embeddings, top-5 FAISS retrieval, and QLoRA-tuned Mistral-7B on MedQuAD, achieving 0.88–0.90 BERTScore F1.",
    },
  ],
  skills: {
    Languages: ["Java", "Python", "Go", "TypeScript", "C#", "SQL"],
    Systems: ["Networking TCP/UDP/HTTP", "Distributed systems", "Replication and consensus", "Concurrency", "Linux"],
    Backend: ["Django", "FastAPI", "Node.js", "Express", "REST APIs", "PostgreSQL", "Redis", "Celery", "Docker"],
    Observability: ["OpenTelemetry", "Prometheus", "Grafana", "Tracing", "Metrics", "MCP"],
    "AI/ML": ["PyTorch", "RAG", "Embeddings", "FAISS", "QLoRA", "Hugging Face", "LLM agents"],
    Frontend: ["React", "Next.js", "TypeScript"],
  },
  nav: [
    { label: "Projects", href: "#projects" },
    { label: "OTAS", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],
} as const;
