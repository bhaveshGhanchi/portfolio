"use client";

import { useState } from "react";
import { Explorer, type ArchNode, type Edge, type Step } from "./Explorer";

const nodes: ArchNode[] = [
  { id: "sender", title: "Sender", sub: "chunks the file", x: 8, y: 40, w: 112, role: "Splits the file into numbered packets.", bullets: ["1024-byte chunks by default.", "Each packet carries a sequence number and a CRC32 checksum.", "Hashes the whole file with SHA-256 before sending."] },
  { id: "window", title: "Sliding window", sub: "limits in flight", x: 8, y: 138, w: 112, role: "Controls how much is unacknowledged at once.", bullets: ["Default window of 5 packets, configurable.", "Tahoe congestion control: slow start, then additive increase.", "Retransmit timeout adapts to measured round-trip time."] },
  { id: "network", title: "UDP network", sub: "loss, reorder", x: 164, y: 40, w: 112, role: "UDP gives no delivery or ordering guarantee.", bullets: ["Packets can be dropped, delayed, or reordered.", "The benchmark simulates loss to test recovery."], metric: "88.8% efficiency at 10% loss" },
  { id: "receiver", title: "Receiver", sub: "reorder buffer", x: 320, y: 40, w: 112, role: "Puts packets back in order.", bullets: ["Drops packets that fail the CRC32 check.", "Buffers out-of-order packets.", "Replies with a cumulative ACK: the next packet it needs."] },
  { id: "ack", title: "ACK", sub: "3 duplicates", x: 164, y: 138, w: 112, role: "How the sender learns something is missing.", bullets: ["Three duplicate ACKs trigger a fast retransmit.", "Only the missing packet is sent again, without waiting for a timeout."] },
  { id: "sha", title: "SHA-256", sub: "verify file", x: 320, y: 138, w: 112, role: "Final end-to-end integrity check.", bullets: ["The sender includes the file hash in the final packet.", "The receiver compares it with the hash of what it assembled."], metric: "46.2 MB/s at 0% loss" },
];

const edges: Edge[] = [
  { id: "fill", d: "M64 92V138" },
  { id: "send", d: "M120 150L164 80" },
  { id: "deliver", d: "M276 66H320" },
  { id: "ackBack", d: "M330 92L276 150" },
  { id: "ackIn", d: "M164 164H120" },
  { id: "verify", d: "M376 92V138" },
];

// Each step: caption, active boxes and lines, then the state of packets 1 to 7.
type State = "waiting" | "flying" | "lost" | "received" | "acked";
const run: (Step & { packets: State[] })[] = [
  { caption: "The window fills: packets 1 to 5 are sent without waiting.", nodes: ["sender", "window"], edges: ["fill", "send"], packets: ["flying", "flying", "flying", "flying", "flying", "waiting", "waiting"] },
  { caption: "Packet 2 is dropped in the network.", nodes: ["network"], edges: ["send", "deliver"], packets: ["received", "lost", "received", "received", "received", "waiting", "waiting"] },
  { caption: "Packets 3, 4, and 5 arrive. Each time the receiver repeats: send me 2.", nodes: ["receiver", "ack"], edges: ["ackBack", "ackIn"], packets: ["acked", "lost", "received", "received", "received", "waiting", "waiting"] },
  { caption: "Three duplicate ACKs: only packet 2 is retransmitted.", nodes: ["ack", "window"], edges: ["send", "deliver"], packets: ["acked", "flying", "received", "received", "received", "waiting", "waiting"] },
  { caption: "A cumulative ACK covers 2 to 5, and the window slides forward.", nodes: ["window", "ack"], edges: ["ackBack", "ackIn", "fill"], packets: ["acked", "acked", "acked", "acked", "acked", "flying", "flying"] },
  { caption: "The file is complete and its SHA-256 hash matches.", nodes: ["receiver", "sha"], edges: ["verify"], packets: ["acked", "acked", "acked", "acked", "acked", "acked", "acked"] },
];

const fill: Record<State, string> = { waiting: "#ece8df", flying: "#ff4b1f", lost: "#ffffff", received: "#a49d90", acked: "#0f766e" };

export function LeapArchitecture() {
  const [step, setStep] = useState(0);
  return (
    <Explorer
      label="LEAP architecture: sender, sliding window, UDP network, receiver, ACK, and SHA-256 check"
      nodes={nodes}
      edges={edges}
      steps={run}
      step={step}
      onStep={setStep}
      initial="network"
      height={270}
      extra={
        <g aria-hidden>
          <text x="8" y="222" fontSize="11" fill="#5f5b54">Packets: orange in flight, grey buffered, green acknowledged, dashed lost</text>
          {run[step].packets.map((state, i) => (
            <g key={i}>
              <rect x={8 + i * 62} y="232" width="52" height="28" rx="6" fill={fill[state]} stroke={state === "lost" ? "#ff4b1f" : "none"} strokeDasharray="4 3" />
              <text x={34 + i * 62} y="251" textAnchor="middle" fontSize="12" fill={state === "waiting" || state === "lost" ? "#161616" : "#fff"}>{i + 1}</text>
            </g>
          ))}
        </g>
      }
    />
  );
}
