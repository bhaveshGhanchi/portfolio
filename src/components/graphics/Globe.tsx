"use client";

import { useEffect, useRef } from "react";
import { LAND } from "@/data/land";

const RAD = Math.PI / 180;
const ACCENT = "#ff4b1f";

type Vec = [number, number, number];

const toVec = (lng: number, lat: number): Vec => [
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
];

const DOTS = LAND.map(([lng, lat]) => toVec(lng, lat));
const NODES = (
  [[-122, 37], [-74, 41], [0, 51], [19, 50], [31, 30], [73, 19], [104, 1], [139, 36], [-46, -23], [18, -34], [151, -34], [37, 56]] as const
).map(([lng, lat]) => toVec(lng, lat));
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 11], [2, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 8], [8, 9], [9, 4], [6, 10]];

export function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    let frame = 0;
    let visible = true;
    const home = 88 * RAD;
    let spin = home;
    let clock = 0;
    let last = 0;

    const tilt = 18 * RAD;
    const project = ([x, y, z]: Vec, r: number) => {
      const x1 = x * Math.cos(spin) + z * Math.sin(spin);
      const z1 = z * Math.cos(spin) - x * Math.sin(spin);
      const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
      return { x: size / 2 + x1 * r, y: size / 2 - y1 * r, z: z2 };
    };

    const dot = (x: number, y: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      const r = size * 0.47;
      ctx.clearRect(0, 0, size, size);

      for (const v of DOTS) {
        const p = project(v, r);
        if (p.z < 0) continue;
        dot(p.x, p.y, size * 0.0022, `rgba(22,22,22,${0.2 + p.z * 0.65})`);
      }

      for (const [index, [a, b]] of LINKS.entries()) {
        const arc = (t: number) => {
          const m = NODES[a].map((c, k) => c * (1 - t) + NODES[b][k] * t) as Vec;
          const len = Math.hypot(...m);
          return project(m.map((c) => c / len) as Vec, r * (1 + 0.05 * Math.sin(Math.PI * t)));
        };
        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i <= 24; i++) {
          const p = arc(i / 24);
          if (p.z < 0) drawing = false;
          else if (drawing) ctx.lineTo(p.x, p.y);
          else {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          }
        }
        ctx.strokeStyle = "rgba(255,75,31,0.45)";
        ctx.stroke();
        const packet = arc((clock * 0.00025 + index * 0.37) % 1);
        if (packet.z > 0) dot(packet.x, packet.y, size * 0.009, ACCENT);
      }

      for (const v of NODES) {
        const p = project(v, r);
        if (p.z < 0) continue;
        dot(p.x, p.y, size * 0.016, "rgba(255,75,31,0.16)");
        dot(p.x, p.y, size * 0.007, ACCENT);
      }
    };

    const tick = (now: number) => {
      if (last) clock += Math.min(now - last, 50);
      // Sway around the Americas instead of spinning away from them.
      spin = home + Math.sin(clock * 0.00012) * 18 * RAD;
      last = now;
      if (visible) draw();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      size = entry.contentRect.width;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = canvas.height = size * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(canvas);
    if (!still) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="aspect-square w-full" />;
}
