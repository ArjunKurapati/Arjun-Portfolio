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

  const finish = () => {
    stopped.current = true;
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.pause();
    }
    setVisible(false);
    setDone(true);
  };

  const onHomepage = () => window.location.pathname === "/" && !document.hidden;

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
    video.muted = true;
    video.defaultMuted = true;
    video.play().catch(finish);
  }, [inView, reducedMotion, done]);

  useEffect(() => {
    const leave = () => { if (attempted.current && !stopped.current) finish(); };
    const onRoute = () => { if (!onHomepage()) leave(); };
    window.addEventListener("openProject", leave);
    window.addEventListener("popstate", onRoute);
    window.addEventListener("pagehide", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", onRoute);
    return () => {
      const video = videoRef.current;
      if (video) { video.muted = true; video.pause(); }
      window.removeEventListener("openProject", leave);
      window.removeEventListener("popstate", onRoute);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", onRoute);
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
          muted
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
