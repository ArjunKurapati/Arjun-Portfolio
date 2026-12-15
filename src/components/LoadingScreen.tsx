import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  onReveal: () => void;
  onComplete: () => void;
}

const LoadingScreen = ({ onReveal, onComplete }: LoadingScreenProps) => {
  const [phase, setPhase] = useState<"loading" | "ready" | "merging" | "reveal">("loading");
  const [near, setNear] = useState(false);
  const mascot = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLButtonElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const clicked = useRef(false);
  const startReveal = useRef<() => void>(() => {});
  const callbacks = useRef({ onReveal, onComplete });
  callbacks.current = { onReveal, onComplete };

  useEffect(() => {
    let disposed = false;
    let started = false;
    let mediaReady = false;
    let timeReady = false;
    let fallback = 0, minimum = 0, auto = 0, merge = 0, finish = 0;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const video = document.querySelector<HTMLVideoElement>("#home video");
    const complete = () => {
      if (disposed) return;
      callbacks.current.onReveal();
      callbacks.current.onComplete();
    };
    const launch = () => {
      if (disposed || started || !mediaReady || !timeReady) return;
      started = true;
      window.clearTimeout(auto);
      if (preference.matches) { complete(); return; }
      setPhase("merging");
      merge = window.setTimeout(() => {
        if (disposed) return;
        callbacks.current.onReveal();
        setPhase("reveal");
        finish = window.setTimeout(complete, 1050);
      }, 320);
    };
    startReveal.current = launch;
    const ready = () => {
      if (disposed || started || !timeReady || !mediaReady) return;
      setPhase("ready");
      if (clicked.current) launch();
      else if (!auto) auto = window.setTimeout(launch, 1150);
    };
    const media = () => { mediaReady = true; window.clearTimeout(fallback); ready(); };
    const skip = () => {
      if (!preference.matches || disposed) return;
      started = true;
      complete();
    };
    if (preference.matches) { complete(); return; }
    preference.addEventListener("change", skip);
    if (!video || video.readyState >= 2 || video.error) media();
    else {
      video.addEventListener("loadeddata", media, { once: true });
      video.addEventListener("canplay", media, { once: true });
      video.addEventListener("error", media, { once: true });
      fallback = window.setTimeout(media, 7000);
    }
    minimum = window.setTimeout(() => { timeReady = true; ready(); }, 1350);
    return () => {
      disposed = true;
      [fallback, minimum, auto, merge, finish].forEach(id => window.clearTimeout(id));
      preference.removeEventListener("change", skip);
      video?.removeEventListener("loadeddata", media);
      video?.removeEventListener("canplay", media);
      video?.removeEventListener("error", media);
    };
  }, []);

  useEffect(() => {
    if (phase !== "loading" && phase !== "ready") return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!media.matches || reduced.matches) return;
    let frame = 0;
    let x = window.innerWidth * .5 - 120, y = window.innerHeight * .5 + 90;
    target.current = { x, y };
    let previous = performance.now();
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = dots.current?.getBoundingClientRect();
      if (!rect) return;
      const close = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2)) < 110;
      setNear(close);
      target.current = { x: Math.max(24, Math.min(window.innerWidth - 24, event.clientX - 22)), y: Math.max(24, Math.min(window.innerHeight - 24, event.clientY + 25)) };
    };
    const tick = (now: number) => {
      const dt = Math.min(40, now - previous);
      previous = now;
      const dx = target.current.x - x, dy = target.current.y - y;
      const distance = Math.hypot(dx, dy);
      const step = Math.min(distance, dt * .52);
      if (distance > .1) { x += dx / distance * step; y += dy / distance * step; }
      if (mascot.current) {
        mascot.current.style.transform = "translate3d(" + x + "px," + y + "px,0)";
        mascot.current.dataset.running = distance > 5 ? "true" : "false";
        mascot.current.dataset.facing = dx < -1 ? "left" : dx > 1 ? "right" : mascot.current.dataset.facing || "right";
      }
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, [phase === "loading" || phase === "ready"]);

  const activate = () => { clicked.current = true; startReveal.current(); };
  return (
    <div className="reconstruction-screen liquid-intro" data-phase={phase}>
      <div className="liquid-cover" aria-hidden="true" />
      <svg className="liquid-defs" aria-hidden="true" width="0" height="0">
        <defs><filter id="intro-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8"/></filter></defs>
      </svg>
      <button ref={dots} className="liquid-dots-button" onClick={activate} aria-label={phase === "loading" ? "Loading portfolio, click to enter when ready" : "Enter portfolio"} disabled={phase === "merging" || phase === "reveal"}>
        <span className="liquid-dots" aria-hidden="true"><i/><i/><i/><i/></span>
      </button>
      <span className="liquid-hint" data-visible={near && phase === "ready" ? "true" : "false"} aria-hidden="true">Click the dots</span>
      <div ref={mascot} className="liquid-mascot" data-near={near ? "true" : "false"} aria-hidden="true">
        <svg className="liquid-runner" viewBox="0 0 48 48" fill="none">
          <ellipse cx="24" cy="44" rx="12" ry="2" fill="#120d21" opacity=".6"/>
          <g className="runner-body">
            <rect x="14" y="5" width="22" height="19" rx="8" fill="#b89af7" stroke="#e5d9ff" strokeWidth="1.5"/>
            <rect x="19" y="10" width="16" height="9" rx="4" fill="#28203b"/>
            <circle cx="30" cy="14" r="2" fill="#f1e7ff"/>
            <path d="M23 24L19 34H30L33 24Z" fill="#8c61d5"/>
            <path className="runner-arm" d="M20 26L12 31" stroke="#c5a7ff" strokeWidth="4" strokeLinecap="round"/>
            <path className="runner-arm runner-other" d="M31 26L38 31" stroke="#c5a7ff" strokeWidth="4" strokeLinecap="round"/>
            <path className="runner-leg" d="M22 33L17 41H12" stroke="#d8c4ff" strokeWidth="4" strokeLinecap="round"/>
            <path className="runner-leg runner-other" d="M28 33L33 41H38" stroke="#d8c4ff" strokeWidth="4" strokeLinecap="round"/>
          </g>
        </svg>
        <svg className="liquid-finger" viewBox="0 0 48 48" fill="none"><path d="M19 24V9a4 4 0 0 1 8 0v13l3-3 5 3 5 5v8c0 7-5 10-11 10h-6c-4 0-7-3-10-7l-6-9a4 4 0 0 1 6-5l6 6" fill="#c9adff" stroke="#f0e5ff" strokeWidth="2" strokeLinejoin="round"/><path d="M23 1V3M11 7l4 3M35 7l-4 3" stroke="#c9adff" strokeWidth="2" strokeLinecap="round"/></svg>
      </div>
    </div>
  );
};
export default LoadingScreen;
