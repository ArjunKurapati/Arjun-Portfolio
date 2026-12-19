import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import type { RefObject } from "react";

const HOME = "homepage";
const MUSIC_URLS: Record<string, string> = {
  [HOME]: "/music/homepage-background-music.mp3",
  "metro-descent": "/music/echos-stella-gameplay.mp3",
  "yokai-tales-fox": "/music/Yokai%20Tales%20Fox%20mp3.mp3",
  "just-my-duck": "/music/just%20My%20Duck.mp3",
};
const CROSSFADE_MS = 2000;
const MUTE_KEY = "portfolio-soundtrack-muted";
const readMute = () => {
  try {
    const saved = localStorage.getItem(MUTE_KEY);
    if (saved !== null) return saved === "true";
  } catch { /* storage may be restricted */ }
  try { return sessionStorage.getItem(MUTE_KEY) === "true"; } catch { return false; }
};
const saveMute = (value: boolean) => {
  try { localStorage.setItem(MUTE_KEY, String(value)); } catch { /* storage may be restricted */ }
  try { sessionStorage.setItem(MUTE_KEY, String(value)); } catch { /* storage may be restricted */ }
};
const VIDEO_EVENTS = ["play", "playing", "pause", "ended", "volumechange", "emptied", "loadedmetadata"];
const targetVolume = (id: string) => id === HOME ? 0.01265 : 0.25;

interface Track {
  id: string;
  audio: HTMLAudioElement;
  gain: GainNode | null;
  level: number;
  ready: boolean;
  pending: boolean;
  failed: boolean;
  autoplayBlocked: boolean;
  generation: number;
}

interface MusicSnapshot {
  route: string | null;
  playing: boolean;
  suspended: boolean;
  muted: boolean;
  awaitingInteraction: boolean;
}

const routeFromLocation = () => {
  const path = window.location.pathname.replace(/\/$/, "");
  return path === "" ? HOME : path.startsWith("/projects/") ? path.slice("/projects/".length) : null;
};

// A single mixer survives project modal changes. Each soundtrack is created only
// once; the homepage element is paused (never reset) when it is not audible.
const tracks = new Map<string, Track>();
const subscribers = new Set<() => void>();
const projectScopes = new Map<string, HTMLElement>();
// Restore the explicit preference before creating any audio or UI snapshot.
let muted = readMute();
let snapshot: MusicSnapshot = { route: null, playing: false, suspended: false, muted, awaitingInteraction: false };
let route: string | null = null;
let loading = true;
let mounted = false;
let blurred = false;
let externalStopped = false;
let frame = 0;
let fadeGeneration = 0;
let fadeTarget: string | null | undefined;
let context: AudioContext | null | undefined;

const hasAudibleVideo = (scope: HTMLElement) => Array.from(scope.querySelectorAll("video")).some(video =>
  !video.paused && !video.ended && !video.muted && video.volume > 0
);

const videoBlocked = () => {
  // Keep the previous audible-gameplay priority for these two projects.
  if (route !== "yokai-tales-fox" && route !== "just-my-duck") return false;
  const scope = projectScopes.get(route);
  return !!scope && hasAudibleVideo(scope);
};

const publish = () => {
  const track = route ? tracks.get(route) : undefined;
  const next: MusicSnapshot = {
    route,
    playing: !!track && audible(track) && track.audio.volume > 0 &&
      (track.gain ? track.gain.gain.value > 0 : track.level > 0),
    suspended: videoBlocked() && !muted && !externalStopped,
    muted,
    // Browser permission is transient; never write it to the user's preference.
    awaitingInteraction: !!track && desired() === track.id &&
      (track.autoplayBlocked || (!!track.gain && context?.state === "suspended")),
  };
  if (next.route === snapshot.route && next.playing === snapshot.playing &&
      next.suspended === snapshot.suspended && next.muted === snapshot.muted &&
      next.awaitingInteraction === snapshot.awaitingInteraction) return;
  snapshot = next;
  subscribers.forEach(listener => listener());
};
const subscribe = (listener: () => void) => {
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
};
const getSnapshot = () => snapshot;
const useMusicSnapshot = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

