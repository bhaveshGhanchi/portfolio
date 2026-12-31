"use client";

import { useEffect, useRef, useState } from "react";

// Frame strips in public/me/anim. Every frame is a square cell with fixed anchor points.
const CLIPS = {
  walk: { frames: 8, seq: [0, 1, 2, 3, 4, 5, 6, 7], fps: 11 },
  wave: { frames: 8, seq: [0, 1, 2, 1, 0, 5, 0, 1, 2, 1, 0, 6, 7, 6], fps: 9 },
  sit: { frames: 4, seq: [0, 0, 3, 3, 1, 2, 1, 0, 0, 3], fps: 3 },
  hang: { frames: 4, seq: [0, 1, 2, 3, 2, 1], fps: 7 },
  fall: { frames: 4, seq: [0, 1, 2, 3], fps: 12 },
  thumbs: { frames: 1, seq: [0], fps: 1 },
};
type Clip = keyof typeof CLIPS;
type Mode = "sit" | "wave" | "walk" | "hang" | "fall" | "drag";

// Anchor heights within a cell, as a fraction of its size.
const FEET = 346 / 360;
const SEAT = 222 / 360;
const HANDS = 18 / 360;

const SECTIONS = [
  { id: "top", line: "Hi, I'm BhaveshMini 2.0. Drag me around." },
  { id: "work", line: "Click a project." },
  { id: "experience", line: "Mumbai, then Los Angeles, then SF Bay Area." },
  { id: "skills", line: "Systems first." },
  { id: "contact", line: "Let's build reliable systems." },
];

