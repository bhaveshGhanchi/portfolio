"use client";

import { useState } from "react";
import { Explorer, type ArchNode, type Edge, type Step } from "./Explorer";

const nodes: ArchNode[] = [
  { id: "agent", title: "AI agent", sub: "tool calls", x: 8, y: 16, w: 124, role: "Claude Code, Cursor, Codex, or any agent.", bullets: ["Makes tool calls, sends prompts, hands off to other agents, and retries."] },
  { id: "cli", title: "OTAS CLI", sub: "hooks + spool", x: 158, y: 16, w: 124, role: "Hooks capture each call on the client.", bullets: ["Events are spooled locally and retried if delivery fails.", "An MCP server offers the same ingest with validated schemas."] },
  { id: "gateway", title: "Gateway", sub: "Caddy", x: 308, y: 16, w: 124, role: "Reverse proxy in the demo deployment.", bullets: ["Routes user, project, and agent requests to UASAM.", "Routes event and query requests to Brain."] },
  { id: "uasam", title: "UASAM", sub: "identity", x: 8, y: 116, w: 124, role: "Control plane for identity, built with Django.", bullets: ["Users, projects, agents, runs, and handoffs.", "Issues hashed API keys and session JWTs.", "Brain calls it to verify keys."] },
  { id: "brain", title: "Brain", sub: "events", x: 158, y: 116, w: 124, role: "Data plane: validates events and answers queries.", bullets: ["Checks agent keys and session tokens before accepting events.", "Serves analytics, run events, summaries, and critical path."], metric: "149 ms p95, 10 agents, 800 sessions (load test)" },
  { id: "dashboard", title: "Dashboard", sub: "React", x: 308, y: 116, w: 124, role: "Where a team reads what happened.", bullets: ["Session logs and run swimlanes.", "Latency, failures, and token analytics."] },
  { id: "uasamdb", title: "uasam_db", sub: "Postgres", x: 8, y: 216, w: 124, role: "Identity data.", bullets: ["Users, projects, agents, and keys."] },
  { id: "queue", title: "Redis", sub: "Celery queue", x: 158, y: 216, w: 124, role: "Buffers accepted events.", bullets: ["Celery workers persist them asynchronously.", "Transient database failures are retried."] },
  { id: "braindb", title: "braindb", sub: "Postgres", x: 308, y: 216, w: 124, role: "Event data.", bullets: ["Durable events, linked by session, run, and attempt.", "OpenTelemetry trace and span IDs are stored on each event."] },
];

const edges: Edge[] = [
  { id: "hook", d: "M132 42H158" },
  { id: "send", d: "M282 42H308" },
  { id: "toBrain", d: "M340 68C330 96 270 90 240 116" },
  { id: "toUasam", d: "M320 68C270 108 140 78 90 116" },
  { id: "verify", d: "M158 142H132" },
  { id: "identity", d: "M70 168V216" },
  { id: "enqueue", d: "M220 168V216" },
  { id: "persist", d: "M282 242H308" },
  { id: "query", d: "M308 142H282" },
];

const steps: Step[] = [
  { caption: "A project and agent are registered in UASAM, which issues keys.", nodes: ["gateway", "uasam", "uasamdb"], edges: ["toUasam", "identity"] },
  { caption: "An agent calls a tool, and a CLI hook captures it.", nodes: ["agent", "cli"], edges: ["hook"] },
  { caption: "The event goes through the gateway to Brain.", nodes: ["cli", "gateway", "brain"], edges: ["send", "toBrain"] },
  { caption: "Brain verifies the key with UASAM.", nodes: ["brain", "uasam"], edges: ["verify"] },
  { caption: "Accepted events are queued in Redis.", nodes: ["brain", "queue"], edges: ["enqueue"] },
  { caption: "A Celery worker writes them to Postgres.", nodes: ["queue", "braindb"], edges: ["persist"] },
  { caption: "The dashboard queries Brain and rebuilds the run.", nodes: ["dashboard", "brain"], edges: ["query"] },
];

const rows = [
  { path: "/tools/search", status: 200, ms: 84, attempt: 1 },
  { path: "/tools/fetch", status: 500, ms: 212, attempt: 1 },
  { path: "/tools/fetch", status: 200, ms: 131, attempt: 2 },
  { path: "/handoff/review", status: 200, ms: 62, attempt: 1 },
];

export function OtasArchitecture() {
  const [step, setStep] = useState(0);
  return (
    <Explorer
      label="OTAS architecture: agent, CLI, gateway, UASAM identity service, Brain event service, queue, databases, and dashboard"
      nodes={nodes}
      edges={edges}
      steps={steps}
      step={step}
      onStep={setStep}
      initial="uasam"
      height={284}
      below={
        <div className="border-t border-white/10 px-4 py-3">
          <p className="font-mono text-[10px] tracking-widest text-white/55">SIMULATED TRACE (SAMPLE DATA)</p>
          <table className="mt-2 w-full text-left font-mono text-[11px]">
            <thead className="text-white/45">
              <tr>
                <th className="py-1 font-normal">path</th>
                <th className="font-normal">status</th>
                <th className="font-normal">latency</th>
                <th className="font-normal">attempt</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={`border-t border-white/10 transition-opacity ${i <= step ? "opacity-100" : "opacity-15"}`}>
                  <td className="py-1.5">{r.path}</td>
                  <td className={r.status >= 500 ? "text-accent" : "text-[#6fd0a8]"}>{r.status}</td>
                  <td>{r.ms} ms</td>
                  <td>{r.attempt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    />
  );
}