// Playback intent is distinct from the audible target: an unlocked homepage
// track may remain running silently during the intro, then fade in without
// making a second (potentially blocked) play() request.
const intended = () => mounted && !muted && !blurred && !document.hidden &&
  !externalStopped && !videoBlocked() && route && MUSIC_URLS[route] ? route : null;
const desired = () => route === HOME && loading ? null : intended();

const audible = (track: Track) => track.ready && !track.audio.paused &&
  !track.audio.muted && (!track.gain || context?.state === "running");

const setLevel = (track: Track, level: number) => {
  track.level = Math.max(0, Math.min(targetVolume(track.id), level));
  if (track.gain) track.gain.gain.value = track.level;
  else track.audio.volume = track.level;
};

const pauseTrack = (track: Track, reset = false) => {
  track.generation++;
  track.pending = false;
  track.ready = false;
  setLevel(track, 0);
  track.audio.pause();
  if (reset && track.id !== HOME) {
    try { track.audio.currentTime = 0; } catch { /* metadata not available */ }
  }
};

const cancelFade = () => {
  fadeGeneration++;
  fadeTarget = undefined;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
};

const silence = () => {
  cancelFade();
  tracks.forEach(track => pauseTrack(track, track.id !== route));
  publish();
};

// All gains use the same linear progress value, so changing direction rapidly
// never produces two tracks at their maximum gains. Interrupted ramps begin
// at their current gain, not at an assumed full or zero volume.
const fadeTo = (incoming: string | null) => {
  if (frame && fadeTarget === incoming) return;
  cancelFade();
  fadeTarget = incoming;
  const generation = fadeGeneration;
  const from = new Map(Array.from(tracks.values(), track => [track, track.level]));
  const to = (track: Track) => track.id === incoming && track.ready ? targetVolume(track.id) : 0;
  const finish = () => {
    tracks.forEach(track => {
      if (track.id !== intended()) pauseTrack(track, track.id !== route);
    });
    publish();
  };
  if (Array.from(from).every(([track, level]) => level === to(track))) {
    finish();
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    if (generation !== fadeGeneration || !mounted) return;
    const t = Math.min(1, (now - start) / CROSSFADE_MS);
    from.forEach((level, track) => setLevel(track, level + (to(track) - level) * t));
    publish();
    if (t < 1) frame = requestAnimationFrame(step);
    else {
      frame = 0;
      finish();
    }
  };
  frame = requestAnimationFrame(step);
};

const getTrack = (id: string): Track => {
  const existing = tracks.get(id);
  if (existing) return existing;
  const audio = new Audio();
  audio.preload = "metadata";
  audio.loop = true;
  audio.volume = 0;
  audio.muted = false;
  audio.src = MUSIC_URLS[id];
  let gain: GainNode | null = null;
  // Web Audio gain supports smooth fades on mobile browsers that restrict
  // HTMLMediaElement.volume. Native volume remains the fallback.
  try {
    if (context === undefined) {
      context = typeof AudioContext === "undefined" ? null : new AudioContext();
      context?.addEventListener("statechange", () => {
        if (!mounted) return;
        if (context?.state === "running") reconcile();
        else publish();
      });
    }
    if (context) {
      const node = context.createGain();
      node.gain.value = 0;
      const source = context.createMediaElementSource(audio);
      source.connect(node);
      node.connect(context.destination);
      gain = node;
      audio.volume = 1;
    }
  } catch { /* use native element volume if Web Audio is unavailable */ }

  const track: Track = { id, audio, gain, level: 0, ready: false, pending: false, failed: false, autoplayBlocked: false, generation: 0 };
  tracks.set(id, track);
  audio.addEventListener("error", () => {
    track.failed = true;
    pauseTrack(track);
    if (mounted) reconcile();
  });
  audio.addEventListener("pause", () => {
    // A pause event from an earlier route may arrive after a new play request.
    if (audio.paused && !track.pending) {
      track.ready = false;
      publish();
    }
  });
  audio.addEventListener("playing", publish);
  audio.addEventListener("volumechange", publish);
  return track;
};

