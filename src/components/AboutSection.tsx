import { motion, useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import profileImage from "@/assets/profile.jpg";
import spidermanImage from "@/assets/profile-spiderman.png";

const revealMask = "radial-gradient(circle 100px at var(--reveal-x, 50%) var(--reveal-y, 50%), #000 0px, #000 72px, transparent 100px)";

const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const revealRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<number | null>(null);
  const touchRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  const showReveal = () => {
    const image = revealRef.current;
    if (activeRef.current && image?.complete && image.naturalWidth > 0) {
      image.style.opacity = "1";
    }
  };

  const moveReveal = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" && touchRef.current !== event.pointerId) return;
    const box = event.currentTarget;
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Account for the existing entrance scale without changing the layout.
    const x = (event.clientX - rect.left) * box.offsetWidth / rect.width - box.clientLeft;
    const y = (event.clientY - rect.top) * box.offsetHeight / rect.height - box.clientTop;
    activeRef.current = true;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const image = revealRef.current;
      if (!image || !activeRef.current) return;
      image.style.setProperty("--reveal-x", x + "px");
      image.style.setProperty("--reveal-y", y + "px");
      showReveal();
    });
  };

  const hideReveal = () => {
    activeRef.current = false;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    if (revealRef.current) revealRef.current.style.opacity = "0";
  };

  const startTouchReveal = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    touchRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveReveal(event);
  };

  const endTouchReveal = (event: PointerEvent<HTMLDivElement>) => {
    if (touchRef.current !== event.pointerId) return;
    touchRef.current = null;
    hideReveal();
  };

  return (
    <section className="relative py-20 px-6" ref={ref}>
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gradient">
            Greetings!
          </h2>
        </motion.div>

        {/* Content with image */}
        <div className="grid md:grid-cols-[300px_1fr] gap-12 items-start md:items-center">
          {/* Profile Image */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div
              className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-border/50"
              onPointerEnter={moveReveal}
              onPointerMove={moveReveal}
              onPointerLeave={hideReveal}
              onPointerDown={startTouchReveal}
              onPointerUp={endTouchReveal}
              onPointerCancel={(event) => {
                endTouchReveal(event);
                hideReveal();
              }}
              onLostPointerCapture={endTouchReveal}
            >
              <img
                src={profileImage}
                alt="Arjun Kurapati"
                loading="eager"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover"
              />
              <img
                ref={revealRef}
                src={spidermanImage}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                draggable={false}
                onLoad={showReveal}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover transition-opacity duration-150 motion-reduce:transition-none"
                style={{ opacity: 0, maskImage: revealMask, WebkitMaskImage: revealMask }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-3 -right-3 w-24 h-24 border border-primary/30 rounded-lg -z-10" />
            <div className="absolute -top-3 -left-3 w-16 h-16 border border-primary/20 rounded-lg -z-10" />
          </motion.div>

          {/* Philosophy content */}
          <div className="space-y-8">
            <motion.div
              className="font-body text-lg md:text-xl text-muted-foreground leading-relaxed space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <p>
                My name is Arjun, a Game Design student currently based in Warsaw, Poland, with a strong interest in Technical Level Design.
              </p>
              <p>
                I began my journey in game-related fields in 2020, starting with a background in visual arts, animation, and 3D art. Over time, this foundation evolved into a strong focus on level design, where I apply my understanding of space, scale, and visual composition to create clear and engaging gameplay environments.
              </p>
              <p>
                I am currently studying Game Design at Futuregames, specializing in Systems Design, while actively working on solo and team-based projects that focus on level blockouts, player flow, interaction design, and technical implementation using Unreal Engine.
                  </p>
                </motion.div>
          </div>
        </div>

        {/* Decorative elements */}
        <motion.div
          className="absolute right-10 top-1/2 -translate-y-1/2 w-px h-32 bg-gradient-to-b from-transparent via-primary/30 to-transparent hidden lg:block"
          initial={{ opacity: 0, scaleY: 0 }}
          animate={isInView ? { opacity: 1, scaleY: 1 } : {}}
          transition={{ duration: 1, delay: 0.6 }}
        />
      </div>
    </section>
  );
};

export default AboutSection;