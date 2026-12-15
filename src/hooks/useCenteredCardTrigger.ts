import { useEffect, useState } from "react";
import type { RefObject } from "react";

// The card's midpoint must enter the middle 20% of the actual viewport.
// Require a brief settled view so fast scrolling doesn't consume the effect.
const played = new Set<string>();

export function useCenteredCardTrigger(ref: RefObject<HTMLElement>, key: string, ready = true) {
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (triggered || played.has(key) || !ready) return;
    const card = ref.current?.closest(key === "silkroad-note" ? ".silkroad-note-host" : ".stella-ghost-host")?.querySelector<HTMLElement>(":scope > .group");
    if (!card) return;
    let frame = 0;
    let timer: number | undefined;
    let stopped = false;
    const centered = () => {
      const rect = card.getBoundingClientRect();
      const viewport = window.visualViewport;
      const height = viewport?.height ?? window.innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const center = (rect.top + rect.bottom) / 2 - top;
      return !document.hidden && window.location.pathname === "/" &&
        !document.querySelector(".reconstruction-screen") &&
        rect.height > 0 && rect.width > 0 &&
        center >= height * .40 && center <= height * .60;
    };
    const check = () => {
      frame = 0;
      if (stopped) return;
      if (!centered()) {
        if (timer !== undefined) window.clearTimeout(timer);
        timer = undefined;
        return;
      }
      if (timer === undefined) timer = window.setTimeout(() => {
        timer = undefined;
        if (stopped || played.has(key) || !centered()) return;
        played.add(key);
        setTriggered(true);
      }, 180);
    };
    const schedule = () => { if (!frame && !stopped) frame = requestAnimationFrame(check); };
    const observer = new IntersectionObserver(schedule, { threshold: [0, .25, .5, .75, 1], rootMargin: "-35% 0px -35% 0px" });
    observer.observe(card);
    // Loading screen removal can happen without a scroll or resize.
    const loader = document.querySelector(".reconstruction-screen");
    const loaderObserver = loader?.parentElement ? new MutationObserver(schedule) : null;
    if (loader?.parentElement) loaderObserver?.observe(loader.parentElement, { childList: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("closeProject", schedule);
    window.addEventListener("popstate", schedule);
    document.addEventListener("visibilitychange", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    schedule();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      if (timer !== undefined) window.clearTimeout(timer);
      observer.disconnect();
      loaderObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("closeProject", schedule);
      window.removeEventListener("popstate", schedule);
      document.removeEventListener("visibilitychange", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
    };
  }, [ref, key, ready, triggered]);

  return triggered;
}
