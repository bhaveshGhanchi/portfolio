export const site = {
  name: "Bhavesh Ghanchi",
  location: "SF Bay Area",
  role: ["Network and", "distributed systems"],
  intro:
    "USC MS CS '26. I build systems that have to keep working when packets drop, machines fail, and agents do unexpected things.",
  email: "bhaveshghanchi27@gmail.com",
  github: "https://github.com/bhaveshGhanchi",
  linkedin: "https://www.linkedin.com/in/bhaveshghanchi",
  resumeUrl: "/BhaveshGhanchi_Resume.pdf",
  proof: [
    { value: "46.2 MB/s", label: "LEAP, 0% loss, local benchmark" },
    { value: "~100 ms", label: "NimbusKV failover, local tests" },
    { value: "149 ms", label: "OTAS p95, load test" },
  ],
  nav: [
    { label: "Work", href: "#work" },
    { label: "Experience", href: "#experience" },
    { label: "Publication", href: "#publications" },
    { label: "Skills", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ],
  experience: [
    {
      role: "Software Engineer Intern, Co-Lead of Multiplayer Core Gameplay",
      org: "Easley-Dunn Productions",
      period: "Jul 2026 to Jan 2027",
      location: "SF Bay Area",
      stat: { value: "67%", label: "fewer transform updates" },
      points: [
        "Built a reusable C# vehicle framework unifying Robot, Car, and Plane handling across **6 tracks**.",
        "Fixed a client-server tick mismatch and rebuilt **6-player** state sync, cutting transform updates **67%**.",
      ],
    },
    {
      role: "Software Developer Intern",
      org: "Streets Are For Everyone (SAFE)",
      period: "Jun 2025 to Aug 2025",
      location: "Los Angeles, CA",
      stat: { value: "1,248", label: "routable segments" },
      points: [
        "Turned **497** GIS features into **1,248** routable segments with a React, Node.js, and Python pipeline.",
        "Launched an LLM-assisted route planner for a **60-cyclist** beta, grounded in GIS data.",
      ],
    },
    {
      role: "Full-Stack Intern",
      org: "Colgate-Palmolive",
      period: "Jan 2024 to Jun 2024",
      location: "Mumbai, India",
      stat: { value: "100k+", label: "visits on launch day" },
      points: [
        "Built a React design system of **25+** components, used across **7** international markets.",
        "Automated CI/CD for a **100,000+** visit launch and cut peak API latency **25%** with Redis.",
      ],
    },
    {
      role: "Research Intern",
      org: "K. J. Somaiya College of Engineering",
      period: "Mar 2023 to May 2023",
      location: "Mumbai, India",
      stat: { value: "89%", label: "F1 score" },
      points: [
        "Processed **5,000+** healthcare documents in a Python clinical NLP pipeline.",
        "Fine-tuned BERT with SciSpacy across **12** categories, reaching **89%** F1.",
      ],
    },
    {
      role: "Backend Developer Intern",
      org: "SayHey",
      period: "Jun 2022 to Aug 2022",
      location: "Mumbai, India",
      stat: { value: "30%", label: "lower booking latency" },
      points: [
        "Owned booking backend services for **5,000+** users at **99%+** uptime.",
        "Profiled REST APIs for **500+** concurrent sessions, cutting booking latency **30%**.",
      ],
    },
  ],
  education: [
    {
      school: "University of Southern California",
      degree: "M.S. Computer Science",
      score: "3.83",
      scale: "GPA out of 4.00",
      period: "May 2026",
    },
    {
      school: "K. J. Somaiya College of Engineering",
      degree: "B.Tech Computer Engineering",
      score: "9.64",
      scale: "CGPA out of 10",
      period: "Jun 2024",
    },
  ],
  publications: [
    {
      title: "Biomedical Literature Q&A System Using RAG",
      authors: "M. Garg, L. Wang, B. Ghanchi, et al.",
      venue: "Preprint, arXiv:2509.05505, Sep 2025",
      url: "https://arxiv.org/abs/2509.05505",
      stat: { value: "0.88 to 0.90", label: "BERTScore F1 on MedQuAD" },
      summary:
        "Co-developed a biomedical RAG question-answering system using MiniLM embeddings, top-5 FAISS retrieval, and QLoRA-tuned Mistral-7B on MedQuAD, achieving 0.88 to 0.90 BERTScore F1.",
    },
  ],
  skills: {
    Systems: ["Distributed systems", "Networking (TCP/UDP/HTTP)", "Replication and consensus", "Concurrency", "Linux"],
    Languages: ["Go", "Java", "Python", "C#", "TypeScript", "SQL"],
    "Backend and observability": ["Django", "FastAPI", "Node.js", "PostgreSQL", "Redis", "Docker", "OpenTelemetry"],
    "AI and ML": ["PyTorch", "RAG", "MCP"],
  },
} as const;
