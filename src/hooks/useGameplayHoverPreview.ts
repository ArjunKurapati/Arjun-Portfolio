import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

const HOVER_DELAY = 4000;
const FADE_DURATION = 300;
let activeStop: (() => void) | null = null;

const canPreview = () =>
  window.location.pathname === "/" &&
  !document.hidden &&
  !document.querySelector(".reconstruction-screen") &&
  window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useGameplayHoverPreview(url?: string) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const timer = useRef<number | undefined>();
  const releaseTimer = useRef<number | undefined>();
  const hovered = useRef(false);
  const generation = useRef(0);
  const [visible, setVisible] = useState(false);

  const release = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    try { video.currentTime = 0; } catch { /* Not loaded yet. */ }
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  }, []);

  const stop = useCallback(() => {
    hovered.current = false;
    generation.current++;
    window.clearTimeout(timer.current);
    window.clearTimeout(releaseTimer.current);
    if (activeStop === stop) activeStop = null;
    const video = videoRef.current;
    video?.pause();
    setVisible(false);
    // Freeze the final frame while the cover fades back in; then release
    // the media and reset to its beginning without a visible jump.
    releaseTimer.current = window.setTimeout(release, FADE_DURATION);
  }, [release]);

  const enter = useCallback((event: PointerEvent<HTMLElement>) => {
    if (!url || event.pointerType !== "mouse" || !canPreview()) return;
    if (hovered.current) return;
    hovered.current = true;
    const token = ++generation.current;
    timer.current = window.setTimeout(() => {
      if (!hovered.current || generation.current !== token || !canPreview()) return;
      const video = videoRef.current;
      if (!video) return;
      if (activeStop && activeStop !== stop) activeStop();
      activeStop = stop;
      window.clearTimeout(releaseTimer.current);
      video.muted = true;
      video.loop = true;
      // No source attribute is set until the complete four-second hover.
      video.src = url;
      video.play().catch(() => {
        if (generation.current === token) stop();
      });
    }, HOVER_DELAY);
  }, [url, stop]);

  const show = useCallback(() => {
    if (hovered.current && activeStop === stop && canPreview()) setVisible(true);
    else stop();
  }, [stop]);

  useEffect(() => {
    if (!url) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const cancelIfUnavailable = () => { if (!canPreview()) stop(); };
    const cancel = () => stop();
    window.addEventListener("openProject", cancel);
    window.addEventListener("popstate", cancel);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancelIfUnavailable);
    motion.addEventListener("change", cancelIfUnavailable);
    hover.addEventListener("change", cancelIfUnavailable);
    return () => {
      generation.current++;
      hovered.current = false;
      window.clearTimeout(timer.current);
      window.clearTimeout(releaseTimer.current);
      if (activeStop === stop) activeStop = null;
      release();
      window.removeEventListener("openProject", cancel);
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancelIfUnavailable);
      motion.removeEventListener("change", cancelIfUnavailable);
      hover.removeEventListener("change", cancelIfUnavailable);
    };
  }, [url, stop, release]);

  return { videoRef, visible, enter, stop, show };
}
