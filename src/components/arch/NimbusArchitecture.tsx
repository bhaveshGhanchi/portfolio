"use client";

import { useState } from "react";
import { Explorer, type ArchNode, type Edge, type Step } from "./Explorer";

const NAMES = ["A", "B", "C"];
const X = [8, 164, 320];

const edges: Edge[] = [
  ...[0, 1, 2].map((i) => ({ id: `client${i}`, d: `M220 62L${X[i] + 56} 120` })),
  { id: "r0-1", d: "M120 146H164" },
  { id: "r1-0", d: "M164 146H120" },
  { id: "r1-2", d: "M276 146H320" },
  { id: "r2-1", d: "M320 146H276" },
  { id: "r0-2", d: "M64 172C110 215 330 215 376 172" },
  { id: "r2-0", d: "M376 172C330 215 110 215 64 172" },
];

type Mode = "write" | "failover" | "restart";
type Cluster = { leader: number; down: number | null; mode: Mode; step: number };

function script({ leader, down, mode }: Cluster): Step[] {
  const id = (i: number) => `n${i}`;
  const peers = [0, 1, 2].filter((i) => i !== leader && i !== down);
  const links = peers.map((i) => `r${leader}-${i}`);
  if (mode === "failover") {
    return [
      { caption: `Node ${NAMES[down!]} stops. The others stop receiving its heartbeat.`, nodes: ["failover"], edges: [] },
      { caption: `Node ${NAMES[leader]} times out first and asks for votes.`, nodes: [id(leader)], edges: links },
      { caption: `Two of three agree. Node ${NAMES[leader]} is the new leader.`, nodes: [id(leader), "failover"], edges: links },
    ];
  }
  if (mode === "restart") {
    return [
      { caption: "The stopped node restarts from its disk snapshot and follows the current leader.", nodes: [id(leader), ...peers.map(id)], edges: links },
      { caption: "It does not replay writes it missed. This is not a full Raft log.", nodes: peers.map(id), edges: [] },
    ];
  }
  return [
    { caption: `The client writes a key to the leader, node ${NAMES[leader]}.`, nodes: ["client", id(leader)], edges: [`client${leader}`] },
    { caption: "The leader copies the write to the followers in parallel.", nodes: peers.map(id), edges: links },
    { caption: `${peers.length + 1} of 3 nodes have it, which is a majority.`, nodes: ["commit", id(leader)], edges: peers.map((i) => `r${i}-${leader}`) },
    { caption: "The leader commits, saves a snapshot, and answers the client.", nodes: ["commit", "client"], edges: [`client${leader}`] },
  ];
}

export function NimbusArchitecture() {
  const [cluster, setCluster] = useState<Cluster>({ leader: 0, down: null, mode: "write", step: 0 });
  const [setStep] = useState(() => (step: number) => setCluster((c) => ({ ...c, step })));
  const { leader, down, mode } = cluster;
  // Until the vote finishes there is no leader.
  const electing = mode === "failover" && cluster.step < 2;

  const nodes: ArchNode[] = [
    { id: "client", title: "Client", sub: "put, get, delete", x: 164, y: 10, w: 112, role: "Talks to the cluster over HTTP.", bullets: ["Writes must go to the leader.", "A follower redirects the client to the leader."] },
    ...[0, 1, 2].map((i) => {
      const role = down === i ? "stopped" : leader !== i ? "follower" : electing ? "candidate" : "leader";
      return {
        id: `n${i}`,
        title: `Node ${NAMES[i]}`,
        sub: role,
        x: X[i],
        y: 120,
        w: 112,
        role: role === "leader" ? "Accepts writes and sends heartbeats." : role === "candidate" ? "Asking the others for their votes." : role === "follower" ? "Applies the leader's writes and votes in elections." : "Offline. Still counted as a voter.",
        bullets:
          role === "leader"
            ? ["Replicates each write to peers in parallel.", "Commits only after a majority acknowledges.", "If it fails, the followers elect a new leader."]
            : role === "follower" || role === "candidate"
              ? ["Starts an election if heartbeats stop.", "If it fails, the other two still form a majority."]
              : ["The other two nodes can still elect a leader and accept writes.", "On restart it loads its snapshot and rejoins."],
      };
    }),
    { id: "commit", title: "Majority commit", sub: "2 of 3", x: 60, y: 224, w: 140, role: "A write succeeds only with a majority.", bullets: ["With three nodes, one can fail and writes continue.", "Without a majority the write is rejected.", "Deletes are stored as tombstones."] },
    { id: "failover", title: "Failover", sub: "new election", x: 240, y: 224, w: 140, role: "Replacing a failed leader.", bullets: ["A follower that misses heartbeats starts an election.", "Measured with an 80 to 160 ms election timeout. The default is 800 to 1500 ms."], metric: "~100 ms median failover, local 3-node tests" },
  ];

  const button = "min-h-10 rounded-full border border-line bg-surface px-4 font-mono text-xs text-ink transition enabled:hover:border-accent disabled:opacity-35";

  return (
    <Explorer
      label="NimbusKV architecture: a client and three nodes with one leader"
      nodes={nodes}
      edges={edges.filter((e) => down === null || !(e.id === `client${down}` || (e.id.startsWith("r") && e.id.slice(1).split("-").includes(String(down)))))}
      steps={script(cluster)}
      step={cluster.step}
      onStep={setStep}
      initial="n0"
      height={286}
      down={down === null ? undefined : `n${down}`}
      actions={
        <>
          <button type="button" className={button} onClick={() => setCluster((c) => ({ ...c, mode: "write", step: 0 }))}>
            Write key
          </button>
          <button type="button" className={button} disabled={down !== null} onClick={() => setCluster((c) => ({ down: c.leader, leader: (c.leader + 1) % 3, mode: "failover", step: 0 }))}>
            Kill leader
          </button>
          <button type="button" className={button} disabled={down === null} onClick={() => setCluster((c) => ({ ...c, down: null, mode: "restart", step: 0 }))}>
            Restart
          </button>
        </>
      }
    />
  );
}
