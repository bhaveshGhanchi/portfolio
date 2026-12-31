"use client";

import { useState } from "react";
import { Explorer, type ArchNode, type Edge, type Step } from "./Explorer";

const nodes: ArchNode[] = [
  { id: "agent", title: "Agent", sub: "tool calls", x: 4, y: 40, w: 90, role: "Claude Code, Cursor, Codex, or any agent.", bullets: ["Makes tool calls, sends prompts, hands off to other agents.", "CLI hooks capture activity, with local spooling and retries.", "An MCP server offers the same ingest with validated schemas."] },
  { id: "events", title: "Events", sub: "BackendEvent", x: 119, y: 40, w: 90, role: "Every call becomes one structured record.", bullets: ["Path, method, status code, latency, and outcome.", "Session, run, handoff, and attempt IDs link related calls.", "OpenTelemetry trace and span IDs are stored on each event."] },
  { id: "brain", title: "Brain", sub: "ingest service", x: 234, y: 40, w: 90, role: "Django service that validates and stores events.", bullets: ["Queues events in Redis; Celery workers write to PostgreSQL.", "Rebuilds the lineage of a multi-agent run."], metric: "149 ms p95, 10 agents, 800 sessions (load test)" },
  { id: "dashboard", title: "Dashboard", sub: "React", x: 349, y: 40, w: 88, role: "Where a team reads what happened.", bullets: ["Session logs and run swimlanes.", "Latency, failures, and token analytics."] },
];

const edges: Edge[] = [
  { id: "a", d: "M94 66H119" },
  { id: "b", d: "M209 66H234" },
  { id: "c", d: "M324 66H349" },
];

const steps: Step[] = [
  { caption: "An agent calls a tool.", nodes: ["agent"], edges: [] },
  { caption: "A hook turns the call into a structured event.", nodes: ["agent", "events"], edges: ["a"] },
  { caption: "Brain validates it, queues it, and stores it.", nodes: ["events", "brain"], edges: ["b"] },
  { caption: "The dashboard rebuilds the run, including failures and retries.", nodes: ["brain", "dashboard"], edges: ["c"] },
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
      label="OTAS architecture: agent, events, Brain service, and dashboard"
      nodes={nodes}
      edges={edges}
      steps={steps}
      step={step}
      onStep={setStep}
      initial="events"
      height={132}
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
