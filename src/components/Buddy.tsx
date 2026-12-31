"use client";

import { useEffect, useRef, useState } from "react";

// Frame strips in public/me/anim. Every frame is a square cell with fixed anchor points.
const CLIPS = {
  walk: { file: "walk", frames: 8, seq: [0, 1, 2, 3, 4, 5, 6, 7], fps: 11 },
  wave: { file: "wave", frames: 8, seq: [0, 1, 2, 1, 0, 5, 0, 1, 2, 1, 0, 6, 7, 6], fps: 9 },
  stand: { file: "wave", frames: 8, seq: [0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0], fps: 4 },
  sit: { file: "sit", frames: 4, seq: [0, 0, 3, 3, 1, 2, 1, 0, 0, 3], fps: 3 },
  hang: { file: "hang", frames: 4, seq: [0], fps: 1 },
  fall: { file: "fall", frames: 4, seq: [0, 1, 2, 3], fps: 12 },
  thumbs: { file: "thumbs", frames: 1, seq: [0], fps: 1 },
  climb: { file: "climb", frames: 3, seq: [0, 1, 2], fps: 1 },
  crouch: { file: "crouch", frames: 1, seq: [0], fps: 1 },
  cross: { file: "cross", frames: 1, seq: [0], fps: 1 },
  lookup: { file: "lookup", frames: 1, seq: [0], fps: 1 },
};
type Clip = keyof typeof CLIPS;
type Mode = "sit" | "wave" | "walk" | "hang" | "fall" | "drag";
type Plat = { node: Element; left: number; right: number; top: number; vy: number };
type Seat = { x: number; standTop: number; node: Element | null; crowd: number };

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

