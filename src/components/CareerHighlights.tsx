import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const linkedInHighlight = { name: "LinkedIn", image: "https://upload.wikimedia.org/wikipedia/commons/8/81/LinkedIn_icon.svg", title: "7,000+ LinkedIn Followers", subtitle: "Growing Professional Network", website: "https://www.linkedin.com/in/arjun-kurapati-469711277", logoStyle: "brand" };

const slides = [
  { name: "Steam", image: "/images/career-steam.svg", title: "2 Games on Steam", subtitle: "Professional & Team Projects", website: "https://store.steampowered.com/", logoStyle: "brand" },
  { name: "itch.io", image: "/images/career-itch.svg", title: "4 Games on itch.io", subtitle: "Collaborative Game Projects", website: "https://itch.io/", logoStyle: "brand" },
  { name: "Mortalis Game", image: "data:image/webp;base64,UklGRjIEAABXRUJQVlA4ICYEAACQFQCdASpaAFoAPm00lUgkIyIhI5QLgIANiWkAE9hfdefY8b+xeUOe3/l96gd6OwpvWVyvfu6l+Br+U/2/8xOZFoAfx7+c/7P7kvji/yfuZ9u/0T/w/8J8Cn6uf7HsYehX+wBZxwzSUehU4rGXFeXhDO7Cc/wutKTnPSjnKRJj2rOgwus+stR6fqpsk7KgvFYhWO/CLh4t2Ih/F/zmVZp9LOAgN40p0RUriOpL3ONfERHFxaPAAP78qABWeS5Nlbe9/IN4uhP5rAAh6UbZLGdxK5ha8vL+VkPr1CWFn8/mERWFVv8tZP6m5MLW5J5AyZSFO2s/Lpx//Q7f6m3OCJYdozGSPhw9XT7oxeR3E7l1tvq7ao3BZEYsYP/oWdWkiPkeS2wnZrATjwsgsIKhjt6q7V+9ocJx+0DH0XPLKT7yGxb7LOFY7u1MA5oSI/ShXYT8NcYXtEt1sfoBefjeXKdTmr2SaEwihoNj8HBaPzsbqua0VNEYHCRITJzzpY4LpgZJyL3FsUaYX1uJzOOwc0tdRS57jJ0Cn9Ian4ytfYo3U+qmik6LVCpadbv/0ECHFHBd0T4y1p+S5lh+NIgLnITVL/wzYbTHgiYtkGTuuViJ90Hy5qAS2niDXV21hh7YlhCJrfgFj5v6OzUjgM60osD9yXdMzNBaYUofQ3UqxNv3W17ObskINQfIuNlH4YWxbspLdExNj7HIYwFM1nFqnD/5PntzEAgL0UXeX/p7pOXom1NU5+NJRoM2yZRyt06dr/HDoClMyrs1c7M1lyG4GlQq6zdPh2jQiONXexft5jcgqk0nnMkEbt/wyizCNtpLqMooBD+6iYKdgazDxfivLAG/bYlWXtJ5AC74b0NVSrNXA5F+35dW5PGGznPwUIvI7r+rKUegyifv21gG16jOEHcl71bl3m2PJToT/J5FQsJj9p+PJwVi2+Sr+n/zH3g9HSfzBrGNTxK3SFGWwWJF++DAeZx8lU/i8ZxehDCG+v7sqaPYvNlKXIuuyvUw7NPE5brBsrwTCx/3AxL1eWgH3+BC8XKTq8hozmduSQ1z7JPXngEcPbzsdWRliDwJ0Hx8F6EzNuY0r/nvBxo/ueMDYD/Zf+V8p0CKcwQ5271ixv8GVuFuRznApiqcXkvcbyZBY0xT4bTWtGtqBjyY2ajDR4opBIWDbQO2q0KGqNDjKMNc33DXgUW1trG0RHGzohdE9xwYDnDf1k21dYNX1T2T09IucCtXPMWBRxzd4Z0t/Mav5ebf8SSYf1yB/8hlH/5KseRjNPBAl6hRLlw8l+Fg8bn+c8yN3NhsZK7EDogGbjQz7nvYWC1BdX4FA1HLllvniGgwbOe3938aOxnn/3O968FXylPQq8MzD3xJ0X9XvhS+JhDSTBLyFSgg3Qdx4oVblJXbOAAAAAA=", title: "Level Designer", subtitle: "Currently at Mortalis Game", website: "https://mortalisgame.com/", logoStyle: "timeline" },
  { name: "Silkroad Studios", image: "/images/silkroad%20studios%20timeline%20logo.jpg", title: "6 Months of Studio Experience", subtitle: "Level Design Internship at Silkroad Studios", website: "https://silkroadstudios.net/", logoStyle: "timeline" },
  { name: "Future Game Awards", image: "/images/echoes-stella-nomination.webp", title: "Best Animation Nominee", subtitle: "Echoes of Stella", website: "https://futuregames.se/pl/", logoStyle: "award" },
  { name: "Futuregames", image: "/images/futruegames%20timeline%20logo.jpg", title: "Game Design (2024–2026)", subtitle: "Futuregames, Warsaw, Poland", website: "https://futuregames.se/pl/", logoStyle: "timeline" },
  { name: "Polycrab", image: "/images/polycrab%20timeline%20logo.jpg", title: "6 Months of 3D Art Experience", subtitle: "Polycrab", website: "https://www.polycrab.com/", logoStyle: "timeline" },
  { name: "JNAFAU", image: "/images/jawaharlal%20nehru%20architecture%20finearts%20timeline%20logo.png", title: "Bachelor's Degree (2020–2023)", subtitle: "3D Art, Animation & VFX at JNAFAU", website: "https://jnafau.ac.in/", logoStyle: "timeline" },
  linkedInHighlight,
  { name: "Unreal Engine", image: "/images/career-unreal.svg", title: "Unreal Engine 5", subtitle: "Level Design & Technical Implementation", website: "https://www.unrealengine.com/", logoStyle: "brand" },
];

