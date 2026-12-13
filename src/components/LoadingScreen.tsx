import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  onComplete: () => void;
}

const messages = [
  "Initializing World...",
  "Building Geometry...",
  "Designing Player Flow...",
  "Finalizing Environment...",
  "Ready to Explore",
];

type Block = { x: number; y: number; w: number; d: number; h: number; delay: number; z?: number; accent?: boolean };

// A fixed orthographic isometric projection: no WebGL, video or external assets.
const project = (x: number, y: number, z = 0) => [250 + (x - y) * 20, 126 + (x + y) * 10 - z * 24];
const points = (...vertices: number[][]) => vertices.map(v => v.join(",")).join(" ");

const blocks: Block[] = [
  // Back and left greybox walls with an open doorway and a central lintel.
  { x: 0.4, y: 0.4, w: 3.3, d: 0.45, h: 3.0, delay: 100 },
  { x: 5.9, y: 0.4, w: 3.7, d: 0.45, h: 3.0, delay: 160 },
  { x: 3.7, y: 0.4, w: 2.2, d: 0.45, h: 0.65, z: 2.35, delay: 390 },
  { x: 0.4, y: 0.85, w: 0.45, d: 3.1, h: 2.4, delay: 220 },
  { x: 0.4, y: 4.0, w: 0.45, d: 2.0, h: 1.5, delay: 280 },
  // Elevated traversal platform, side parapet and freestanding pillars.
  { x: 5.8, y: 1.5, w: 3.6, d: 3.1, h: 1.65, delay: 460, accent: true },
  { x: 9.0, y: 1.5, w: 0.4, d: 2.6, h: 0.65, z: 1.65, delay: 760 },
  { x: 2.0, y: 2.5, w: 0.85, d: 0.85, h: 2.2, delay: 380 },
  { x: 4.1, y: 2.5, w: 0.85, d: 0.85, h: 2.2, delay: 420 },
  { x: 2.0, y: 2.5, w: 2.95, d: 0.85, h: 0.38, z: 2.2, delay: 710, accent: true },
  { x: 2.0, y: 6.1, w: 1.6, d: 1.35, h: 0.65, delay: 640 },
  { x: 2.0, y: 8.0, w: 1.6, d: 0.9, h: 0.28, delay: 720 },
  // Six solid stair treads climb toward the landing.
  ...Array.from({ length: 6 }, (_, i): Block => ({
    x: 6.2, y: 4.6 + i * 0.62, w: 2.5, d: 0.62,
    h: 1.65 * (6 - i) / 7, delay: 540 + (5 - i) * 65,
    accent: true,
  })),
].sort((a, b) => (a.x + a.w + a.y + a.d) - (b.x + b.w + b.y + b.d) || (a.z || 0) - (b.z || 0));

function Greybox({ block, topFill, leftFill, rightFill }: { block: Block; topFill: string; leftFill: string; rightFill: string }) {
  const { x, y, w, d, h, z = 0, delay, accent } = block;
  const A = project(x, y, z + h), B = project(x + w, y, z + h);
  const C = project(x + w, y + d, z + h), D = project(x, y + d, z + h);
  const b = project(x + w, y, z), c = project(x + w, y + d, z), e = project(x, y + d, z);
  return (
    <g className="reconstruction-block" style={{ "--build-delay": delay + "ms" } as CSSProperties}>
      <polygon points={points(D, C, c, e)} fill={leftFill} />
      <polygon points={points(B, C, c, b)} fill={rightFill} />
      <polygon points={points(A, B, C, D)} fill={topFill} />
      <g fill="none" stroke={accent ? "#b99af8" : "#a18ac8"} strokeOpacity={accent ? 0.78 : 0.48} strokeWidth="0.85" strokeLinejoin="round">
        <path d={`M${A} L${B} L${C} L${D} Z M${B} L${b} L${c} L${C} M${D} L${e} L${c}`} />
      </g>
    </g>
  );
}