const resumeContext = () => {
  if (!context || context.state === "running" || context.state === "closed") return;
  // Call from the same visitor gesture as media.play(); blocked promises are
  // harmless and another trusted gesture can retry.
  const current = context;
  void current.resume().then(() => {
    if (mounted && context === current) reconcile();
  }).catch(() => {});
};

const startTrack = (track: Track, trustedRetry = false) => {
  if (track.failed || (track.pending && !trustedRetry) || (track.ready && !track.audio.paused)) return;
  const generation = ++track.generation;
  track.pending = true;
  track.audio.muted = false;
  setLevel(track, 0);
  void track.audio.play().then(() => {
    if (generation !== track.generation) return;
    track.pending = false;
    if (intended() !== track.id) {
      pauseTrack(track, track.id !== route);
      return;
    }
    track.ready = true;
    track.autoplayBlocked = false;
    // A suspended context is not a failed media request. Keep the element
    // alive at zero gain until a permitted gesture resumes the context.
    reconcile();
  }).catch((error: unknown) => {
    if (generation !== track.generation) return;
    track.pending = false;
    track.ready = false;
    track.autoplayBlocked = error instanceof DOMException && error.name === "NotAllowedError";
    publish();
  });
};

const reconcile = (trustedRetry = false) => {
  if (!mounted) return;
  // Visibility, explicit mute, and audible gameplay take priority immediately.
  if (muted || blurred || document.hidden || externalStopped || videoBlocked()) {
    silence();
    return;
  }
  const next = desired();
  tracks.forEach(track => {
    if (track.id !== intended() && track.pending && track.level === 0) {
      pauseTrack(track, track.id !== route);
    }
  });
  const track = next ? getTrack(next) : null;
  if (track) {
    resumeContext();
    if (trustedRetry && track.failed) {
      track.failed = false;
      track.audio.load();
    }
    startTrack(track, trustedRetry);
  }
  // Fade out even if the new track has not buffered or autoplay is blocked.
  // Its play promise will retarget the same mixer once playback is ready.
  fadeTo(track && audible(track) ? track.id : null);
  publish();
};

const selectRoute = (next: string | null) => {
  if (route === next) return;
  route = next;
  externalStopped = false;
  reconcile();
};

const toggleMusic = () => {
  // Toggle the stored preference, not whether the browser currently plays.
  muted = !muted;
  if (!muted) {
    externalStopped = false;
    const track = route ? tracks.get(route) : undefined;
    if (track?.failed) {
      track.failed = false;
      track.audio.load();
    }
  }
  saveMute(muted);
  reconcile(true);
};