const MILESTONE_ENTER_MS = 800;
// Retain the revealed state across SPA navigation; a full refresh resets it.
let milestoneRevealed = false;

const controlClass = "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-violet-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 motion-reduce:transition-none";

// Original, soft four-note achievement chime; no external audio assets.
const playAchievementChime = (context: AudioContext) => {
  const start = context.currentTime + 0.015;
  const master = context.createGain();
  master.gain.value = 0.18;
  master.connect(context.destination);

  const notes = [
    { frequency: 523.25, offset: 0, duration: 0.24 },
    { frequency: 659.25, offset: 0.095, duration: 0.26 },
    { frequency: 783.99, offset: 0.19, duration: 0.30 },
    { frequency: 1046.50, offset: 0.31, duration: 0.48 },
  ];

  notes.forEach(({ frequency, offset, duration }, index) => {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const time = start + offset;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.001, time);
    envelope.gain.exponentialRampToValueAtTime(0.5, time + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      if (index === notes.length - 1) master.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration + 0.01);
  });
};

const CareerHighlights = ({ isLoading }: { isLoading: boolean }) => {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [projectOpen, setProjectOpen] = useState(() => window.location.pathname.startsWith("/projects/"));
  const reduceMotion = useReducedMotion();
  const [showMilestone, setShowMilestone] = useState(() => milestoneRevealed);
  const [animateMilestoneOnMount] = useState(() => !milestoneRevealed);
  const milestoneShown = useRef(milestoneRevealed);
  const milestoneTrack = useRef<HTMLDivElement>(null);
  const [milestoneOffscreenX, setMilestoneOffscreenX] = useState(() => -window.innerWidth);
  const milestoneSoundDeadline = useRef(0);
  const milestoneAudio = useRef<AudioContext | null>(null);
  const milestoneVisible = useRef(false);
  const milestoneSoundPlayed = useRef(milestoneRevealed);

  const tryMilestoneSound = useCallback(() => {
    if (milestoneSoundPlayed.current || (milestoneShown.current && (!milestoneVisible.current || performance.now() > milestoneSoundDeadline.current)) ||
        document.hidden || window.location.pathname !== "/") return;

    try {
      if (!milestoneAudio.current) {
        if (typeof AudioContext === "undefined") return;
        milestoneAudio.current = new AudioContext();
      }
      const context = milestoneAudio.current;
      const playIfVisible = () => {
        if (context.state !== "running" || !milestoneVisible.current || milestoneSoundPlayed.current ||
            performance.now() > milestoneSoundDeadline.current || document.hidden || window.location.pathname !== "/") return;
        milestoneSoundPlayed.current = true;
        playAchievementChime(context);
      };

      if (context.state === "running") playIfVisible();
      else void context.resume().then(playIfVisible).catch(() => {});
    } catch {
      // A blocked or unavailable audio device must not interrupt the site.
    }
  }, []);

  const closeMilestoneAudio = useCallback(() => {
    const context = milestoneAudio.current;
    milestoneAudio.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  // A trusted user gesture can unlock browser audio before the toast appears.
  useEffect(() => {
    const unlock = (event: Event) => {
      if (event.isTrusted) tryMilestoneSound();
    };
    window.addEventListener("pointerup", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerup", unlock);
      window.removeEventListener("keydown", unlock);
      closeMilestoneAudio();
    };
  }, [tryMilestoneSound, closeMilestoneAudio]);

  // Play only while the achievement is visible; never replay a blocked sound later.
  useEffect(() => {
    milestoneVisible.current = showMilestone;
    let releaseTimer: number | undefined;
    if (showMilestone) {
      // A short allowance for audio initialization keeps the chime tied to entry.
      milestoneSoundDeadline.current = performance.now() + 200;
      tryMilestoneSound();
      // The chime is shorter than one second; release the audio device afterward.
      releaseTimer = window.setTimeout(closeMilestoneAudio, 1200);
    }
    return () => {
      if (releaseTimer !== undefined) window.clearTimeout(releaseTimer);
      milestoneVisible.current = false;
      if (showMilestone) closeMilestoneAudio();
    };
  }, [showMilestone, tryMilestoneSound, closeMilestoneAudio]);


  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    const open = () => setProjectOpen(true);
    const close = () => setProjectOpen(false);
    const sync = () => setProjectOpen(window.location.pathname.startsWith("/projects/"));
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("openProject", open);
    window.addEventListener("closeProject", close);
    window.addEventListener("popstate", sync);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("openProject", open);
      window.removeEventListener("closeProject", close);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    if (hidden || projectOpen) closeMilestoneAudio();
  }, [hidden, projectOpen, closeMilestoneAudio]);

  // Measure the destination's right edge so the entire card (and shadow)
  // starts beyond the viewport, at any desktop or mobile width.
  useEffect(() => {
    const measure = () => {
      const bounds = milestoneTrack.current?.getBoundingClientRect();
      if (!bounds || bounds.width <= 0) return;
      const cardWidth = Math.min(bounds.width, 280);
      const rightEdge = bounds.left + (bounds.width + cardWidth) / 2;
      setMilestoneOffscreenX(-Math.ceil(Math.max(0, rightEdge) + 32));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Reveal once per page refresh, and keep it mounted after the entrance.
  useEffect(() => {
    if (isLoading || hidden || projectOpen || milestoneShown.current) return;

    const showTimer = window.setTimeout(() => {
      milestoneShown.current = true;
      milestoneRevealed = true;
      setShowMilestone(true);
    }, 2000);

    return () => window.clearTimeout(showTimer);
  }, [isLoading, hidden, projectOpen]);

  const autoplay = !reduceMotion && !paused && !hovered && !focused && !hidden && !projectOpen && !isLoading;

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => {
      setDirection(1);
      setActive((index) => (index + 1) % slides.length);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [active, autoplay]);

  const goTo = (index: number, nextDirection: number) => {
    setPaused(true);
    setDirection(nextDirection);
    setActive((index + slides.length) % slides.length);
  };

  const slide = slides[active];

  return (
    <div className="relative mx-auto mt-5 mb-1 w-[calc(100%-2rem)] max-w-[280px] xl:absolute xl:left-[3%] xl:top-1/2 xl:z-20 xl:m-0 xl:w-[18%] xl:max-w-[248px] xl:-translate-y-1/2">
      <section
        aria-label="Career Highlights"
        aria-roledescription="carousel"
        className="relative rounded-xl border border-violet-400/35 bg-[#100d1b]/80 px-3 pt-3 pb-2.5 text-center text-white shadow-[0_0_16px_rgba(139,92,246,0.13)] backdrop-blur-md"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <h2 className="font-heading text-[11px] font-medium uppercase tracking-[0.16em] text-violet-200">Career Highlights</h2>
        <div className="relative mt-2 h-[130px] overflow-hidden" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={slide.name}
              role="group"
              aria-roledescription="slide"
              aria-label={`${active + 1} of ${slides.length}: ${slide.name}`}
              className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-1"
              custom={direction}
              variants={{
                enter: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : dir * 16 }),
                center: { opacity: 1, x: 0 },
                exit: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : -dir * 16 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeInOut" }}
            >
              <div className="flex h-12 w-full shrink-0 items-center justify-center">
                <a
                  href={slide.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${slide.name} (opens in a new tab)`}
                  title={`Visit ${slide.name}`}
                  className="inline-flex h-12 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                >
                  <img
                    src={slide.image}
                    alt={slide.name}
                    decoding="async"
                    className={slide.logoStyle === "award" ? "max-h-12 w-auto max-w-[120px] object-contain" : slide.logoStyle === "timeline" ? "h-12 w-12 rounded-md bg-white object-contain" : "h-10 w-10 object-contain"}
                  />
                </a>
              </div>
              <h3 className="font-heading text-sm font-semibold leading-tight text-white">{slide.title}</h3>
              <p className="font-body text-[11px] leading-snug text-white/70">{slide.subtitle}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-center gap-0.5">
          <button type="button" className={controlClass} aria-label="Previous career highlight" onClick={() => goTo(active - 1, -1)}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex min-w-0 flex-1 max-w-[200px] items-center justify-center">
            {slides.map((item, index) => (
              <button
                key={item.name}
                type="button"
                aria-label={`Show ${item.name} highlight`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => goTo(index, index >= active ? 1 : -1)}
                className="flex h-8 min-w-0 flex-1 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                <span className={`h-1.5 max-w-full rounded-full transition-colors motion-reduce:transition-none ${active === index ? "w-2.5 bg-violet-300" : "w-1.5 bg-white/35 hover:bg-white/70"}`} />
              </button>
            ))}
          </div>
          <button type="button" className={controlClass} aria-label="Next career highlight" onClick={() => goTo(active + 1, 1)}>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {!reduceMotion && (
            <button type="button" className={controlClass} aria-label={paused ? "Resume automatic highlights" : "Pause automatic highlights"} title={paused ? "Resume slideshow" : "Pause slideshow"} onClick={() => setPaused((value) => !value)}>
              {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          )}
        </div>
      </section>
      {/* Separate milestone toast: aligned beneath the carousel on desktop. */}
      <div ref={milestoneTrack} className="pointer-events-none fixed inset-x-0 bottom-16 z-50 flex justify-center xl:absolute xl:bottom-auto xl:top-full xl:mt-5" aria-live="polite" aria-atomic="true" style={{ visibility: projectOpen || isLoading ? "hidden" : undefined }}>
        {showMilestone && (
          <motion.a
            key="linkedin-milestone"
            href={linkedInHighlight.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="New achievement: 7,000+ LinkedIn followers. Visit LinkedIn profile (opens in a new tab)"
            initial={animateMilestoneOnMount ? { x: reduceMotion ? 0 : milestoneOffscreenX } : false}
            animate={{
              x: 0,
              transition: { duration: reduceMotion ? 0 : MILESTONE_ENTER_MS / 1000, ease: [0.16, 1, 0.3, 1] },
            }}
            className="pointer-events-auto flex w-[calc(100%-2rem)] max-w-[280px] items-center gap-2.5 rounded-lg border border-violet-400/45 bg-[#100d1b]/95 px-3 py-3 text-left text-white shadow-[0_0_16px_rgba(139,92,246,0.20)] backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 xl:w-full"
          >
            <img src={linkedInHighlight.image} alt="" className="h-8 w-8 shrink-0 object-contain" />
            <span className="min-w-0">
              <span className="block font-heading text-[10px] font-medium uppercase tracking-[0.12em] text-violet-200">New Achievement</span>
              <span className="mt-0.5 block font-heading text-xs font-semibold leading-tight">7,000+ LinkedIn Followers</span>
            </span>
          </motion.a>
        )}
      </div>
    </div>
  );
};

export default CareerHighlights;
