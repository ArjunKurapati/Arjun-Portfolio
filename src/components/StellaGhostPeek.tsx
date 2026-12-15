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

  const finish = () => {
    setVisible(false);
    setDone(true);
    videoRef.current?.pause();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !inView || reducedMotion || hasPlayed || attempted.current || done) return;
    attempted.current = true;
    hasPlayed = true;
    // Some browsers decode WebM but not its alpha channel. Conservatively
    // omit the decorative effect in WebKit Safari, rather than show a black box.
    const ua = navigator.userAgent;
    const safari = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua);
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (safari || ios || !video.canPlayType("video/webm")) {
      finish();
      return;
    }
    video.muted = true;
    video.play().catch(finish);
  }, [inView, reducedMotion, done]);

  useEffect(() => {
    if (reducedMotion) {
      videoRef.current?.pause();
      setVisible(false);
    }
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
          onPlaying={() => setVisible(true)}
          onEnded={finish}
          onError={finish}
        />
      )}
    </div>
  );
};

export default StellaGhostPeek;