const mountMixer = (isLoading: boolean) => {
  mounted = true;
  loading = isLoading;
  route = routeFromLocation();
  blurred = false;
  externalStopped = false;

  const open = (event: Event) => selectRoute((event as CustomEvent<{ projectId: string }>).detail.projectId);
  const close = () => selectRoute(HOME);
  const pop = () => selectRoute(routeFromLocation());
  const visibility = () => {
    if (!document.hidden && document.hasFocus()) blurred = false;
    reconcile();
  };
  const blur = () => { blurred = true; silence(); };
  const focus = () => { blurred = false; reconcile(); };
  const hide = () => { blurred = true; silence(); };
  const show = () => { blurred = false; reconcile(); };
  let lastGesture = -Infinity;
  const unlock = (event: Event) => {
    if (!event.isTrusted || muted || document.hidden) return;
    if (event.target instanceof Element &&
        event.target.closest("[data-project-music-toggle], [data-home-music-toggle]")) return;
    if (event instanceof KeyboardEvent && (event.repeat || event.key === "Escape")) return;
    if (event instanceof MouseEvent && event.button !== 0) return;
    // Pointer-up/touch-end and their following click can represent one gesture.
    const now = performance.now();
    if (now - lastGesture < 80) return;
    lastGesture = now;
    blurred = false;
    if (route === HOME && loading) {
      // Unlock both Web Audio and the reusable media element in the original
      // trusted gesture, even if the intro has not completed yet.
      const track = getTrack(HOME);
      resumeContext();
      if (track.failed) {
        track.failed = false;
        track.audio.load();
      }
      startTrack(track, true);
      return;
    }
    const track = route ? tracks.get(route) : undefined;
    if (!track || !audible(track) || track.level === 0) reconcile(true);
  };
  const click = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("[data-project-music-toggle], [data-home-music-toggle]")) return;
    const anchor = event.target.closest("a[href]");
    if (route !== HOME && route && anchor instanceof HTMLAnchorElement) {
      const destination = new URL(anchor.href, window.location.href);
      if (anchor.target.toLowerCase() === "_blank" || anchor.hasAttribute("download") ||
          destination.origin !== window.location.origin) {
        externalStopped = true;
        silence();
        return;
      }
    }
    if (event.type === "click") unlock(event);
  };

  window.addEventListener("openProject", open);
  window.addEventListener("closeProject", close);
  window.addEventListener("popstate", pop);
  window.addEventListener("blur", blur);
  window.addEventListener("focus", focus);
  window.addEventListener("pagehide", hide);
  window.addEventListener("pageshow", show);
  document.addEventListener("visibilitychange", visibility);
  document.addEventListener("click", click, true);
  document.addEventListener("auxclick", click, true);
  document.addEventListener("pointerup", unlock, true);
  document.addEventListener("touchend", unlock, true);
  document.addEventListener("keydown", unlock, true);
  reconcile();
  return () => {
    mounted = false;
    silence();
    window.removeEventListener("openProject", open);
    window.removeEventListener("closeProject", close);
    window.removeEventListener("popstate", pop);
    window.removeEventListener("blur", blur);
    window.removeEventListener("focus", focus);
    window.removeEventListener("pagehide", hide);
    window.removeEventListener("pageshow", show);
    document.removeEventListener("visibilitychange", visibility);
    document.removeEventListener("click", click, true);
    document.removeEventListener("auxclick", click, true);
    document.removeEventListener("pointerup", unlock, true);
    document.removeEventListener("touchend", unlock, true);
    document.removeEventListener("keydown", unlock, true);
  };
};

const registerScope = (id: string, scope: HTMLElement) => {
  if (id !== "yokai-tales-fox" && id !== "just-my-duck") return () => {};
  projectScopes.set(id, scope);
  let blocked = hasAudibleVideo(scope);
  const sync = () => {
    const next = hasAudibleVideo(scope);
    if (next !== blocked) {
      blocked = next;
      if (route === id) reconcile();
    }
  };
  VIDEO_EVENTS.forEach(name => scope.addEventListener(name, sync, true));
  const observer = new MutationObserver(sync);
  observer.observe(scope, { childList: true, subtree: true });
  if (route === id && blocked) reconcile();
  return () => {
    observer.disconnect();
    VIDEO_EVENTS.forEach(name => scope.removeEventListener(name, sync, true));
    if (projectScopes.get(id) === scope) projectScopes.delete(id);
  };
};

export const useHomepageMusic = (isLoading: boolean) => {
  const state = useMusicSnapshot();
  // Mount once, and separately react to the existing intro completion.
  useLayoutEffect(() => mountMixer(true), []);
  useLayoutEffect(() => {
    if (loading !== isLoading) {
      loading = isLoading;
      reconcile();
    }
  }, [isLoading]);
  return { ...state, active: state.route === HOME && !isLoading, toggle: toggleMusic };
};

export const useProjectMusic = (projectId: string | undefined, scopeRef: RefObject<HTMLDivElement>) => {
  const state = useMusicSnapshot();
  useLayoutEffect(() => {
    if (!projectId || !scopeRef.current) return;
    return registerScope(projectId, scopeRef.current);
  }, [projectId, scopeRef]);

  // Close immediately so the homepage becomes the incoming track while the
  // project track is still fading. Modal animation and URL logic stay intact.
  const closeWithFade = useCallback((onClose: () => void) => onClose(), []);
  return {
    active: Boolean(projectId && MUSIC_URLS[projectId]),
    playing: state.route === projectId && state.playing,
    suspended: state.route === projectId && state.suspended,
    muted: state.muted,
    awaitingInteraction: state.route === projectId && state.awaitingInteraction,
    toggle: toggleMusic,
    closeWithFade,
  };
};
