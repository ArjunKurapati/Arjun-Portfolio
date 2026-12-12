import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

const slides = [
  { name: "Steam", image: "/images/career-steam.svg", title: "2 Games on Steam", subtitle: "Professional & Team Projects" },
  { name: "itch.io", image: "/images/career-itch.svg", title: "4 Games on itch.io", subtitle: "Collaborative Game Projects" },
  { name: "Future Game Awards", image: "/images/echoes-stella-nomination.webp", title: "Best Animation Nominee", subtitle: "Echoes of Stella" },
  { name: "Silkroad Studios", image: "/images/silkroad%20studios%20timeline%20logo.jpg", title: "6 Months of Studio Experience", subtitle: "Level Design Internship" },
  { name: "Unreal Engine", image: "/images/career-unreal.svg", title: "Unreal Engine 5", subtitle: "Level Design & Technical Implementation" },
];

const controlClass = "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-violet-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 motion-reduce:transition-none";

const CareerHighlights = ({ isLoading }: { isLoading: boolean }) => {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [projectOpen, setProjectOpen] = useState(() => window.location.pathname.startsWith("/projects/"));
  const reduceMotion = useReducedMotion();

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
    <section
      aria-label="Career Highlights"
      aria-roledescription="carousel"
      className="relative mx-auto mt-5 mb-1 w-[calc(100%-2rem)] max-w-[280px] rounded-xl border border-violet-400/35 bg-[#100d1b]/80 px-3 pt-3 pb-2.5 text-center text-white shadow-[0_0_16px_rgba(139,92,246,0.13)] backdrop-blur-md xl:absolute xl:left-[3%] xl:top-1/2 xl:z-20 xl:m-0 xl:w-[18%] xl:max-w-[248px] xl:-translate-y-1/2"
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
              <img
                src={slide.image}
                alt={slide.name}
                decoding="async"
                className={slide.name === "Future Game Awards" ? "max-h-12 w-auto max-w-[120px] object-contain" : slide.name === "Silkroad Studios" ? "h-12 w-12 rounded-md bg-white object-contain" : "h-10 w-10 object-contain"}
              />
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
        <div className="flex items-center justify-center">
          {slides.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-label={`Show ${item.name} highlight`}
              aria-current={active === index ? "true" : undefined}
              onClick={() => goTo(index, index >= active ? 1 : -1)}
              className="flex h-8 w-5 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <span className={`h-1.5 rounded-full transition-colors motion-reduce:transition-none ${active === index ? "w-2.5 bg-violet-300" : "w-1.5 bg-white/35 hover:bg-white/70"}`} />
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
  );
};

export default CareerHighlights;