/*
  He is a small physics body. Everything is in screen pixels and scales with his size.
  - Gravity pulls him down, air drag and a terminal speed limit the fall.
  - Landing absorbs the impact: he squashes, bounces with some energy lost, then settles.
  - Cards are moving platforms. Scrolling slides them under his feet, and a hard scroll pulls
    them away faster than gravity, so he is left behind and drops onto the next one.
  - Hanging by his hands is a pendulum, and a drag makes him dangle from the hand that holds him.
  - Letting go keeps the speed of your hand, so he can be thrown.
*/
export function Buddy() {
  const box = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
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
    const shadow = shade.current;
    if (!el || !img || !shadow || hidden) return;

    new Set(Object.values(CLIPS).map((c) => c.file)).forEach((file) => {
      new Image().src = `/me/anim/${file}.webp`;
    });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => (window.innerWidth < 768 ? 88 : 150);
    const unit = () => size() / 150;
    const floorFeet = () => window.innerHeight - 4;
    const minX = () => size() * 0.27;
    const maxX = () => window.innerWidth - size() * 0.27;
    const clampX = (x: number) => Math.max(minX(), Math.min(maxX(), x));

    // Where he is: the centre of his cell, and the top of it.
    let cx = maxX();
    let top = floorFeet() - size() * FEET;
    let vx = 0;
    let vy = 0;
    let angle = 0; // Degrees, clockwise.
    let omega = 0;
    let crouchUntil = 0; // Knees bent for a moment after a landing.
    let q = 0; // Stretch (+) or squash (-) of his body, a damped spring.
    let qv = 0;
    let theta = 0; // Swing angle while hanging, in radians. Positive swings right.
    let thetaV = 0;
    let mode: Mode = "sit";
    let since = performance.now();
    let ledge: Element | null = null;
    let offset = 0; // Distance along the ledge.
    let blend = 0; // 0 standing on the edge, 1 sitting on it.
    let canSit = true; // Sitting puts his legs over the card, so only where that covers nothing.
    let walkTo = cx;
    let reach = false; // Trying to grab an edge on the way down.
    let reachUntil = 0;
    let waveUntil = since + 3000;
    let thumbs = false;
    let svel = 0; // How fast the page is scrolling, px/s.
    let prevScroll = window.scrollY;
    let lastScroll = prevScroll;
    let scannedAt = 0;
    let hopAfter = 0;
    let platformsAt = 0;
    const lastTops = new Map<Element, number>();
    let words: DOMRect[] = [];
    let grab = { x: 0, y: 0, startX: 0, startY: 0 };
    let pivot = { x: 50, y: 20 };
    let pvx = 0; // Speed of the hand that holds him.
    let pvy = 0;
    let movedAt = 0;
    let shown = "";
    let frame = 0;
    let last = since;

    const go = (next: Mode) => {
      mode = next;
      since = performance.now();
      el.dataset.mode = next;
    };

    // --- What is on the page ---
    const ledgeRects = () => [...document.querySelectorAll("[data-ledge]")].map((node) => ({ node, r: node.getBoundingClientRect() }));
    const platforms = (now: number): Plat[] => {
      const dt = (now - platformsAt) / 1000;
      const fresh = dt > 0 && dt < 0.1;
      platformsAt = now;
      return ledgeRects().map(({ node, r }) => {
        const before = lastTops.get(node);
        lastTops.set(node, r.top);
        const speed = fresh && before !== undefined ? (r.top - before) / dt : 0;
        // A page that jumps is a cut, not motion.
        return { node, left: r.left, right: r.right, top: r.top, vy: Math.abs(speed) > 6000 * unit() ? 0 : speed };
      });
    };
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
        if (el.contains(node) || node.closest("dialog, .sr-only")) return;
        const r = node.getBoundingClientRect();
        // The globe is round, so its square box has empty corners.
        const trim = node instanceof HTMLCanvasElement ? 0.15 : 0;
        keep(new DOMRect(r.x + r.width * trim, r.y + r.height * trim, r.width * (1 - 2 * trim), r.height * (1 - 2 * trim)));
      });
    };
    const clear = (left: number, right: number, t: number, b: number) =>
      !words.some((w) => w.left < right - 2 && w.right > left + 2 && w.top < b - 2 && w.bottom > t + 2);
    /** Area of text and controls under his body, if he stood here. */
    const crowd = (x: number, t: number, pose: Mode) => {
      const s = size();
      const l = x - s * 0.24;
      const r = x + s * 0.24;
      const a = t + s * 0.05;
      const b = t + s * (pose === "sit" ? 0.82 : 0.96);
      let area = 0;
      for (const w of words) {
        const dx = Math.min(r, w.right) - Math.max(l, w.left);
        const dy = Math.min(b, w.bottom) - Math.max(a, w.top);
        if (dx > 0 && dy > 0) area += dx * dy;
      }
      return area;
    };
    /** A little overlap is fine: his box is mostly empty space around the drawing. */
    const tol = () => 0.05 * size() * size();
    const roomToSit = (r: { top: number }) => r.top - size() * SEAT > 50 && r.top < window.innerHeight - size() * 0.25;
    const roomToHang = (r: { top: number }) => r.top > 60 && r.top < window.innerHeight - size() * 0.8;

    // The emptiest place nearby: the ends of cards, or the bottom corners. Always fully on screen.
    const findSeat = (): Seat | null => {
      const s = size();
      const stand = (node: Element | null, x: number, standTop: number): Seat => ({ x: clampX(x), standTop, node, crowd: crowd(clampX(x), standTop, "wave") });
      const seats = [stand(null, minX(), floorFeet() - s * FEET), stand(null, maxX(), floorFeet() - s * FEET)];
      for (const { node, r } of ledgeRects()) {
        if (!roomToSit(r)) continue;
        for (const x of [r.left - 10, r.right + 10]) seats.push(stand(node, x, r.top - s * FEET));
      }
      const cost = (seat: Seat) => (seat.crowd < tol() ? 0 : seat.crowd) + (seat.node ? 0 : 90);
      const least = Math.min(...seats.map(cost));
      return seats
        .filter((seat) => cost(seat) <= least + 1)
        .sort((a, b) => Math.hypot(a.x - cx, a.standTop - top) - Math.hypot(b.x - cx, b.standTop - top))[0] ?? null;
    };

    // --- Things that can happen to him ---
    /** He leaves whatever he was holding or standing on. */
    const release = (fromVx: number, fromVy: number, tryToGrab: boolean) => {
      ledge = null;
      if (still) return;
      vx = fromVx;
      vy = fromVy;
      reach = tryToGrab;
      reachUntil = performance.now() + 1500;
      go("fall");
    };

    /** A jump that ends at the seat: the launch speed is solved from the distance and gravity. */
    const jump = (seat: Seat) => {
      const s = size();
      const g = 2400 * unit();
      const dx = seat.x - cx;
      const dy = seat.standTop - top;
      const t = Math.min(0.95, 0.5 + Math.hypot(dx, dy) / 2200);
      ledge = null;
      reach = false;
      vx = (dx / t) * 1.04;
      vy = dy / t - 0.5 * g * t;
      qv += 3 * (s / 150);
      go("fall");
    };

    const settle = (p: Plat | null) => {
      vx = vy = 0;
      omega *= 0.3;
      ledge = p ? p.node : null;
      if (p) offset = Math.max(-14, Math.min(p.right - p.left + 14, cx - p.left));
      waveUntil = performance.now() + 1200;
      hopAfter = Math.max(hopAfter, performance.now() + 1500);
      go("wave");
    };

    const land = (p: Plat | null) => {
      const s = size();
      const k = unit();
      const surface = p ? Math.max(-1200 * k, Math.min(1200 * k, p.vy)) : 0;
      const impact = Math.max(0, Math.min(2000 * k, vy - surface));
      top = (p ? p.top : floorFeet()) - s * FEET;
      qv -= Math.min(impact / k, 2200) * 0.0051;
      if (impact / k > 260) crouchUntil = performance.now() + Math.min(320, 120 + impact / k / 8);
      if (impact / k > 650) {
        // Not all of the energy comes back: about a third.
        vy = Math.max(-1500 * k, surface - impact * 0.3);
        vx *= 0.7;
        omega += (Math.random() - 0.5) * 140;
        reach = false;
      } else settle(p);
    };

    const catchEdge = (p: Plat) => {
      const s = size();
      ledge = p.node;
      offset = Math.max(-14, Math.min(p.right - p.left + 14, cx - p.left));
      // The sideways speed he arrives with becomes the start of the swing.
      theta = 0;
      thetaV = Math.max(-3.2, Math.min(3.2, vx / (0.55 * s)));
      qv += 2.5;
      vx = vy = 0;
      angle = omega = 0;
      go("hang");
    };

    const draw = (clip: Clip, now: number, flip: boolean, forced?: number) => {
      const { file, frames, seq, fps } = CLIPS[clip];
      const i = forced ?? (still ? 0 : seq[Math.floor(((now - since) / 1000) * fps) % seq.length]);
      const key = `${clip}${i}${flip}`;
      if (key === shown) return;
      shown = key;
      img.style.backgroundImage = `url(/me/anim/${file}.webp)`;
      img.style.backgroundSize = `${frames * 100}% 100%`;
      img.style.backgroundPosition = `${frames > 1 ? (i / (frames - 1)) * 100 : 0}% 0`;
      img.style.scale = flip ? "-1 1" : "1 1";
    };

    // Start on the emptiest nearby edge, waving.
    scan();
    const start = still ? null : findSeat();
    if (start) {
      cx = start.x;
      top = start.standTop;
      ledge = start.node;
      if (start.node) offset = cx - start.node.getBoundingClientRect().left;
      waveUntil = since + 2500;
      go("wave");
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      // Nothing of him shows behind a dialog.
      const covered = Boolean(document.querySelector("dialog[open]"));
      el.style.visibility = shadow.style.visibility = covered ? "hidden" : "";
      if (covered || dt <= 0) return;

      const s = size();
      const k = unit();
      const g = 2400 * k;
      const sy = window.scrollY;
      svel += ((sy - prevScroll) / dt - svel) * Math.min(1, dt * 10);
      prevScroll = sy;
      const plats = platforms(now);
      const usable = plats.filter((p) => p.top > 56 && p.top < window.innerHeight - s * 0.2).sort((a, b) => a.top - b.top);
      const under = ledge ? plats.find((p) => p.node === ledge) : undefined;
      let flip = false;
      let forcedFrame: number | undefined;

      // Standing, sitting or walking: he moves with the card under him.
      if (mode === "sit" || mode === "wave" || mode === "walk") {
        if (under) {
          blend += ((mode === "sit" && canSit && !thumbs ? 1 : 0) - blend) * Math.min(1, dt * 9);
          if (!roomToSit(under)) release(0, 0, false);
          else if (Math.abs(svel) > 1400 * k) release(0, 0, Math.random() < 0.5); // Pulled out from under him.
          else {
            if (mode !== "walk") cx = under.left + offset;
            top = under.top - s * (FEET + (SEAT - FEET) * blend);
          }
        } else if (ledge) release(0, 0, false); // Its card is gone.
        else {
          blend += (0 - blend) * Math.min(1, dt * 9);
          top = floorFeet() - s * FEET;
        }
      }

      if (!still && (mode === "sit" || mode === "wave" || mode === "walk")) {
        const standing = (under ? under.top : floorFeet()) - s * FEET;
        if (mode === "sit") {
          // He waves every few seconds, and keeps waving at the contact section, if there is room to stand.
          if ((sectionId.current === "contact" || now - since > 6000) && crowd(cx, standing, "wave") < tol()) {
            waveUntil = now + 1800;
            go("wave");
          }
        } else if (mode === "wave") {
          if (now > waveUntil && sectionId.current !== "contact") {
            canSit = Boolean(under) && crowd(cx, under!.top - s * SEAT, "sit") < tol();
            go("sit");
          }
        } else {
          const dir = Math.sign(walkTo - cx);
          cx += dir * 75 * k * dt * 2;
          flip = dir > 0; // The drawing walks to the left.
          if (Math.abs(walkTo - cx) < 3) {
            if (under) offset = cx - under.left;
            go("sit");
          }
        }

        // If words come under him, he hops to emptier ground.
        if ((mode === "sit" || mode === "wave") && now - scannedAt > 300) {
          scannedAt = now;
          scan();
          if (mode === "sit") canSit = Boolean(under) && crowd(cx, under!.top - s * SEAT, "sit") < tol();
          const here = crowd(cx, top, mode === "sit" && canSit ? "sit" : "wave");
          if (now > hopAfter && Math.abs(svel) < 150 * k && here > tol()) {
            const seat = findSeat();
            if (seat && seat.crowd < here - tol() && (seat.x !== cx || seat.standTop !== top)) {
              hopAfter = now + 2500;
              jump(seat);
            }
          }
        }
      }

      // Falling: gravity, drag, a terminal speed, and the cards as moving floors.
      if (mode === "fall") {
        const feet0 = top + s * FEET;
        const hands0 = top + s * HANDS;
        vy = Math.max(-3200 * k, Math.min(vy + g * dt, 2000 * k));
        vx *= Math.exp(-0.3 * dt);
        cx += vx * dt;
        top += vy * dt;
        angle += omega * dt;
        omega += (-25 * angle - 3 * omega) * dt; // He wobbles, and tends to right himself.
        if (top < 0) {
          top = 0;
          if (vy < 0) vy = -vy * 0.3; // Bonks his head on the top of the screen.
        }
        if (cx < minX()) {
          cx = minX();
          vx = Math.abs(vx) * 0.5;
        }
        if (cx > maxX()) {
          cx = maxX();
          vx = -Math.abs(vx) * 0.5;
        }
        const feet1 = top + s * FEET;
        const hands1 = top + s * HANDS;
        const trying = reach && now < reachUntil;
        let resolved = false;
        for (const p of usable) {
          if (cx < p.left - 16 || cx > p.right + 16) continue;
          const wasAt = p.top - p.vy * dt; // The card moves too, so test against where it was.
          if (trying) {
            if (hands0 <= wasAt + 1 && hands1 >= p.top - 1 && vy - p.vy > 150 * k) {
              catchEdge(p);
              resolved = true;
              break;
            }
          } else if (feet0 <= wasAt + 1 && feet1 >= p.top - 1 && vy - p.vy > 0) {
            land(p);
            resolved = true;
            break;
          }
        }
        if (!resolved && feet1 >= floorFeet()) land(null);
      }

      // Hanging by his hands is a pendulum.
      if (mode === "hang") {
        // Look the card up again: he may have only just caught it this frame.
        const hold = ledge ? plats.find((p) => p.node === ledge) : undefined;
        if (!hold || !roomToHang(hold)) release(0, 0, false);
        else {
          cx = hold.left + offset;
          top = hold.top - s * HANDS;
          const L = 0.55 * s;
          for (let i = 0; i < 2; i++) {
            const h = dt / 2;
            thetaV += (-(g / L) * Math.sin(theta) - 0.8 * thetaV) * h;
            theta += thetaV * h;
          }
          const deg = Math.abs(theta) * 57.3;
          forcedFrame = deg < 6 ? 0 : deg < 16 ? 1 : deg < 26 ? 2 : 3;
          flip = theta < 0;
          angle = -theta * 57.3 * 0.12; // The drawings already lean, so only a little extra.
          if ((now - since) / 1000 > 2.8) {
            // Pull up and sit, or drop if there is no room above.
            if (roomToSit(hold)) {
              offset = Math.max(-14, Math.min(hold.right - hold.left + 14, cx - hold.left));
              blend = 0;
              waveUntil = now + 800;
              go("wave");
            } else release(0, 0, false);
          }
        }
      }

      // Held by the pointer: he dangles from the hand and swings as it moves.
      if (mode === "drag") {
        pvx *= Math.exp(-6 * dt);
        pvy *= Math.exp(-6 * dt);
        const target = Math.max(-38, Math.min(38, (pvx / k) * 0.025));
        omega += (-90 * (angle - target) - 11 * omega) * dt;
        angle += omega * dt;
      }

      // Back upright when he is on something.
      if (mode === "sit" || mode === "wave" || mode === "walk") {
        omega += (-160 * angle - 16 * omega) * dt;
        angle += omega * dt;
      }

      // Squash and stretch: a spring, stretched a little by speed in the air.
      const stretch = mode === "fall" ? Math.min(0.16, vy / (k * 14000)) : 0;
      qv += (-480 * (q - stretch) - 16 * qv) * dt;
      q = still ? 0 : Math.max(-0.35, Math.min(0.3, q + qv * dt));

      if (mode !== "walk" && mode !== "drag") cx = Math.max(-s, Math.min(window.innerWidth + s, cx));
      else cx = clampX(cx);

      // Never let a bad number carry him away.
      if (![cx, top, vx, vy, angle, omega, q].every(Number.isFinite) || Math.abs(top) > 5000) {
        cx = maxX();
        top = floorFeet() - s * FEET;
        vx = vy = angle = omega = q = qv = 0;
        ledge = null;
        go("wave");
      }

      let clip: Clip = mode === "drag" ? "fall" : mode === "sit" ? (thumbs ? "thumbs" : ledge && canSit ? "sit" : ledge ? "stand" : "cross") : mode;
      const grounded = mode === "sit" || mode === "wave" || mode === "walk";
      if (grounded && now < crouchUntil) clip = "crouch";
      else if (mode === "wave" && svel < -250 * k) clip = "lookup"; // Page moving up: he glances up.
      else if (mode === "hang") {
        // The last stretch of a hang is the climb up: three frames, hands fixed on the edge.
        const held = (now - since) / 1000;
        if (held > 2.2) {
          clip = "climb";
          forcedFrame = Math.min(2, Math.floor((held - 2.2) / 0.2));
        }
      }
      draw(clip, now, flip, forcedFrame);

      img.style.transformOrigin = mode === "hang" ? `50% ${HANDS * 100}%` : mode === "drag" ? `${pivot.x}% ${pivot.y}%` : mode === "fall" ? "50% 55%" : `50% ${FEET * 100}%`;
      img.style.transform = `rotate(${angle}deg) scale(${1 - q * 0.6}, ${1 + q})`;
      el.style.width = el.style.height = `${s}px`;
      el.style.transform = `translate3d(${cx - s / 2}px, ${top}px, 0)`;

      // A shadow on whatever is below his feet: smaller and fainter the higher he is.
      const feetY = top + s * FEET;
      let ground = floorFeet();
      for (const p of usable) {
        if (cx >= p.left - 10 && cx <= p.right + 10 && p.top >= feetY - 6 && p.top < ground) ground = p.top;
      }
      const height = Math.max(0, ground - feetY);
      const near = 1 / (1 + height / (s * 1.6));
      const showShadow = mode === "fall" || mode === "drag" || mode === "walk" || mode === "wave" || (mode === "sit" && !ledge);
      shadow.style.opacity = showShadow ? String(0.3 * near) : "0";
      shadow.style.width = `${s * 0.5 * near}px`;
      shadow.style.height = `${s * 0.07 * near}px`;
      shadow.style.transform = `translate3d(${cx - s * 0.25 * near}px, ${ground - s * 0.035 * near}px, 0)`;

      if (bubble.current) {
        const left = cx < window.innerWidth / 2;
        bubble.current.style.left = left ? "30%" : "auto";
        bubble.current.style.right = left ? "auto" : "30%";
        const b = bubble.current.getBoundingClientRect();
        bubble.current.style.visibility = b.left >= 0 && b.right <= window.innerWidth && clear(b.left, b.right, b.top, b.bottom) ? "" : "hidden";
      }
    };

    // --- Page and pointer ---
    const contact = SECTIONS[SECTIONS.length - 1];
    // The last section never reaches the middle of a tall screen.
    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const show = (next: (typeof SECTIONS)[number]) => {
      if (sectionId.current === next.id) return;
      sectionId.current = next.id;
      setSection(next);
      setTalking(true);
    };

    const onScroll = () => {
      if (atBottom()) show(contact);
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      // A slow scroll gets him up to stroll along the edge, if it is empty.
      if (still || mode !== "sit" || Math.abs(delta) < 3 || Math.abs(svel) > 900 * unit()) return;
      const under = ledge ? ledgeRects().find(({ node }) => node === ledge)?.r : undefined;
      const reach = Math.min(160, window.innerWidth * 0.3);
      walkTo = clampX(cx + (cx > window.innerWidth / 2 ? -reach : reach));
      if (under) walkTo = Math.max(under.left, Math.min(under.right, walkTo));
      scan();
      const s = size();
      const t = (under ? under.top : floorFeet()) - s * FEET;
      if (clear(Math.min(cx, walkTo) - s * 0.24, Math.max(cx, walkTo) + s * 0.24, t + s * 0.05, t + s * 0.96)) go("walk");
    };

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("button")) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const s = size();
      grab = { x: e.clientX - cx, y: e.clientY - top, startX: e.clientX, startY: e.clientY };
      pivot = { x: ((grab.x + s / 2) / s) * 100, y: (grab.y / s) * 100 };
      ledge = null;
      vx = vy = pvx = pvy = 0;
      omega = 0;
      movedAt = e.timeStamp;
      go("drag");
      setTalking(false);
    };
    const move = (e: PointerEvent) => {
      if (mode !== "drag") return;
      const nx = e.clientX - grab.x;
      const ny = Math.max(0, Math.min(floorFeet() - size() * FEET, e.clientY - grab.y));
      const dt = Math.max(8, e.timeStamp - movedAt) / 1000;
      // The speed of the hand, smoothed, is what he is thrown with.
      pvx += ((nx - cx) / dt - pvx) * 0.4;
      pvy += ((ny - top) / dt - pvy) * 0.4;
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
      const cap = 2200 * unit();
      const fx = clicked ? 0 : Math.max(-cap, Math.min(cap, pvx));
      const fy = clicked ? 0 : Math.max(-cap, Math.min(cap, pvy));
      if (still) {
        ledge = null;
        go("sit");
      } else {
        omega += Math.max(-400, Math.min(400, fx * 0.12)); // Spin picked up from the throw.
        release(fx, fy, false);
      }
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
    <>
      <div ref={shade} aria-hidden className="pointer-events-none fixed top-0 left-0 z-20 rounded-full bg-ink opacity-0 blur-[2px]" />
      {/* The cell is mostly empty space, so only the figure inside it takes the pointer. */}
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
    </>
  );
}
