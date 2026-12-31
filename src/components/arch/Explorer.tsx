"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export type ArchNode = {
  id: string;
  title: string;
  sub: string;
  x: number;
  y: number;
  w: number;
  role: string;
  bullets: string[];
  metric?: string;
};

export type Edge = { id: string; d: string };
export type Step = { caption: string; nodes: string[]; edges: string[] };

type Props = {
  label: string;
  nodes: ArchNode[];
  edges: Edge[];
  steps: Step[];
  step: number;
  onStep: (next: number) => void;
  initial: string;
  height: number;
  extra?: ReactNode;
  actions?: ReactNode;
  below?: ReactNode;
  down?: string;
};

const control =
  "min-h-10 rounded-full border border-white/20 px-4 font-mono text-xs text-white/85 transition hover:border-accent hover:text-white";

export function Explorer({ label, nodes, edges, steps, step, onStep, initial, height, extra, actions, below, down }: Props) {
  const [selected, setSelected] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId();
  const current = steps[step % steps.length];
  const node = nodes.find((n) => n.id === selected) ?? nodes[0];
  const running = playing && visible;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;
    const seen = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !started) {
          started = true;
          setPlaying(!still);
        }
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => onStep((step + 1) % steps.length), 1900);
    return () => clearTimeout(t);
  }, [running, step, steps.length, onStep]);

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl bg-panel text-white lg:grid lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 p-3">
          <button type="button" className={`${control} ${playing ? "" : "border-accent bg-accent text-white"}`} onClick={() => setPlaying(!playing)}>
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className={control}
            onClick={() => {
              setPlaying(false);
              onStep((step + 1) % steps.length);
            }}
          >
            Step
          </button>
          {actions}
          <span className="ml-auto font-mono text-[11px] text-white/55">Simulation</span>
        </div>

        <svg viewBox={`0 0 440 ${height}`} role="group" aria-label={label} className="crosshatch mx-auto block w-full max-w-[680px]">
          {edges.map((e) => {
            const on = current.edges.includes(e.id);
            return (
              <g key={e.id}>
                <path id={`${uid}-${e.id}`} d={e.d} fill="none" stroke={on ? "#ff4b1f" : "#ffffff30"} strokeWidth={on ? 1.8 : 1} className={on ? "flow" : ""} style={{ animationPlayState: running ? "running" : "paused" }} />
                {on && running ? (
                  <circle r="3.5" fill="#ffb199">
                    <animateMotion dur="0.95s" repeatCount="indefinite" begin="indefinite" ref={(a) => (a as SVGAnimationElement | null)?.beginElement()}>
                      <mpath href={`#${uid}-${e.id}`} />
                    </animateMotion>
                  </circle>
                ) : null}
              </g>
            );
          })}
          {extra}
          {nodes.map((n) => {
            const picked = n.id === node.id;
            const active = current.nodes.includes(n.id);
            const dead = down === n.id;
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-pressed={picked}
                aria-label={`${n.title}, ${n.sub}`}
                className="node cursor-pointer"
                opacity={dead ? 0.4 : 1}
                onClick={() => setSelected(n.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(n.id);
                  }
                }}
              >
                <rect x={n.x} y={n.y} width={n.w} height="52" rx="10" fill={picked ? "#3a1b12" : "#232323"} stroke={picked || active ? "#ff4b1f" : "#ffffff30"} strokeWidth={picked ? 2.2 : 1} strokeDasharray={dead ? "4 4" : undefined} />
                <text x={n.x + n.w / 2} y={n.y + 22} textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff">{n.title}</text>
                <text x={n.x + n.w / 2} y={n.y + 39} textAnchor="middle" fontSize="12" fill="#ffffffb0">{n.sub}</text>
              </g>
            );
          })}
        </svg>

        <p className="border-t border-white/10 px-4 py-3 text-sm text-white/80" aria-live={playing ? "off" : "polite"}>
          <span className="mr-2 font-mono text-[11px] text-accent">
            {(step % steps.length) + 1}/{steps.length}
          </span>
          {current.caption}
        </p>
        {below}
      </div>

      <aside className="border-t border-white/10 p-5 lg:border-t-0 lg:border-l" aria-label={`${node.title} details`}>
        <p className="font-mono text-[10px] tracking-widest text-accent">SELECTED NODE</p>
        <h4 className="font-display mt-2 text-xl font-bold">{node.title}</h4>
        <p className="mt-1 text-sm text-white/65">{node.role}</p>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-white/80">
          {node.bullets.map((b) => (
            <li key={b} className="border-t border-white/10 pt-2.5">{b}</li>
          ))}
        </ul>
        {node.metric ? <p className="mt-4 rounded-lg bg-accent/15 px-3 py-2 font-mono text-xs text-[#ffb199]">{node.metric}</p> : null}
        <p className="mt-4 text-xs text-white/55">Click any box in the diagram to inspect it.</p>
      </aside>
    </div>
  );
}
