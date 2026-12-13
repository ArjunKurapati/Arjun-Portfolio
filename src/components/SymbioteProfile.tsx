import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import profileImage from "@/assets/profile.jpg";
import spidermanImage from "@/assets/profile-spiderman.png";

const RADIUS = 100;
const TAU = Math.PI * 2;
const DOT_SPACING = 9;
const ROW_SPACING = DOT_SPACING * Math.sqrt(3) / 2;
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

// Image-space halftone: grid positions never follow the pointer.
// Only the dot radii change, so the actual photographs stay stationary.
const smoothstep = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

function halftoneMask(ctx: CanvasRenderingContext2D, state: RevealState, time: number, width: number, height: number) {
  const { x: cx, y: cy } = state.center;
  const radius = state.radius;
  const tailX = state.trail.x * 0.32;
  const tailY = state.trail.y * 0.32;
  const reach = radius + Math.hypot(tailX, tailY) + DOT_SPACING;
  const minRow = Math.max(0, Math.floor((cy - reach) / ROW_SPACING));
  const maxRow = Math.min(Math.ceil(height / ROW_SPACING), Math.ceil((cy + reach) / ROW_SPACING));
  ctx.fillStyle = "#fff";
  ctx.globalAlpha = smoothstep(radius / 12);
  ctx.beginPath();
  // The overlapping inner dots merge into a fully revealed centre.
  ctx.moveTo(cx + radius * 0.42, cy);
  ctx.arc(cx, cy, radius * 0.42, 0, TAU);
  for (let row = minRow; row <= maxRow; row++) {
    const y = row * ROW_SPACING;
    const offset = (row % 2) * DOT_SPACING * 0.5;
    const minCol = Math.max(-1, Math.floor((cx - reach - offset) / DOT_SPACING));
    const maxCol = Math.min(Math.ceil(width / DOT_SPACING), Math.ceil((cx + reach - offset) / DOT_SPACING));
    for (let col = minCol; col <= maxCol; col++) {
      const x = col * DOT_SPACING + offset;
      const dx = x - cx, dy = y - cy;
      const direct = Math.hypot(dx, dy);
      const trail = Math.hypot(dx - tailX, dy - tailY);
      // A gentle wake stretches the dissolve but leaves the dots anchored.
      const distance = Math.min(direct, trail + 4) / Math.max(radius, 0.001);
      const ripple = Math.sin(col * 0.81 + row * 0.56 + time * 2.4) * 0.035
        + Math.sin(row * 1.31 - col * 0.42 - time * 1.7) * 0.023;
      const coverage = 1 - smoothstep((distance - 0.48 + ripple * smoothstep((distance - 0.4) / 0.3)) / 0.52);
      const dotRadius = DOT_SPACING * 0.69 * coverage * Math.min(1, radius / 24);
      if (dotRadius < 0.18) continue;
      ctx.moveTo(x + dotRadius, y);
      ctx.arc(x, y, dotRadius, 0, TAU);
    }
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}

function tintTransition(ctx: CanvasRenderingContext2D, state: RevealState) {
  const { x, y } = state.center;
  const r = state.radius + Math.hypot(state.trail.x, state.trail.y) * 0.32;
  if (r < 1) return;
  // Source-atop preserves the mask alpha; colour only exists inside revealed
  // image pixels, never as an outline or floating decoration.
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, "rgba(117, 67, 207, 0)");
  gradient.addColorStop(0.49, "rgba(117, 67, 207, 0)");
  gradient.addColorStop(0.65, "rgba(151, 83, 236, 0.13)");
  gradient.addColorStop(0.83, "rgba(58, 115, 235, 0.20)");
  gradient.addColorStop(1, "rgba(65, 216, 235, 0.25)");
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r - DOT_SPACING, y - r - DOT_SPACING, (r + DOT_SPACING) * 2, (r + DOT_SPACING) * 2);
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

      // Use the halftone dots as the actual alpha mask, not decorative particles.
      halftoneMask(ctx, state, time, width, height);
      ctx.globalCompositeOperation = "source-in";
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
      ctx.drawImage(image, (width - iw) / 2, (height - ih) / 2, iw, ih);

      // Tint only the partially dissolved image dots.
      tintTransition(ctx, state);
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
      style={{ touchAction: "pan-y pinch-zoom" }}
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerDown={touchStart}
      onPointerUp={touchEnd}
      onPointerCancel={(event) => {
        touchEnd(event);
        leave();
      }}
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
