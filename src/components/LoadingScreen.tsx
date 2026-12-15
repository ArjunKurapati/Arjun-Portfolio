import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  onComplete: () => void;
}

const BUILD_DURATION = 3000;

const messages = [
  "Establishing Level Grid...",
  "Assembling Greybox Geometry...",
  "Mapping Traversal Routes...",
  "Validating Player Flow...",
  "Level Ready — Explore",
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
    <g className="reconstruction-block" style={{ "--build-delay": Math.round(delay * 2.35) + "ms" } as CSSProperties}>
      <polygon className="reconstruction-contact" points={points(project(x,y,z), b, c, e)} fill="#0c0917" opacity=".45" transform="translate(4 3)" />
      <polygon points={points(D, C, c, e)} fill={leftFill} />
      <polygon points={points(B, C, c, b)} fill={rightFill} />
      <polygon points={points(A, B, C, D)} fill={topFill} />
      <g fill="none" stroke={accent ? "#b99af8" : "#a18ac8"} strokeOpacity={accent ? 0.88 : 0.58} strokeWidth="0.85" strokeLinejoin="round">
        <path d={`M${A} L${B} L${C} L${D} Z M${B} L${b} L${c} L${C} M${D} L${e} L${c}`} />
        <path className="reconstruction-connection" d={`M${A} L${B} L${C} L${D} Z`} stroke="#e2caff" strokeWidth="1.8" />
      </g>
    </g>
  );
}