export function Buddy() {
  const box = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const [hidden, setHidden] = useState(false);
  const [section, setSection] = useState(SECTIONS[0]);
  const [talking, setTalking] = useState(true);
  const sectionId = useRef("top");

  useEffect(() => {
    sectionId.current = section.id;
    const timer = setTimeout(() => setTalking(false), window.innerWidth < 768 ? 2500 : 4500);
    return () => clearTimeout(timer);
  }, [section]);

  useEffect(() => {
    const el = box.current;
    const img = art.current;
    if (!el || !img || hidden) return;

    Object.keys(CLIPS).forEach((name) => {
      new Image().src = `/me/anim/${name}.webp`;
    });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => (window.innerWidth < 768 ? 90 : 150);
    const clampX = (x: number) => Math.max(size() * 0.22, Math.min(window.innerWidth - size() * 0.22, x));
    const floorTop = (mode: Mode) => window.innerHeight - size() * (mode === "sit" ? 300 / 360 : FEET) - 4;

    let cx = window.innerWidth - size() * 0.3; // Centre of the character.
    let top = floorTop("sit"); // Top of the cell.
    let vx = 0;
    let vy = 0;
    let mode: Mode = "sit";
    let since = performance.now();
    let ledge: Element | null = null;
    let offset = 0; // Position along the ledge.
    let walkTo = cx;
    let noGrabUntil = 0;
    let landed = 0;
    let waveUntil = since + 3000;
    let thumbs = false;
    let scrolled = 0;
    let scrolledAt = 0;
    let lastScroll = window.scrollY;
    let grab = { x: 0, y: 0, startX: 0, startY: 0 };
    let shown = "";
    let frame = 0;
    let last = since;

    // Where the page has words or controls, so that he can rest somewhere else.
    let words: DOMRect[] = [];
    let scannedAt = 0;
    let crowded = false;
    const scan = () => {
      words = [];
      const keep = (r: DOMRect) => {
        if (r.width > 2 && r.bottom > 0 && r.top < window.innerHeight) words.push(r);
      };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || el.contains(parent) || parent.closest("dialog, script, style, .sr-only")) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) keep(r);
      }
      document.querySelectorAll("a, button, canvas, iframe").forEach((node) => {
        if (!el.contains(node) && !node.closest("dialog, .sr-only")) keep(node.getBoundingClientRect());
      });
    };
    const clear = (left: number, right: number, t: number, b: number) =>
      !words.some((w) => w.left < right - 2 && w.right > left + 2 && w.top < b - 2 && w.bottom > t + 2);
    // The space his body takes, for a cell centred on x with its top at t.
    const free = (x: number, t: number, pose: Mode) => {
      const s = size();
      return t + s * 0.05 > 56 && clear(x - s * 0.24, x + s * 0.24, t + s * 0.05, t + s * (pose === "sit" ? 0.82 : 0.96));
    };
    // The nearest empty seat: an end of a card edge, the bottom of the screen, or peeking from the side.
    const findSeat = () => {
      const s = size();
      const floor = floorTop("sit");
      const seats: { x: number; top: number; node: Element | null }[] = [s * 0.22, window.innerWidth - s * 0.22, 0, window.innerWidth].map((x) => ({ x, top: floor, node: null }));
      for (const { node, r } of ledges()) {
        if (!roomToSit(r)) continue;
        for (const x of [r.left - 14, r.right + 14]) seats.push({ x: clampX(x), top: r.top - s * SEAT, node });
      }
      return seats
        .filter((seat) => free(seat.x, seat.top, "sit"))
        .sort((a, b) => Math.hypot(a.x - cx, a.top - top) - Math.hypot(b.x - cx, b.top - top))[0];
    };

    const go = (next: Mode) => {
      mode = next;
      since = performance.now();
      el.dataset.mode = next;
    };

    const contact = SECTIONS[SECTIONS.length - 1];
    // The last section never reaches the middle of a tall screen.
    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const show = (next: (typeof SECTIONS)[number]) => {
      if (sectionId.current === next.id) return;
      sectionId.current = next.id;
      setSection(next);
      setTalking(true);
    };

    const ledges = () => [...document.querySelectorAll("[data-ledge]")].map((node) => ({ node, r: node.getBoundingClientRect() }));
    const roomToSit = (r: DOMRect) => r.top - size() * SEAT > 50 && r.top < window.innerHeight - size() * 0.25;
    const roomToHang = (r: DOMRect) => r.top > 60 && r.top < window.innerHeight - size() * 0.8;
    // Rest at whichever end of the ledge is nearer, where he covers the least.
    const endOf = (r: DOMRect, x: number) => (x > r.left + r.width / 2 ? r.width + 14 : -14);

    const sitOn = (node: Element, x: number) => {
      const r = node.getBoundingClientRect();
      ledge = node;
      offset = endOf(r, x);
      landed = performance.now();
      go("sit");
    };

    const fall = (fromVx = 0, fromVy = 0, pause = 250) => {
      ledge = null;
      vx = fromVx;
      vy = fromVy;
      noGrabUntil = performance.now() + pause;
      go("fall");
    };

    // Start by waving from the edge of the first card that has room.
    const first = ledges().find(({ r }) => roomToSit(r));
    if (first && !still) {
      sitOn(first.node, window.innerWidth);
      landed = 0;
    }

    const draw = (clip: Clip, now: number, flip: boolean) => {
      const { frames, seq, fps } = CLIPS[clip];
      const i = still ? 0 : seq[Math.floor(((now - since) / 1000) * fps) % seq.length];
      const key = `${clip}${i}${flip}`;
      if (key === shown) return;
      shown = key;
      img.style.backgroundImage = `url(/me/anim/${clip}.webp)`;
      img.style.backgroundSize = `${frames * 100}% 100%`;
      img.style.backgroundPosition = `${frames > 1 ? (i / (frames - 1)) * 100 : 0}% 0`;
      img.style.scale = flip ? "-1 1" : "1 1";
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 40) / 1000;
      last = now;
      // Nothing of him shows behind a dialog.
      const covered = Boolean(document.querySelector("dialog[open]"));
      el.style.visibility = covered ? "hidden" : "";
      if (covered) return;

      const s = size();
      const r = ledge?.getBoundingClientRect();
      let tilt = 0;
      let flip = false;

      if (mode === "sit" || mode === "wave" || mode === "walk") {
        if (r) {
          // The ledge left the screen: fall with the page, or climb after it.
          if (!roomToSit(r)) {
            if (r.top >= window.innerHeight - s * 0.25) fall((Math.random() - 0.5) * 120, -850);
            else {
              top = -s * 0.2;
              fall((Math.random() - 0.5) * 120, 0);
            }
          } else {
            if (mode !== "walk") cx = r.left + offset;
            top = r.top - s * (mode === "sit" ? SEAT : FEET);
          }
        } else {
          top = floorTop(mode);
        }
      }

      if (still) {
        // Nothing moves on its own.
      } else if (mode === "sit") {
        // He waves every few seconds, and keeps waving at the contact section, if there is room to stand.
        const standing = r ? r.top - s * FEET : floorTop("wave");
        if ((sectionId.current === "contact" || now - since > 6000) && free(cx, standing, "wave")) {
          waveUntil = now + 1800;
          go("wave");
        }
      } else if (mode === "wave") {
        if (now > waveUntil && sectionId.current !== "contact") go("sit");
      } else if (mode === "walk") {
        const dir = Math.sign(walkTo - cx);
        cx += dir * 75 * dt;
        flip = dir > 0; // The drawing walks to the left.
        if (Math.abs(walkTo - cx) < 3) {
          if (r) offset = cx - r.left;
          go("sit");
        }
      } else if (mode === "fall") {
        const before = top + s * HANDS;
        if (now > noGrabUntil) {
          const near = ledges()
            .filter(({ r }) => roomToHang(r) && r.top > before)
            .sort((a, b) => a.r.top - b.r.top)[0];
          if (near) vx += (near.r.left + endOf(near.r, cx) - cx) * 5 * dt;
        }
        vy = Math.min(vy + 1600 * dt, 1000);
        vx *= 0.98;
        cx += vx * dt;
        top += vy * dt;
        tilt = Math.max(-18, Math.min(18, vx * 0.04));
        const after = top + s * HANDS;
        if (vy > 0 && now > noGrabUntil) {
          const hit = ledges().find(({ r }) => roomToHang(r) && before <= r.top + 8 && after >= r.top - 8 && cx > r.left - 20 && cx < r.right + 20);
          if (hit) {
            ledge = hit.node;
            offset = Math.max(-14, Math.min(hit.r.width + 14, cx - hit.r.left));
            landed = now;
            go("hang");
          }
        }
        if (mode === "fall" && vy > 0 && top >= floorTop("wave")) {
          top = floorTop("wave");
          vx = vy = 0;
          landed = now;
          waveUntil = now + 1200;
          go("wave");
        }
      } else if (mode === "hang" && r) {
        cx = r.left + offset;
        top = r.top - s * HANDS;
        const age = (now - since) / 1000;
        tilt = Math.sin(age * 4.5) * 7 * Math.exp(-age * 0.5);
        if (!roomToHang(r)) fall(0, r.top > window.innerHeight / 2 ? -850 : 0);
        else if (age > 2.6) {
          // Pull up and sit, or let go if there is no room above.
          if (roomToSit(r)) sitOn(ledge!, cx);
          else fall(0, 0, 900);
        }
      }

      if (mode !== "sit" && mode !== "wave") cx = clampX(cx);
      const resting = mode === "sit" || mode === "wave";
      if (!resting) crowded = false;
      else if (now - scannedAt > 300) {
        scannedAt = now;
        scan();
        crowded = false;
        if (!free(cx, top, mode)) {
          const seat = findSeat();
          if (seat) {
            cx = seat.x;
            top = seat.top;
            ledge = seat.node;
            if (seat.node) offset = seat.x - seat.node.getBoundingClientRect().left;
            landed = now;
            if (mode !== "sit") go("sit");
          } else crowded = true; // No empty space: stay out of sight.
        }
      }
      el.style.opacity = crowded ? "0" : "1";
      el.inert = crowded;
      const clip: Clip = mode === "drag" ? "fall" : mode === "sit" && thumbs ? "thumbs" : mode;
      if (clip === "thumbs") top = r ? r.top - s * FEET : floorTop("wave");
      draw(clip, now, flip);

      const k = (now - landed) / 1000;
      const squash = still || k > 0.6 ? 0 : Math.exp(-k * 9) * Math.cos(k * 20) * 0.14;
      img.style.transformOrigin = mode === "hang" ? `50% ${HANDS * 100}%` : `50% ${FEET * 100}%`;
      img.style.transform = `rotate(${tilt}deg) scale(${1 + squash}, ${1 - squash})`;
      el.style.width = el.style.height = `${s}px`;
      el.style.transform = `translate3d(${cx - s / 2}px, ${top}px, 0)`;
      if (bubble.current) {
        const left = cx < window.innerWidth / 2;
        bubble.current.style.left = left ? "30%" : "auto";
        bubble.current.style.right = left ? "auto" : "30%";
        const b = bubble.current.getBoundingClientRect();
        bubble.current.style.visibility = b.left >= 0 && b.right <= window.innerWidth && clear(b.left, b.right, b.top, b.bottom) ? "" : "hidden";
      }
    };

    const onScroll = () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      const now = performance.now();
      if (atBottom()) show(contact);
      scrolled = now - scrolledAt > 160 ? delta : scrolled + delta;
      scrolledAt = now;
      if (still || mode === "drag" || mode === "fall") return;
      if (Math.abs(scrolled) > 240) {
        scrolled = 0;
        if (delta < 0) return fall((Math.random() - 0.5) * 120, -850);
        if (!ledge) top = -size() * 0.2;
        fall((Math.random() - 0.5) * 120, 0);
      } else if (mode === "sit" && Math.abs(delta) > 3) {
        // A slow scroll gets him up to stroll along the edge.
        const r = ledge?.getBoundingClientRect();
        const reach = Math.min(160, window.innerWidth * 0.3);
        walkTo = clampX(cx + (cx > window.innerWidth / 2 ? -reach : reach));
        if (r) walkTo = Math.max(r.left, Math.min(r.right, walkTo));
        scan();
        const s = size();
        const t = r ? r.top - s * FEET : floorTop("walk");
        // Only stroll where the whole path is empty.
        if (clear(Math.min(cx, walkTo) - s * 0.24, Math.max(cx, walkTo) + s * 0.24, t + s * 0.05, t + s * 0.96)) go("walk");
      }
    };

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("button")) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      grab = { x: e.clientX - cx, y: e.clientY - top, startX: e.clientX, startY: e.clientY };
      ledge = null;
      vx = vy = 0;
      go("drag");
      setTalking(false);
    };
    let movedAt = 0;
    const move = (e: PointerEvent) => {
      if (mode !== "drag") return;
      const nx = e.clientX - grab.x;
      const ny = Math.max(0, Math.min(floorTop("wave"), e.clientY - grab.y));
      const dt = Math.max(8, e.timeStamp - movedAt) / 1000;
      vx = Math.max(-800, Math.min(800, (nx - cx) / dt));
      vy = Math.max(-800, Math.min(800, (ny - top) / dt));
      movedAt = e.timeStamp;
      cx = nx;
      top = ny;
    };
    const up = (e: PointerEvent) => {
      if (mode !== "drag") return;
      const clicked = Math.hypot(e.clientX - grab.startX, e.clientY - grab.startY) < 6;
      if (clicked) {
        waveUntil = performance.now() + 2200;
        setTalking(true);
      }
      if (still) go("sit");
      else if (clicked && top >= floorTop("wave") - size() * 0.3) go("wave");
      else fall(vx * 0.4, vy * 0.3, 0);
    };
    const over = (e: PointerEvent) => {
      thumbs = Boolean((e.target as Element).closest?.("#work li[data-ledge]"));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.dataset.mode = mode;
    frame = requestAnimationFrame(tick);

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const next = SECTIONS.find((x) => x.id === entry.target.id);
          if (entry.isIntersecting && next) show(atBottom() ? contact : next);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((x) => {
      const node = document.getElementById(x.id);
      if (node) seen.observe(node);
    });

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerover", over);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [hidden]);

  if (hidden) {
    return (
      <button type="button" onClick={() => setHidden(false)} aria-label="Bring BhaveshMini 2.0 back" className="fixed right-4 bottom-4 z-30 h-11 w-11 overflow-hidden rounded-full border border-line shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-64.png" alt="" className="h-full w-full" />
      </button>
    );
  }

  return (
    // The cell is mostly empty space, so only the figure inside it takes the pointer.
    <div ref={box} className="pointer-events-none fixed top-0 left-0 z-30 select-none">
      <div ref={art} role="img" aria-label="BhaveshMini 2.0" className="h-full w-full bg-no-repeat" />
      <div className="group pointer-events-auto absolute top-[12%] bottom-[8%] left-[30%] w-[40%] cursor-grab touch-none active:cursor-grabbing">
        <button type="button" onClick={() => setHidden(true)} aria-label="Hide BhaveshMini 2.0" className="absolute -top-2 -right-4 h-6 w-6 rounded-full border border-line bg-surface text-[10px] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
          ✕
        </button>
      </div>
      {talking ? (
        <p ref={bubble} aria-hidden className="absolute bottom-[92%] w-max max-w-[11rem] rounded-2xl border border-accent/40 bg-surface px-3 py-1.5 text-xs shadow-sm md:max-w-[14rem] md:text-sm">
          {section.line}
        </p>
      ) : null}
    </div>
  );
}