function MiniatureLevel() {
  const id = useId().replace(/:/g, "");
  const fill = (name: string) => `url(#${id}-${name})`;
  const outline = points(project(0, 0), project(10, 0), project(10, 10), project(0, 10));
  return (
    <svg viewBox="0 0 500 350" aria-hidden="true" focusable="false" className="reconstruction-level">
      <defs>
        <radialGradient id={id + "-ambient"}>
          <stop offset="0%" stopColor="#7c3aed" stopOpacity=".20" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-floor"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#252039" /><stop offset="1" stopColor="#151220" />
        </linearGradient>
        <linearGradient id={id + "-top"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#aaa8b9" /><stop offset="1" stopColor="#727083" />
        </linearGradient>
        <linearGradient id={id + "-left"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#5f5c72" /><stop offset="1" stopColor="#363344" />
        </linearGradient>
        <linearGradient id={id + "-right"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#7b768e" /><stop offset="1" stopColor="#4a455c" />
        </linearGradient>
      </defs>
      <ellipse cx="250" cy="224" rx="242" ry="124" fill={fill("ambient")} />
      <g className="reconstruction-floor">
        <polygon points={points(project(0, 10), project(10, 10), project(10, 10, -0.24), project(0, 10, -0.24))} fill="#211831" />
        <polygon points={points(project(10, 0), project(10, 10), project(10, 10, -0.24), project(10, 0, -0.24))} fill="#181427" />
        <polygon points={outline} fill={fill("floor")} stroke="#a78bfa" strokeWidth="1.2" strokeOpacity=".8" />
        <g stroke="#9166d8" strokeOpacity=".39" strokeWidth=".65">
          {Array.from({ length: 9 }, (_, i) => i + 1).map(i => (
            <path key={i} d={`M${project(i, 0)} L${project(i, 10)} M${project(0, i)} L${project(10, i)}`} />
          ))}
        </g>
        <g className="reconstruction-flow" fill="none" stroke="#b79afc" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${project(4.8, 9.4, .02)} L${project(4.8, 5.4, .02)} L${project(3.4, 5.4, .02)} L${project(3.4, 3.6, .02)}`} strokeDasharray="4 5" opacity=".85" />
          <path d={`M${project(3.05, 4.05, .02)} L${project(3.4, 3.6, .02)} L${project(3.75, 4.05, .02)}`} />
          <circle cx={project(4.8, 9.4)[0]} cy={project(4.8, 9.4)[1]} r="3" fill="#a78bfa" stroke="none" />
        </g>
      </g>
      {blocks.map((block, i) => <Greybox key={i} block={block} topFill={fill("top")} leftFill={fill("left")} rightFill={fill("right")} />)}
      <g className="reconstruction-finish" fill="none" stroke="#b99af8" strokeWidth="1.2" opacity=".8">
        <path d={`M${project(5.8, 1.5, 1.67)} L${project(9.4, 1.5, 1.67)} M${project(5.8, 4.6, 1.67)} L${project(9.4, 4.6, 1.67)}`} />
        <path d={`M${project(0, 0)} L${project(0, 1)} M${project(0, 0)} L${project(1, 0)} M${project(10, 10)} L${project(9, 10)} M${project(10, 10)} L${project(10, 9)}`} strokeWidth="2" />
      </g>
    </svg>
  );
}

const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
  const [phase, setPhase] = useState(0);
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    let finished = false;
    let video: HTMLVideoElement | null = null;
    let timeout: number | undefined;
    const phaseTimers = [180, 520, 1050].map((ms, i) =>
      window.setTimeout(() => setPhase(i + 1), ms)
    );

    const finish = () => {
      if (finished) return;
      finished = true;
      phaseTimers.forEach(window.clearTimeout);
      if (timeout !== undefined) window.clearTimeout(timeout);
      completeRef.current();
    };
    // The React page is already mounted. Only the homepage hero's metadata
    // is a critical media dependency; never wait for the whole video or
    // for unrelated images. Fast/cache hits leave immediately.
    const checkReady = () => {
      if (window.location.pathname !== "/") { finish(); return; }
      video = document.querySelector<HTMLVideoElement>("#home video");
      if (!video || video.readyState >= 1 || video.error) { finish(); return; }
      video.addEventListener("loadedmetadata", finish, { once: true });
      video.addEventListener("error", finish, { once: true });
      // Slow or blocked media must not keep visitors on the loader.
      timeout = window.setTimeout(finish, 1800);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", checkReady, { once: true });
    else checkReady();
    return () => {
      finished = true;
      phaseTimers.forEach(window.clearTimeout);
      if (timeout !== undefined) window.clearTimeout(timeout);
      document.removeEventListener("DOMContentLoaded", checkReady);
      video?.removeEventListener("loadedmetadata", finish);
      video?.removeEventListener("error", finish);
    };
  }, []);

  return (
    <motion.div
      className="reconstruction-screen fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background px-5"
      data-ready={!isPresent ? "true" : "false"}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: "easeOut" }}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="reconstruction-content w-full max-w-lg text-center">
        <h1 className="font-display text-2xl font-bold tracking-[0.18em] text-foreground sm:text-4xl">ARJUN KURAPATI</h1>
        <p className="mt-2 font-heading text-xs tracking-wide text-muted-foreground sm:text-sm">Game Designer &amp; Level Designer</p>
        <MiniatureLevel />
        <p className="reconstruction-message font-body text-sm tracking-wide text-primary">{messages[isPresent ? phase : 4]}</p>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