function MiniatureLevel() {
  const id = useId().replace(/:/g, "");
  const fill = (name: string) => `url(#${id}-${name})`;
  const outline = points(project(0, 0), project(10, 0), project(10, 10), project(0, 10));
  const routePath = `M${project(4.8, 9.4, .02)} L${project(4.8, 5.4, .02)} L${project(3.4, 5.4, .02)} L${project(3.4, 3.6, .02)}`;
  const reducedMotion = useReducedMotion();
  return (
    <svg viewBox="0 0 500 350" aria-hidden="true" focusable="false" className="reconstruction-level">
      <defs>
        <radialGradient id={id + "-ambient"}>
          <stop offset="0%" stopColor="#7c3aed" stopOpacity=".30" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-floor"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#252039" /><stop offset="1" stopColor="#151220" />
        </linearGradient>
        <linearGradient id={id + "-top"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#c9c4d7" /><stop offset=".42" stopColor="#a19ab4" /><stop offset="1" stopColor="#736b8b" />
        </linearGradient>
        <linearGradient id={id + "-left"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#625d79" /><stop offset=".16" stopColor="#56516d" /><stop offset="1" stopColor="#292337" />
        </linearGradient>
        <linearGradient id={id + "-right"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#978ba9" /><stop offset=".18" stopColor="#77708f" /><stop offset="1" stopColor="#40364e" />
        </linearGradient>
      </defs>
      <ellipse cx="250" cy="224" rx="242" ry="124" fill={fill("ambient")} />
      <ellipse cx="250" cy="261" rx="167" ry="61" fill="#090611" opacity=".32" />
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
          <path className="reconstruction-route-base" d={`M${project(4.8, 9.4, .02)} L${project(4.8, 5.4, .02)} L${project(3.4, 5.4, .02)} L${project(3.4, 3.6, .02)}`} strokeDasharray="4 5" opacity=".65" />
          <path className="reconstruction-route-trace" d={`M${project(4.8, 9.4, .02)} L${project(4.8, 5.4, .02)} L${project(3.4, 5.4, .02)} L${project(3.4, 3.6, .02)}`} pathLength="100" stroke="#d2baff" strokeWidth="2.2" />
          <path className="reconstruction-arrow-end" d={`M${project(3.05, 4.05, .02)} L${project(3.4, 3.6, .02)} L${project(3.75, 4.05, .02)}`} />
          {!reducedMotion && <g className="reconstruction-travelling-arrow" opacity="0">
            <path d="M-5 -3.5 L1 0 L-5 3.5" stroke="#ebd8ff" strokeWidth="2.2" />
            <animateMotion path={routePath} begin="1.45s" dur=".85s" rotate="auto" calcMode="paced" fill="freeze" />
          </g>}
          <circle cx={project(4.8, 9.4)[0]} cy={project(4.8, 9.4)[1]} r="3" fill="#a78bfa" stroke="none" />
        </g>
      </g>
      {blocks.map((block, i) => <Greybox key={i} block={block} topFill={fill("top")} leftFill={fill("left")} rightFill={fill("right")} />)}
      <polygon className="reconstruction-energy" points={outline} fill="none" stroke="#bd92ff" strokeWidth="2" />
      <g className="reconstruction-finish" fill="none" stroke="#b99af8" strokeWidth="1.2" opacity=".8">
        <path d={`M${project(5.8, 1.5, 1.67)} L${project(9.4, 1.5, 1.67)} M${project(5.8, 4.6, 1.67)} L${project(9.4, 4.6, 1.67)}`} />
        <path d={`M${project(0, 0)} L${project(0, 1)} M${project(0, 0)} L${project(1, 0)} M${project(10, 10)} L${project(9, 10)} M${project(10, 10)} L${project(10, 9)}`} strokeWidth="2" />
      </g>
    </svg>
  );
}

const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    let finished = false;
    let mediaReady = false;
    let buildReady = false;
    let video: HTMLVideoElement | null = null;
    let mediaTimeout: number | undefined;
    let frame: number | undefined;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Allow the short cinematic build on the homepage, while direct
    // project visits and reduced-motion users retain immediate loading.
    const duration = window.location.pathname === "/" && !preference.matches ? BUILD_DURATION : 0;
    const startTime = performance.now();

    const finish = () => {
      if (finished || !mediaReady || !buildReady) return;
      finished = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      if (mediaTimeout !== undefined) window.clearTimeout(mediaTimeout);
      setProgress(100);
      completeRef.current();
    };
    const markMediaReady = () => {
      mediaReady = true;
      if (mediaTimeout !== undefined) window.clearTimeout(mediaTimeout);
      finish();
    };
    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - startTime;
      if (elapsed >= duration) {
        buildReady = true;
        setProgress(99);
        finish();
      } else {
        setProgress(Math.min(99, Math.floor(elapsed / duration * 100)));
        frame = requestAnimationFrame(tick);
      }
    };
    const checkReady = () => {
      if (window.location.pathname !== "/" || preference.matches) { markMediaReady(); return; }
      video = document.querySelector<HTMLVideoElement>("#home video");
      if (!video || video.readyState >= 1 || video.error) { markMediaReady(); return; }
      video.addEventListener("loadedmetadata", markMediaReady, { once: true });
      video.addEventListener("error", markMediaReady, { once: true });
      // Media loads concurrently with the animation, not after it.
      mediaTimeout = window.setTimeout(markMediaReady, 1800);
    };
    const onPreferenceChange = () => {
      if (preference.matches) {
        buildReady = true;
        markMediaReady();
      }
    };
    preference.addEventListener("change", onPreferenceChange);
    if (duration === 0) buildReady = true;
    else frame = requestAnimationFrame(tick);
    // React is already mounted. Never wait for the full background video.
    checkReady();
    return () => {
      finished = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      if (mediaTimeout !== undefined) window.clearTimeout(mediaTimeout);
      preference.removeEventListener("change", onPreferenceChange);
      video?.removeEventListener("loadedmetadata", markMediaReady);
      video?.removeEventListener("error", markMediaReady);
    };
  }, []);

  const displayedProgress = isPresent ? progress : 100;
  const phase = displayedProgress >= 100 ? 4 : displayedProgress >= 73 ? 3 : displayedProgress >= 39 ? 2 : displayedProgress >= 13 ? 1 : 0;

  return (
    <motion.div
      className="reconstruction-screen fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background px-5"
      data-ready={!isPresent ? "true" : "false"}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.42, ease: "easeInOut" }}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      role="status"
      aria-label="Level reconstruction loading screen"
    >
      <div className="reconstruction-content w-full text-center">
        <h1 className="font-display text-2xl font-bold tracking-[0.18em] text-foreground sm:text-4xl">ARJUN KURAPATI</h1>
        <p className="mt-2 font-heading text-xs tracking-wide text-muted-foreground sm:text-sm">Game Designer &amp; Level Designer</p>
        <MiniatureLevel />
        <p key={phase} className="reconstruction-message font-body text-sm tracking-wide text-primary" aria-live="polite">{messages[phase]}</p>
        <div className="reconstruction-progress mx-auto mt-4 w-full max-w-[280px]">
          <div className="flex items-center justify-between font-body text-[11px] tracking-wider text-muted-foreground">
            <span>RECONSTRUCTING LEVEL</span>
            <span className="font-heading tabular-nums text-primary">{displayedProgress}%</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label="Level reconstruction progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={displayedProgress}>
            <div className="reconstruction-progress-fill h-full rounded-full bg-gradient-to-r from-primary via-violet-400 to-purple-300" style={{ width: displayedProgress + "%" }} />
          </div>
        </div>
        <div className="reconstruction-validation" aria-label="Illustrative construction stages">
          {[["Geometry Complete", 83], ["Traversal Verified", 88], ["Level Ready", 100]].map(([label, threshold]) => {
            const done = displayedProgress >= Number(threshold);
            return <span key={String(label)} data-complete={done ? "true" : "false"}><span className="reconstruction-check" aria-hidden="true">{done ? "✓" : "·"}</span>{String(label)}</span>;
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
