import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import profileImage from "@/assets/profile.jpg";
import spidermanImage from "@/assets/profile-spiderman.png";

const RADIUS = 100;
const TAU = Math.PI * 2;
const SAMPLE_COUNT = 48;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type Point = { x: number; y: number };
type RevealState = {
  target: Point;
  center: Point;
  trail: Point;
  radius: number;
  active: boolean;
  touch: number | null;
  lastTime: number;
  elapsed: number;
  frame: number | null;
};

const initialState = (): RevealState => ({
  target: { x: 0, y: 0 },
  center: { x: 0, y: 0 },
  trail: { x: 0, y: 0 },
  radius: 0,
  active: false,
  touch: null,
  lastTime: 0,
  elapsed: 0,
  frame: null,
});

// Continuous angular noise (rather than random per-frame points) gives
// coherent liquid lobes. The motion vector stretches the trailing edge.
function boundary(angle: number, time: number, state: RevealState): Point {
  const wave = 1
    + 0.17 * Math.sin(3 * angle + time * 1.9 + 0.7)
    + 0.10 * Math.sin(5 * angle - time * 2.4)
    + 0.055 * Math.sin(9 * angle + time * 1.3 + 2.2)
    + 0.025 * Math.sin(15 * angle - time * 2.1);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const stretch = Math.max(0, dx * state.trail.x + dy * state.trail.y) * 0.48;
  const radius = Math.max(0, state.radius * wave + stretch * state.radius / RADIUS);
  return { x: state.center.x + dx * radius, y: state.center.y + dy * radius };
}

function organicPath(ctx: CanvasRenderingContext2D, state: RevealState, time: number) {
  const points = Array.from({ length: SAMPLE_COUNT }, (_, i) =>
    boundary(i * TAU / SAMPLE_COUNT, time, state)
  );
  const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = midpoint(points[points.length - 1], points[0]);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  points.forEach((p, i) => {
    const next = midpoint(p, points[(i + 1) % points.length]);
    ctx.quadraticCurveTo(p.x, p.y, next.x, next.y);
  });
  ctx.closePath();
}

// A few tapered, asymmetrical strands grow out of the mask's lobes.
// Only the strands (not a circular outline) get the dark purple edge tint.
function drawTendrils(ctx: CanvasRenderingContext2D, state: RevealState, time: number) {
  const growth = state.radius / RADIUS;
  const speed = Math.hypot(state.trail.x, state.trail.y);
  for (let i = 0; i < 5; i++) {
    const angle = i * TAU / 5 + 0.55 + Math.sin(time * 0.85 + i * 1.7) * 0.30;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const nx = -dy, ny = dx;
    const edge = boundary(angle, time, state);
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.1 + i * 2.3);
    const trailing = Math.max(0, dx * state.trail.x + dy * state.trail.y);
    const length = (9 + pulse * 19 + trailing * 0.35) * growth;
    const width = (3.2 + pulse * 2.4 + Math.min(speed, 32) * 0.035) * growth;
    const bend = Math.sin(time * 2.2 + i * 2.1) * 11 * growth;
    const bx = edge.x - dx * 11 * growth, by = edge.y - dy * 11 * growth;
    const tx = edge.x + dx * length + nx * bend, ty = edge.y + dy * length + ny * bend;
    if (length < 0.5) continue;
    const grad = ctx.createLinearGradient(bx, by, tx, ty);
    grad.addColorStop(0, "rgba(8, 5, 14, 0.94)");
    grad.addColorStop(0.7, "rgba(19, 9, 29, 0.88)");
    grad.addColorStop(1, "rgba(43, 20, 55, 0.48)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx + nx * width, by + ny * width);
    ctx.bezierCurveTo(
      edge.x + nx * width * 1.4, edge.y + ny * width * 1.4,
      tx - dx * length * 0.35 + nx * width * 0.4, ty - dy * length * 0.35 + ny * width * 0.4,
      tx, ty
    );
    ctx.bezierCurveTo(
      tx - dx * length * 0.28 - nx * width * 0.3, ty - dy * length * 0.28 - ny * width * 0.3,
      edge.x - nx * width * 0.9, edge.y - ny * width * 0.9,
      bx - nx * width, by - ny * width
    );
    ctx.closePath();
    ctx.fill();
  }
}

