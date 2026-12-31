"use client";

import { useEffect, useRef } from "react";
import { CITIES, placesIn, stopsIn, type CityId } from "@/data/journey";
import { HEXES, MARKED } from "@/data/hexes";

const RAD = Math.PI / 180;
const ACCENT = "#ff4b1f";
const TEAL = "15,118,110"; // Countries I have studied or worked in.
const marked = new Set(MARKED);

type Vec = [number, number, number];

const toVec = (lng: number, lat: number): Vec => [
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
];

const PLATES = HEXES.map(([lng, lat, ...corners]) => {
  const center = toVec(lng, lat);
  const points: Vec[] = [];
  for (let i = 0; i < corners.length; i += 2) {
    const v = toVec(corners[i], corners[i + 1]);
    // Pull each corner toward the center to leave a seam between plates.
    points.push(v.map((c, k) => c * 0.9 + center[k] * 0.1) as Vec);
  }
  return { center, points };
});

const PINS = CITIES.map((c) => {
  const stops = stopsIn(c.id);
  const studied = stops.filter((s) => s.kind === "studied").length;
  const worked = stops.length - studied;
  const summary = [
    worked ? `${worked} ${worked > 1 ? "roles" : "role"}` : "",
    studied ? `${studied} ${studied > 1 ? "degrees" : "degree"}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  return { ...c, v: toVec(c.lng, c.lat), count: placesIn(c.id).length, studied, summary };
});
// The order of the journey: Mumbai, then Los Angeles, then the Bay Area.
const LINKS = [[0, 1], [1, 2]];
// The two California pins sit out over the ocean so they do not cover the state.
const OFFSET: Record<CityId, [number, number]> = { mumbai: [0, 0], bay: [-34, -16], la: [-28, 30] };
const LABEL: Record<CityId, [number, number, CanvasTextAlign]> = { mumbai: [14, -10, "left"], la: [-14, 16, "right"], bay: [-14, -12, "right"] };

type Props = {
  large?: boolean;
  /** City to turn toward. */
  focus?: CityId | null;
  onPin?: (city: CityId) => void;
  onOpen?: () => void;
  /** Stops all motion and drawing, for a globe hidden behind the dialog. */
  paused?: boolean;
};

const dotProduct = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function Globe(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    let frame = 0;
    let visible = true;
    let spin = 112 * RAD; // Start facing California.
    let tilt = 20 * RAD;
    let drift = 0;
    let clock = 0;
    let last = 0;
    let pointer: { x: number; y: number } | null = null;
    let drag: { x: number; y: number } | null = null;
    let hovered = -1;
    let keyedUntil = 0; // Arrow keys hold the globe still for a few seconds.
    let wasPaused = false;
    let ripple: { from: Vec; start: number } | null = null;
    const lift = new Float32Array(PLATES.length);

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

    const hexagon = (points: Vec[], r: number) => {
      ctx.beginPath();
      points.forEach((v, i) => {
        const p = project(v, r);
        if (i) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
    };

    // Where each pin is drawn, and the spot on the globe that it marks.
    const placePins = () => {
      const scale = latest.current.large ? 1 : 0.4;
      return PINS.map((pin) => {
        const at = project(pin.v, size * 0.44 * 1.02);
        const [dx, dy] = OFFSET[pin.id];
        return { pin, at, q: { x: at.x + dx * scale, y: at.y + dy * scale, z: at.z } };
      });
    };

    const findHovered = (r: number) => {
      let best = -1;
      let distance = size * 0.04;
      if (!pointer) return best;
      for (let i = 0; i < PLATES.length; i++) {
        const p = project(PLATES[i].center, r);
        const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (p.z > 0.1 && d < distance) {
          distance = d;
          best = i;
        }
      }
      return best;
    };

    const draw = () => {
      const r = size * 0.44;
      ctx.clearRect(0, 0, size, size);

      const sea = ctx.createRadialGradient(size * 0.4, size * 0.36, r * 0.1, size / 2, size / 2, r);
      sea.addColorStop(0, "#ffffff");
      sea.addColorStop(1, "#e9e5dc");
      ctx.fillStyle = sea;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.fill();

      hovered = drag ? -1 : findHovered(r);
      const age = ripple ? (clock - ripple.start) / 1000 : 0;
      if (age > 1.6) ripple = null;

      for (let i = 0; i < PLATES.length; i++) {
        const { center, points } = PLATES[i];
        let target = 0;
        if (hovered >= 0) {
          // The hovered plate rises most, its neighbors a little.
          const near = dotProduct(center, PLATES[hovered].center);
          target = i === hovered ? 1 : Math.max(0, (near - 0.975) / 0.025) * 0.55;
        }
        if (ripple) {
          const angle = Math.acos(Math.min(1, dotProduct(center, ripple.from)));
          const wave = Math.max(0, 1 - Math.abs(angle - age * 1.3) / 0.16) * (1 - age / 1.6);
          target = Math.max(target, wave);
        }
        lift[i] = still ? target : lift[i] + (target - lift[i]) * 0.22;

        const front = project(center, r).z;
        if (front < 0.02) continue;
        const h = lift[i];
        if (h > 0.03) {
          hexagon(points, r);
          ctx.fillStyle = `rgba(22,22,22,${0.18 * h})`;
          ctx.fill();
        }
        hexagon(points, r * (1 + 0.08 * h));
        ctx.fillStyle = h > 0.03 ? `rgba(255,75,31,${0.35 + h * 0.65})` : marked.has(i) ? `rgba(${TEAL},${0.35 + front * 0.65})` : `rgba(22,22,22,${0.1 + front * 0.5})`;
        ctx.fill();
      }

      for (const [index, [a, b]] of LINKS.entries()) {
        const arc = (t: number) => {
          const m = PINS[a].v.map((c, k) => c * (1 - t) + PINS[b].v[k] * t) as Vec;
          const len = Math.hypot(...m);
          return project(m.map((c) => c / len) as Vec, r * (1.01 + 0.025 * Math.sin(Math.PI * t)));
        };
        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i <= 48; i++) {
          const p = arc(i / 48);
          if (p.z < 0.12) drawing = false;
          else if (drawing) ctx.lineTo(p.x, p.y);
          else {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          }
        }
        ctx.strokeStyle = "rgba(255,75,31,0.6)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        const packet = arc((clock * 0.00025 + index * 0.37) % 1);
        if (packet.z > 0.12) dot(packet.x, packet.y, size * 0.01, ACCENT);
      }

      const { large, focus } = latest.current;
      const labels: { x: number; y: number; w: number }[] = [];
      let tip: { x: number; y: number; text: string } | null = null;
      const over = pointer && !drag ? pinAt(pointer) : undefined;
      canvas.style.cursor = over ? "pointer" : "";
      // A white pill with dark text, kept inside the canvas.
      const pill = (text: string, x: number, y: number, bold: boolean) => {
        ctx.font = `${bold ? 700 : 600} 13px ui-sans-serif, system-ui, sans-serif`;
        const w = ctx.measureText(text).width + 16;
        const left = Math.max(2, Math.min(size - w - 2, x));
        let top = Math.max(2, Math.min(size - 24, y));
        // Move down until it no longer covers an earlier label.
        while (labels.some((l) => left < l.x + l.w && left + w > l.x && Math.abs(top - l.y) < 26)) top += 26;
        labels.push({ x: left, y: top, w });
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.strokeStyle = bold ? ACCENT : "#d8d2c6";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(left, top, w, 22, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#161616";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(text, left + 8, top + 12);
        return { x: left, y: top, w };
      };

      for (const { pin, at, q: p } of placePins()) {
        if (p.z < 0.05) continue; // Far side.
        const active = focus === pin.id;
        const radius = large ? (active ? 12 : 10) : 4;
        const pulse = still ? 1 : 1 + 0.25 * Math.sin(clock * 0.004);
        if (at.x !== p.x || at.y !== p.y) {
          ctx.strokeStyle = "rgba(22,22,22,0.7)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(at.x, at.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          dot(at.x, at.y, large ? 2.5 : 1.5, "#161616");
        }
        dot(p.x, p.y, (radius + 5) * pulse, "rgba(255,75,31,0.22)");
        if (pin.studied) dot(p.x, p.y, radius + 2.5, "#161616");
        dot(p.x, p.y, radius, ACCENT);
        if (!large) continue;

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(pin.count), p.x, p.y + 0.5);

        if (over?.id === pin.id) tip = { x: p.x, y: p.y, text: `${pin.name}: ${pin.summary}` };
        const [dx, dy, align] = LABEL[pin.id];
        ctx.font = "700 13px ui-sans-serif, system-ui, sans-serif";
        const width = ctx.measureText(pin.name).width + 16;
        const x = align === "right" ? p.x + dx * 2 - width : p.x + dx * 2;
        ctx.strokeStyle = "rgba(22,22,22,0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + Math.sign(dy) * radius);
        ctx.lineTo(p.x + dx * 2, p.y + dy * 1.8);
        ctx.stroke();
        pill(pin.name, x, p.y + dy * 1.8 - 11, active);
      }
      if (tip) pill(tip.text, tip.x + 14, tip.y - 40, true);
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      if (latest.current.paused || (!latest.current.large && document.querySelector("dialog[open]"))) {
        // The dialog took over, so forget where the mouse was.
        if (!wasPaused) pointer = drag = null;
        wasPaused = true;
        frame = requestAnimationFrame(tick);
        return;
      }
      wasPaused = false;
      // Motion stops only while someone is using the globe or reading about a city.
      const reading = still || Boolean(latest.current.focus) || pointer !== null || now < keyedUntil;
      if (!reading || ripple) clock += dt;
      const target = PINS.find((p) => p.id === latest.current.focus);
      if (target && !drag) {
        // Turn the short way round to the chosen city.
        const turn = Math.atan2(Math.sin(-target.lng * RAD - spin), Math.cos(-target.lng * RAD - spin));
        const ease = still ? 1 : Math.min(1, dt * 0.006);
        spin += turn * ease;
        tilt += (target.lat * RAD - tilt) * ease;
      } else if (!reading && !drag) {
        tilt += (20 * RAD - tilt) * Math.min(1, dt * 0.0015);
        // Keep turning slowly, faster for a moment after a flick.
        spin += dt * 0.00006 + drift;
        drift *= 0.95;
      }
      if (visible) draw();
      frame = requestAnimationFrame(tick);
    };

    const at = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const rotate = (dx: number, dy: number) => {
      spin += dx;
      tilt = Math.max(-1.1, Math.min(1.1, tilt + dy));
    };
    let moved = 0;
    const down = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      drag = pointer = at(e);
      moved = 0;
      drift = 0;
    };
    const move = (e: PointerEvent) => {
      const next = at(e);
      if (drag) {
        const dx = (next.x - drag.x) / (size * 0.44);
        rotate(dx, (next.y - drag.y) / (size * 0.44));
        moved += Math.hypot(next.x - drag.x, next.y - drag.y);
        drift = Math.max(-0.05, Math.min(0.05, dx));
        drag = next;
      }
      pointer = next;
    };
    const pinAt = (p: { x: number; y: number }) => {
      const near = placePins()
        .filter(({ q }) => q.z >= 0)
        .map(({ pin, q }) => ({ pin, d: Math.hypot(q.x - p.x, q.y - p.y) }))
        .sort((a, b) => a.d - b.d)[0];
      return near && near.d < 22 ? near.pin : undefined;
    };
    const up = (e: PointerEvent) => {
      // A press that barely moved is a click; anything else was a drag.
      if (drag && moved < 6) {
        pointer = at(e);
        const { large, onOpen, onPin } = latest.current;
        const pin = pinAt(pointer);
        if (!large) onOpen?.();
        else if (pin) onPin?.(pin.id);
        else if (!still) {
          const i = findHovered(size * 0.44);
          if (i >= 0) ripple = { from: PLATES[i].center, start: clock };
        }
      }
      drag = null;
      if (e.pointerType !== "mouse") pointer = null;
    };
    const leave = () => {
      if (!drag) pointer = null;
    };
    const cancel = () => {
      drag = pointer = null;
    };
    const key = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && !latest.current.large) {
        e.preventDefault();
        latest.current.onOpen?.();
        return;
      }
      const turn = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
      if (!turn) return;
      e.preventDefault();
      rotate(turn[0], turn[1]);
      keyedUntil = performance.now() + 4000;
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("keydown", key);

    const resize = new ResizeObserver(([entry]) => {
      size = entry.contentRect.width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = size * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(canvas);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      tabIndex={0}
      role={props.large ? "img" : "button"}
      aria-label={
        props.large
          ? "Globe with pins in Mumbai, Los Angeles and the SF Bay Area. Drag or use the arrow keys to rotate it."
          : "Open the large globe showing where I have studied and worked"
      }
      className={`aspect-square w-full touch-pan-y rounded-full select-none active:cursor-grabbing ${props.large ? "cursor-grab" : "cursor-pointer"}`}
    />
  );
}
