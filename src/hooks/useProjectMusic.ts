import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

const MUSIC_URLS: Record<string, string> = {
  "metro-descent": "/music/echos-stella-gameplay.mp3",
  "yokai-tales-fox": "/music/Yokai%20Tales%20Fox%20mp3.mp3",
  "just-my-duck": "/music/just%20My%20Duck.mp3",
};
const VOLUME = 0.25;
const FADE_IN = 450;
const FADE_OUT = 180;

interface MusicController {
  toggle: () => void;
  close: (onClose: () => void) => void | Promise<void>;
}

// One controller per active musical project, independent of level selection.
export const useProjectMusic = (projectId: string | undefined, scopeRef: RefObject<HTMLDivElement>) => {
  const url = projectId ? MUSIC_URLS[projectId] : undefined;
  const active = Boolean(url);
  const controller = useRef<MusicController | null>(null);
  const [playing, setPlaying] = useState(false);
  const [suspended, setSuspended] = useState(false);

  useLayoutEffect(() => {
    setPlaying(false);
    setSuspended(false);
    if (!url) return;
    const scope = scopeRef.current;
    const coordinateVideo = projectId === "yokai-tales-fox" || projectId === "just-my-duck";

    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.volume = 0;
    audio.src = url;

    let disposed = false;
    let muted = false;
    let externalStopped = false;
    let closing = false;
    let blurred = false;
    let failed = false;
    let pending = false;
    let videoBlocked = false;
    let generation = 0;
    let frame = 0;
    let closeTimer: number | undefined;
    let closePromise: Promise<void> | undefined;
    let resolveClose: (() => void) | undefined;

    const canPlay = () =>
      !disposed && !muted && !externalStopped && !closing && !blurred &&
      !document.hidden && !failed && !videoBlocked;

    const cancelFade = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const fade = (to: number, duration: number) => {
      cancelFade();
      const from = audio.volume;
      const start = performance.now();
      const step = (now: number) => {
        if (disposed) return;
        const t = Math.min(1, (now - start) / duration);
        audio.volume = Math.max(0, Math.min(VOLUME, from + (to - from) * t));
        frame = t < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    };

    const stop = (reset = false) => {
      generation++;
      pending = false;
      cancelFade();
      audio.pause();
      audio.volume = 0;
      if (reset) {
        try { audio.currentTime = 0; } catch { /* metadata may not be loaded */ }
      }
      if (!disposed) setPlaying(false);
    };

    const start = () => {
      if (!canPlay() || pending || !audio.paused) return;
      const request = ++generation;
      pending = true;
      audio.volume = 0;
      // Call play synchronously so browser gesture-based permissions are preserved.
      audio.play().then(() => {
        if (disposed || request !== generation) return;
        pending = false;
        if (!canPlay()) { stop(); return; }
        setPlaying(true);
        fade(VOLUME, FADE_IN);
      }).catch(() => {
        if (disposed || request !== generation) return;
        pending = false;
        setPlaying(false);
        // Autoplay rejection is expected; the next genuine interaction can retry.
      });
    };

    // Muted gameplay previews never interrupt the soundtrack. Audible (or
    // potentially audible) playing videos take priority, including volume changes.
    const syncVideoPlayback = () => {
      if (!coordinateVideo || !scope || disposed) return;
      const blocked = Array.from(scope.querySelectorAll("video")).some((video) =>
        !video.paused && !video.ended && !video.muted && video.volume > 0
      );
      if (blocked === videoBlocked) return;
      videoBlocked = blocked;
      if (blocked) {
        stop();
        setSuspended(!muted && !externalStopped && !closing);
      } else {
        setSuspended(false);
        start();
      }
    };
    const videoEvents = ["play", "playing", "pause", "ended", "volumechange", "emptied", "loadedmetadata"];
    const observer = coordinateVideo && scope ? new MutationObserver(syncVideoPlayback) : null;
    if (coordinateVideo && scope) {
      videoEvents.forEach((name) => scope.addEventListener(name, syncVideoPlayback, true));
      observer?.observe(scope, { childList: true, subtree: true });
      syncVideoPlayback();
    }

    const handlePause = () => {
      if (!disposed && audio.paused) setPlaying(false);
    };
    const handleError = () => {
      failed = true;
      stop();
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else if (!blurred) start();
    };
    const handleBlur = () => {
      blurred = true;
      stop();
    };
    const handleFocus = () => {
      blurred = false;
      start();
    };
    const handlePageHide = () => stop();
    const handlePageShow = () => {
      blurred = false;
      start();
    };
    const handlePopState = () => {
      if (window.location.pathname.replace(/\/$/, "") !== `/projects/${projectId}`) {
        closing = true;
        stop(true);
        setSuspended(false);
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a[href]");
      if (anchor instanceof HTMLAnchorElement) {
        const destination = new URL(anchor.href, window.location.href);
        if (anchor.target.toLowerCase() === "_blank" ||
            anchor.hasAttribute("download") ||
            destination.origin !== window.location.origin) {
          // External links must stop immediately, even before the new tab opens.
          externalStopped = true;
          stop(true);
          setSuspended(false);
          return;
        }
      }
      if (event.target.closest("[data-project-music-toggle]")) return;
      if (event.isTrusted && event.type === "click" && event.button === 0) start();
    };

    const handleKey = (event: KeyboardEvent) => {
      if (!event.isTrusted || event.repeat || event.key === "Escape" || event.key === "Tab") return;
      // Enter/Space on links and buttons are handled by their click events.
      if (event.target instanceof Element &&
          event.target.closest("a, button, input, textarea, select, [contenteditable], [role=button]")) return;
      start();
    };

    controller.current = {
      toggle: () => {
        if (closing) return;
        if (!audio.paused || pending || (videoBlocked && !muted && !externalStopped)) {
          muted = true;
          stop();
          setSuspended(false);
        } else {
          muted = false;
          externalStopped = false;
          setSuspended(videoBlocked);
          if (failed) {
            failed = false;
            audio.load();
          }
          start();
        }
      },
      close: (onClose) => {
        if (closing) return closePromise;
        closing = true;
        if (audio.paused || document.hidden || blurred) {
          stop(true);
          onClose();
          return;
        }
        // Fade while still on the project; stop before changing the page.
        generation++;
        pending = false;
        fade(0, FADE_OUT);
        closePromise = new Promise<void>((resolve) => {
          resolveClose = resolve;
          closeTimer = window.setTimeout(() => {
            closeTimer = undefined;
            stop(true);
            resolveClose = undefined;
            onClose();
            resolve();
          }, FADE_OUT);
        });
        return closePromise;
      },
    };

    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);
    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("auxclick", handleClick, true);
    document.addEventListener("keydown", handleKey, true);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("popstate", handlePopState);
    start();

    return () => {
      disposed = true;
      controller.current = null;
      if (closeTimer !== undefined) window.clearTimeout(closeTimer);
      resolveClose?.();
      stop(true);
      observer?.disconnect();
      if (coordinateVideo && scope) videoEvents.forEach((name) => scope.removeEventListener(name, syncVideoPlayback, true));
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("auxclick", handleClick, true);
      document.removeEventListener("keydown", handleKey, true);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("popstate", handlePopState);
      audio.removeAttribute("src");
      audio.load();
    };
  }, [url, projectId, scopeRef]);

  const toggle = useCallback(() => controller.current?.toggle(), []);
  const closeWithFade = useCallback((onClose: () => void) => {
    const current = controller.current;
    if (current) return current.close(onClose);
    onClose();
  }, []);

  return { active, playing, suspended, toggle, closeWithFade };
};