const SymbioteProfile = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const stateRef = useRef<RevealState>(initialState());
  const reducedRef = useRef(false);
  const requestFrameRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // Original photo remains visible if canvas is unavailable.
    const state = stateRef.current;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      reducedRef.current = motionPreference.matches;
      if (state.active || state.radius > 0) requestFrameRef.current();
    };
    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const render = (now: number) => {
      state.frame = null;
      const image = imageRef.current;
      if (!image?.complete || !image.naturalWidth) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) { state.radius = 0; clear(); return; }
      const reduced = reducedRef.current;
      const dt = state.lastTime ? clamp(now - state.lastTime, 1, 40) : 16.7;
      state.lastTime = now;
      if (!reduced) state.elapsed += dt / 1000;
      const follow = reduced ? 1 : 1 - Math.exp(-dt / 45);
      const growth = reduced ? 1 : 1 - Math.exp(-dt / (state.active ? 65 : 85));
      const dx = state.target.x - state.center.x;
      const dy = state.target.y - state.center.y;
      state.center.x += dx * follow;
      state.center.y += dy * follow;
      const drag = reduced ? 1 : 1 - Math.exp(-dt / 85);
      state.trail.x += ((state.active && !reduced ? clamp(-dx, -38, 38) : 0) - state.trail.x) * drag;
      state.trail.y += ((state.active && !reduced ? clamp(-dy, -38, 38) : 0) - state.trail.y) * drag;
      state.radius += ((state.active ? RADIUS : 0) - state.radius) * growth;
      if (!state.active && state.radius < 0.7) {
        state.radius = 0;
        state.lastTime = 0;
        state.trail = { x: 0, y: 0 };
        clear();
        return;
      }

      // Cap pixel density to keep the small mask inexpensive on mobile.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      clear();
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const time = reduced ? 0 : state.elapsed;

      // Build a feathered alpha mask, then fill it with the fixed cover crop.
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#fff";
      ctx.shadowBlur = 5 * dpr;
      organicPath(ctx, state, time);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowColor = "transparent";
      ctx.globalCompositeOperation = "source-in";
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
      ctx.drawImage(image, (width - iw) / 2, (height - ih) / 2, iw, ih);

      // Draw dark tapered edge accents behind the revealed image.
      ctx.globalCompositeOperation = "destination-over";
      drawTendrils(ctx, state, time);
      ctx.globalCompositeOperation = "source-over";

      if (!reduced && (state.active || state.radius > 0)) {
        state.frame = requestAnimationFrame(render);
      }
    };

    const requestFrame = () => {
      if (state.frame === null && !document.hidden) state.frame = requestAnimationFrame(render);
    };
    requestFrameRef.current = requestFrame;
    const reset = () => {
      if (state.frame !== null) cancelAnimationFrame(state.frame);
      state.frame = null;
      state.active = false;
      state.radius = 0;
      state.touch = null;
      state.lastTime = 0;
      state.trail = { x: 0, y: 0 };
      clear();
    };
    const onVisibility = () => { if (document.hidden) reset(); };
    syncPreference();
    motionPreference.addEventListener("change", syncPreference);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", reset);
    const resize = new ResizeObserver(() => {
      if (state.active || state.radius > 0) requestFrame();
    });
    resize.observe(canvas);
    return () => {
      resize.disconnect();
      reset();
      requestFrameRef.current = () => {};
      motionPreference.removeEventListener("change", syncPreference);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", reset);
    };
  }, []);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    if (event.pointerType === "touch" && state.touch !== event.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const point = {
      x: (event.clientX - rect.left) * canvas.clientWidth / rect.width,
      y: (event.clientY - rect.top) * canvas.clientHeight / rect.height,
    };
    if (!state.active && state.radius < 1) {
      state.center = { ...point };
      state.trail = { x: 0, y: 0 };
      state.lastTime = 0;
    }
    state.active = true;
    state.target = point;
    requestFrameRef.current();
  };

  const leave = () => {
    stateRef.current.active = false;
    requestFrameRef.current();
  };
  const touchStart = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    stateRef.current.touch = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    move(event);
  };
  const touchEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (stateRef.current.touch !== event.pointerId) return;
    stateRef.current.touch = null;
    leave();
  };

  return (
    <div
      className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-border/50"
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerDown={touchStart}
      onPointerUp={touchEnd}
      onPointerCancel={touchEnd}
      onLostPointerCapture={touchEnd}
    >
      <img src={profileImage} alt="Arjun Kurapati" loading="eager" decoding="async" draggable={false} className="w-full h-full object-cover" />
      <img
        ref={imageRef}
        src={spidermanImage}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        draggable={false}
        onLoad={() => { if (stateRef.current.active) requestFrameRef.current(); }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
    </div>
  );
};

export default SymbioteProfile;
