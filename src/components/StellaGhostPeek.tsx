import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useCenteredCardTrigger } from "@/hooks/useCenteredCardTrigger";
import "./StellaGhostPeek.css";

const source = "/videos/stella-ghost-final.webm";
let hasPlayed = false;

const StellaGhostPeek = () => {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [mediaReady, setMediaReady] = useState(false);
  const inView = useCenteredCardTrigger(ref, "stella-ghost", !reducedMotion && mediaReady);
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  const attempted = useRef(false);
  const stopped = useRef(false);
  const blockedAudio = useRef(false);

  const finish = () => {
    stopped.current = true;
    blockedAudio.current = false;
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.pause();
    }
    setVisible(false);
    setDone(true);
  };

  const onHomepage = () => window.location.pathname === "/" && !document.hidden;
  const otherAudibleMedia = (video: HTMLVideoElement) =>
    Array.from(document.querySelectorAll<HTMLMediaElement>("video, audio")).some(
      media => media !== video && !media.paused && !media.ended && !media.muted && media.volume > 0
    );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !inView || reducedMotion || hasPlayed || attempted.current || done) return;
    attempted.current = true;
    hasPlayed = true;
    // Preserve the existing transparent-video browser fallback.
    const ua = navigator.userAgent;
    const safari = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua);
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (safari || ios || !video.canPlayType("video/webm") || !onHomepage()) {
      finish();
      return;
    }
    video.volume = 0.35;
    blockedAudio.current = otherAudibleMedia(video);
    video.muted = blockedAudio.current;
    // The embedded Opus track shares the video clock. If audible autoplay
    // is blocked, retain the original visual playback instead of delaying it.
    video.play().catch(() => {
      if (stopped.current || !onHomepage()) { finish(); return; }
      blockedAudio.current = true;
      video.muted = true;
      video.play().catch(finish);
    });
  }, [inView, reducedMotion, done]);

  useEffect(() => {
    const leave = () => { if (attempted.current && !stopped.current) finish(); };
    const onRoute = () => { if (!onHomepage()) leave(); };
    const onMedia = (event: Event) => {
      const video = videoRef.current;
      if (!video || event.target === video || stopped.current || !attempted.current) return;
      // Do not interrupt existing music, hero playback or gameplay previews.
      if (otherAudibleMedia(video)) {
        video.muted = true;
        blockedAudio.current = true;
      }
    };
    const retryAudio = (event: Event) => {
      const video = videoRef.current;
      if (!event.isTrusted || !video || stopped.current || !blockedAudio.current ||
          video.paused || video.ended || !onHomepage() || otherAudibleMedia(video)) return;
      if (event.target instanceof Element &&
          event.target.closest("a, button, .group.cursor-pointer, [role=button], input, select, textarea")) return;
      // A genuine interaction may unlock sound for the remaining frames;
      // never restart or replay the animation.
      video.volume = 0.35;
      video.muted = false;
      blockedAudio.current = false;
    };
    window.addEventListener("openProject", leave);
    window.addEventListener("popstate", onRoute);
    window.addEventListener("pagehide", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", onRoute);
    document.addEventListener("play", onMedia, true);
    document.addEventListener("volumechange", onMedia, true);
    document.addEventListener("click", retryAudio);
    return () => {
      const video = videoRef.current;
      if (video) { video.muted = true; video.pause(); }
      window.removeEventListener("openProject", leave);
      window.removeEventListener("popstate", onRoute);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", onRoute);
      document.removeEventListener("play", onMedia, true);
      document.removeEventListener("volumechange", onMedia, true);
      document.removeEventListener("click", retryAudio);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion && attempted.current) finish();
  }, [reducedMotion]);

  return (
    <div ref={ref} aria-hidden="true" className="stella-ghost-scene pointer-events-none">
      {!done && !reducedMotion && (
        <video
          ref={videoRef}
          src={source}
          className="stella-ghost-video"
          data-visible={visible ? "true" : "false"}
          playsInline
          preload="auto"
          onLoadedData={() => setMediaReady(true)}
          onCanPlay={() => setMediaReady(true)}
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          onPlaying={() => { if (!stopped.current && onHomepage()) setVisible(true); else finish(); }}
          onEnded={finish}
          onError={finish}
        />
      )}
    </div>
  );
};

export default StellaGhostPeek;
