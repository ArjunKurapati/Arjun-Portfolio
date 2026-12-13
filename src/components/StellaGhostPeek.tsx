import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import "./StellaGhostPeek.css";

const image = "/images/stella-ghost.png";
// One animation per document visit, including modal navigation/remounts.
let hasPlayed = false;

const StellaGhostPeek = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.45 });
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!inView || !loaded || reducedMotion || hasPlayed) return;
    hasPlayed = true;
    setPlaying(true);
  }, [inView, loaded, reducedMotion]);

  return (
    <div ref={ref} aria-hidden="true" className="stella-ghost-scene pointer-events-none" data-play={playing ? "true" : "false"}>
      {/* The body is confined to the space left of the cover. */}
      <div className="stella-ghost-behind">
        <img src={image} alt="" draggable={false} decoding="async" onLoad={() => setLoaded(true)} className="stella-ghost-art" />
      </div>
      {/* The fingers use clipped copies of the same original artwork. */}
      <div className="stella-ghost-front">
        <img src={image} alt="" draggable={false} decoding="async" className="stella-ghost-art stella-ghost-hand stella-ghost-hand-upper" />
        <img src={image} alt="" draggable={false} decoding="async" className="stella-ghost-art stella-ghost-hand stella-ghost-hand-lower" />
      </div>
    </div>
  );
};

export default StellaGhostPeek;
