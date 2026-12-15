import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  onReveal: () => void;
  onComplete: () => void;
}

const COUNT_DURATION = 1800;
const MEDIA_TIMEOUT = 7000;
const HOLD_DURATION = 220;
const REVEAL_DURATION = 1350;

const LoadingScreen = ({ onReveal, onComplete }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [revealing, setRevealing] = useState(false);
  const callbacks = useRef({ onReveal, onComplete });
  callbacks.current = { onReveal, onComplete };

  useEffect(() => {
    let disposed = false;
    let started = false;
    let mediaReady = false;
    let countReady = false;
    let frame = 0;
    let deadline = 0;
    let revealTimer = 0;
    let holdTimer = 0;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const video = document.querySelector<HTMLVideoElement>("#home video");
    const start = performance.now();

    const complete = () => {
      if (disposed) return;
      callbacks.current.onReveal();
      callbacks.current.onComplete();
    };
    const tryReveal = () => {
      if (disposed || started || !mediaReady || !countReady) return;
      started = true;
      window.clearTimeout(deadline);
      setProgress(100);
      if (preference.matches) { complete(); return; }
      holdTimer = window.setTimeout(() => {
        if (disposed) return;
        callbacks.current.onReveal();
        setRevealing(true);
        revealTimer = window.setTimeout(complete, REVEAL_DURATION);
      }, HOLD_DURATION);
    };
    const ready = () => {
      mediaReady = true;
      tryReveal();
    };
    const tick = (now: number) => {
      if (disposed || started) return;
      const elapsed = now - start;
      countReady = elapsed >= COUNT_DURATION;
      setProgress(Math.min(99, Math.floor(elapsed / COUNT_DURATION * 100)));
      if (countReady) tryReveal();
      else frame = requestAnimationFrame(tick);
    };
    const skipMotion = () => {
      if (!preference.matches || disposed) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(revealTimer);
      window.clearTimeout(holdTimer);
      window.clearTimeout(deadline);
      started = true;
      complete();
    };

    if (preference.matches) { complete(); return; }
    preference.addEventListener("change", skipMotion);
    if (!video || video.readyState >= 2 || video.error) ready();
    else {
      video.addEventListener("loadeddata", ready, { once: true });
      video.addEventListener("canplay", ready, { once: true });
      video.addEventListener("error", ready, { once: true });
      // Bounded fallback for a failed or very slow connection.
      deadline = window.setTimeout(ready, MEDIA_TIMEOUT);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(deadline);
      window.clearTimeout(revealTimer);
      window.clearTimeout(holdTimer);
      preference.removeEventListener("change", skipMotion);
      video?.removeEventListener("loadeddata", ready);
      video?.removeEventListener("canplay", ready);
      video?.removeEventListener("error", ready);
    };
  }, []);

  return (
    <div className="reconstruction-screen digital-intro" data-reveal={revealing ? "true" : "false"} role="status" aria-label="Loading portfolio">
      <div className="digital-intro-mask" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="digital-intro-readout">
        <div className="digital-intro-track" role="progressbar" aria-label="Loading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="digital-intro-fill" style={{ width: progress + "%" }} />
        </div>
        <span className="digital-intro-number" data-text={progress + "%"}>{progress}%</span>
      </div>
    </div>
  );
};

export default LoadingScreen;
