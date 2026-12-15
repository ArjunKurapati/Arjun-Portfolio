import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  onReveal: () => void;
  onComplete: () => void;
}

const LoadingScreen = ({ onReveal, onComplete }: LoadingScreenProps) => {
  const [phase, setPhase] = useState<"loading" | "ready" | "merging" | "reveal">("loading");
  const [near, setNear] = useState(false);
  const interactive = phase === "loading" || phase === "ready";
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
      else if (!auto) auto = window.setTimeout(launch, 2600);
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
    if (!interactive) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!media.matches || reduced.matches) return;
    let frame = 0;
    let x = window.innerWidth * .5 - 120, y = window.innerHeight * .5 + 90;
    target.current = { x, y };
    let previous = performance.now();
    let vx = 0, vy = 0;
    let facing = "right";
    let wasRunning = false;
    let landingUntil = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = dots.current?.getBoundingClientRect();
      if (!rect) return;
      const close = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2)) < 110;
      setNear(close);
      target.current = close
        ? { x: rect.left + rect.width / 2, y: rect.bottom + 12 }
        : { x: Math.max(30, Math.min(window.innerWidth - 30, event.clientX - 26)), y: Math.max(30, Math.min(window.innerHeight - 30, event.clientY + 30)) };
    };
    const tick = (now: number) => {
      const dt = Math.min(40, now - previous);
      previous = now;
      const dx = target.current.x - x, dy = target.current.y - y;
      const distance = Math.hypot(dx, dy);
      const speed = Math.min(.85, distance * .012);
      const easing = 1 - Math.exp(-dt / 85);
      vx += ((distance > .5 ? dx / distance * speed : 0) - vx) * easing;
      vy += ((distance > .5 ? dy / distance * speed : 0) - vy) * easing;
      if (distance < 1.5 && Math.hypot(vx, vy) < .06) { x = target.current.x; y = target.current.y; vx = 0; vy = 0; }
      else { x += vx * dt; y += vy * dt; }
      x = Math.max(30, Math.min(window.innerWidth - 30, x));
      y = Math.max(30, Math.min(window.innerHeight - 30, y));
      const running = Math.hypot(vx, vy) > .09;
      if (running && Math.abs(vx) > .045) facing = vx < 0 ? "left" : "right";
      if (wasRunning && !running) landingUntil = now + 200;
      wasRunning = running;
      if (mascot.current) {
        mascot.current.style.transform = "translate3d(" + x + "px," + y + "px,0)";
        mascot.current.dataset.running = String(running);
        mascot.current.dataset.facing = facing;
        mascot.current.dataset.landing = String(now < landingUntil);
      }
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, [interactive]);

  const activate = () => { clicked.current = true; startReveal.current(); };
  return (
    <div className="reconstruction-screen liquid-intro" data-phase={phase}>
      <div className="liquid-cover" aria-hidden="true" />
      <svg className="liquid-defs" aria-hidden="true" width="0" height="0">
        <defs><filter id="intro-goo" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8"/></filter></defs>
      </svg>
      <button ref={dots} className="liquid-dots-button" onClick={activate} aria-label={phase === "loading" ? "Loading portfolio, click to enter when ready" : "Enter portfolio"} disabled={phase === "merging" || phase === "reveal"}>
        <span className="liquid-dots" aria-hidden="true"><i/><i/><i/><i/></span>
      </button>
      <span className="liquid-hint" data-visible={phase === "ready" ? "true" : "false"} aria-hidden="true">Click the dots</span>
      <div ref={mascot} className="liquid-mascot" data-near={near ? "true" : "false"} aria-hidden="true">
        <svg className="liquid-runner" viewBox="0 0 64 64" fill="none">
          <defs><linearGradient id="runner-shell" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e2ceff"/><stop offset="1" stopColor="#9364de"/></linearGradient><linearGradient id="runner-visor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#322446"/><stop offset="1" stopColor="#171225"/></linearGradient></defs>
          <ellipse cx="32" cy="60" rx="17" ry="3" fill="#0a0714" opacity=".55"/>
          <g className="runner-body">
            <path d="M31 10V5L37 3" stroke="#c6a6ff" strokeWidth="2.5" strokeLinecap="round"/><circle cx="38" cy="3" r="2.8" fill="#e5d5ff"/>
            <rect x="13" y="13" width="5" height="13" rx="2.5" fill="#8960cc"/>
            <rect x="46" y="13" width="5" height="13" rx="2.5" fill="#8960cc"/>
            <rect x="16" y="8" width="32" height="28" rx="12" fill="url(#runner-shell)" stroke="#eadbff" strokeWidth="1.3"/>
            <path d="M21 16Q25 11 34 12" stroke="#f2e6ff" strokeWidth="2" strokeLinecap="round" opacity=".7"/>
            <rect x="21" y="16" width="24" height="15" rx="7" fill="url(#runner-visor)"/>
            <g className="runner-eyes" fill="#d8f5ff"><rect x="26" y="20" width="4" height="6" rx="2"/><rect x="35" y="20" width="4" height="6" rx="2"/></g>
            <path d="M31 28Q33 29.5 35 28" stroke="#d3baff" strokeWidth="1.1" strokeLinecap="round"/>
            <rect x="23" y="35" width="19" height="15" rx="6" fill="url(#runner-shell)" stroke="#bda0ec" strokeWidth="1"/>
            <path d="M29 40h7l-3.5 5Z" fill="#eee1ff"/>
            <path className="runner-arm" d="M23 39L16 46" stroke="#bca0f4" strokeWidth="5" strokeLinecap="round"/>
            <path className="runner-arm runner-other" d="M42 39L49 46" stroke="#bca0f4" strokeWidth="5" strokeLinecap="round"/>
            <path className="runner-leg" d="M28 49L23 57H18" stroke="#d8c4ff" strokeWidth="5" strokeLinecap="round"/>
            <path className="runner-leg runner-other" d="M37 49L42 57H47" stroke="#d8c4ff" strokeWidth="5" strokeLinecap="round"/>
          </g>
        </svg>
        <svg className="liquid-finger" viewBox="0 0 48 48" fill="none"><path d="M19 24V9a4 4 0 0 1 8 0v13l3-3 5 3 5 5v8c0 7-5 10-11 10h-6c-4 0-7-3-10-7l-6-9a4 4 0 0 1 6-5l6 6" fill="#c9adff" stroke="#f0e5ff" strokeWidth="2" strokeLinejoin="round"/><path d="M23 1V3M11 7l4 3M35 7l-4 3" stroke="#c9adff" strokeWidth="2" strokeLinecap="round"/></svg>
      </div>
    </div>
  );
};
export default LoadingScreen;
