import { trackVideoInteraction } from "@/utils/analytics";
import { useRef, useEffect, useState } from "react";
import { Play, Pause, Maximize, Minimize } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { VideoSection as VideoSectionType } from "@/data/projects/types";
import { registerVideo, unregisterVideo } from "@/utils/videoManager";

interface VideoSectionProps {
  section: VideoSectionType;
  projectId?: string; // Add projectId to force reset on project change
}

const formatTime = (seconds: number) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const rest = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
};

const VideoSection = ({ section, projectId }: VideoSectionProps) => {
  const reduceMotion = useReducedMotion();
  const isStellaGameplay = projectId === "metro-descent" && section.videoUrl === "/videos/echo-stella-gameplay.mp4";
  const [badgeLoaded, setBadgeLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const wasPlayingRef = useRef(false); // Track if video was playing before visibility change
  const [showPlayOverlay, setShowPlayOverlay] = useState(false); // Track if play overlay should be visible

  const playerRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number>();
  const seeking = useRef(false);
  const pointerInside = useRef(false);
  const touchInteraction = useRef(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [paused, setPaused] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const clearHideTimer = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = undefined;
  };

  const hideControls = () => {
    clearHideTimer();
    if (videoRef.current && !videoRef.current.paused && !seeking.current) {
      setControlsVisible(false);
    }
  };

  const revealControls = () => {
    clearHideTimer();
    setControlsVisible(true);
    if (videoRef.current && !videoRef.current.paused && !seeking.current) {
      hideTimer.current = window.setTimeout(hideControls, 2000);
    }
  };

  const finishSeeking = () => {
    if (!seeking.current) return;
    seeking.current = false;
    if (pointerInside.current || touchInteraction.current) revealControls();
    else hideControls();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;
    const sync = () => {
      setCurrentTime(Number.isFinite(video.currentTime) ? video.currentTime : 0);
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    };
    const playback = () => {
      const isPaused = video.paused || video.ended;
      setPaused(isPaused);
      if (isPaused) {
        clearHideTimer();
        setControlsVisible(true);
      } else if (pointerInside.current || touchInteraction.current || seeking.current) {
        revealControls();
      } else {
        hideControls();
      }
      sync();
    };
    const events = ["timeupdate", "durationchange", "loadedmetadata", "seeked", "emptied"];
    events.forEach(event => video.addEventListener(event, sync));
    const playbackEvents = ["playing", "pause", "ended"];
    playbackEvents.forEach(event => video.addEventListener(event, playback));
    playback();
    return () => {
      clearHideTimer();
      seeking.current = false;
      pointerInside.current = false;
      touchInteraction.current = false;
      events.forEach(event => video.removeEventListener(event, sync));
      playbackEvents.forEach(event => video.removeEventListener(event, playback));
    };
  }, [isVisible, section.videoUrl, projectId]);

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [expanded]);

  const toggleFullscreen = async () => {
    const player = playerRef.current;
    if (!player) return;
    revealControls();
    if (expanded) { setExpanded(false); return; }
    if (document.fullscreenElement === player) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    // Use the complete player so custom controls remain available.
    // On browsers without element fullscreen, expand within the viewport.
    if (player.requestFullscreen) {
      try { await player.requestFullscreen(); return; } catch { /* use fallback */ }
    }
    setExpanded(true);
  };

  const seekTo = (value: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0 || !Number.isFinite(value)) return;
    video.currentTime = Math.max(0, Math.min(video.duration, value));
    setCurrentTime(video.currentTime);
    revealControls();
  };
  const progress = duration > 0 ? Math.min(100, Math.max(0, currentTime / duration * 100)) : 0;

  // Reset video when section or project changes (project switch)
  useEffect(() => {
    const video = videoRef.current;
    
    // Reset state when video URL or project changes
    setIsVisible(false);
    setIsLoaded(false);
    wasPlayingRef.current = false; // Reset playback tracking

    if (video) {
      // Reset video when section or project changes
      video.pause();
      video.currentTime = 0;
      video.load();
      unregisterVideo(video);
    }

    return () => {
      // Cleanup: pause and reset on unmount
      if (video) {
        video.pause();
        video.currentTime = 0;
        unregisterVideo(video);
      }
      wasPlayingRef.current = false;
    };
  }, [section.videoUrl, projectId]); // Reset when video URL or project changes

  // Lazy load video when it becomes visible
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "50px" }
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  // Register video for single-play management and handle playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    const handlePlay = () => {
      registerVideo(video);
    };

    const handleLoadedData = () => {
      setIsLoaded(true);
      // Auto-play if configured
      if (section.autoPlay !== false) {
        video.play().catch(() => {
          // Ignore autoplay errors
        });
      }
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("loadeddata", handleLoadedData);
    if (video.readyState >= 2) setIsLoaded(true);

    // Ensure video loads when visible
    if (isVisible && video.readyState === 0) {
      video.load();
    }

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("loadeddata", handleLoadedData);
      // This effect captures the actual mounted video, including lazy-loaded media.
      video.pause();
      unregisterVideo(video);
    };
  }, [isVisible, section.autoPlay]);

  // Track playback state to resume only if video was previously playing
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    const handlePlay = () => {
      wasPlayingRef.current = true;
    };

    const handlePause = () => {
      // Only mark as not playing if pause wasn't caused by visibility change
      // If visibility state is visible, this pause is likely user-initiated
      if (document.visibilityState === 'visible') {
        wasPlayingRef.current = false;
      }
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [isVisible]);

  // Handle video resume when tab becomes visible (Page Visibility API)
  // Browser automatically pauses on hide - we resume immediately on show for maximum continuity
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    const handleVisibilityChange = () => {
      // Only handle visibility becoming visible - let browser handle pause naturally
      if (document.visibilityState === 'visible') {
        // Resume immediately if video was playing, is paused, not ended, and should autoplay
        if (wasPlayingRef.current && video.paused && !video.ended && section.autoPlay !== false && isLoaded) {
          // Immediate resume attempt - no delays for strongest continuity
          if (video.readyState >= 2) {
            video.play().catch(() => {
              // Gracefully handle autoplay restrictions
            });
          } else {
            // If not ready, wait for canplay and resume immediately
            const handleCanPlay = () => {
              video.play().catch(() => {});
              video.removeEventListener('canplay', handleCanPlay);
            };
            video.addEventListener('canplay', handleCanPlay, { once: true });
            // Also try to load if needed
            if (video.readyState === 0) {
              video.load();
            }
          }
        }
      } else {
        // Tab hidden - track that video was playing before browser pauses it
        if (!video.paused) {
          wasPlayingRef.current = true;
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isVisible, isLoaded, section.autoPlay]);

  // Track video play/pause state for overlay visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    const handlePlay = () => {
      setShowPlayOverlay(false); // Hide overlay when playing
    };

    const handlePause = () => {
      // Only show overlay if video is paused and not ended
      setShowPlayOverlay(video.paused && !video.ended);
    };

    const handleEnded = () => {
      setShowPlayOverlay(false); // Hide overlay when video ends
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    // Initialize overlay state
    setShowPlayOverlay(video.paused && !video.ended);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [isVisible]);

  // Handle click-to-play/pause for video
  const handleVideoClick = () => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    trackVideoInteraction(video);
    if (video.paused) {
      wasPlayingRef.current = true; // User wants to play - update tracking
      setShowPlayOverlay(false); // Hide overlay immediately
      video.play().catch(() => {
        // Ignore autoplay errors
      });
    } else {
      wasPlayingRef.current = false; // User manually paused - update tracking
      video.pause();
    }
  };

  // Show placeholder if video URL is empty
  if (!section.videoUrl || section.videoUrl.trim() === "") {
    return (
      <div className="mb-8 flex justify-center">
        <div className="relative rounded-xl overflow-hidden border border-border/50 shadow-xl max-w-4xl w-full aspect-video bg-secondary/20 flex items-center justify-center">
          <div className="text-center">
            <p className="font-body text-sm text-muted-foreground">
              Gameplay / Walkthrough Video (Coming Soon)
            </p>
          </div>
        </div>
      </div>
    );
  }

  const videoType = /\.webm(?:[?#]|$)/i.test(section.videoUrl) ? "video/webm" : "video/mp4";

  return (
    <div ref={containerRef} className={isStellaGameplay ? `relative mx-auto mb-8 flex w-full max-w-4xl justify-center ${badgeLoaded ? "mt-16 sm:mt-20" : ""}` : "mb-8 flex justify-center"}>
      <div
        ref={playerRef}
        data-project-video-fullscreen={expanded || fullscreen ? "true" : undefined}
        className={expanded
          ? "fixed inset-0 z-[90] flex items-center justify-center bg-black"
          : "relative rounded-xl overflow-hidden border border-border/50 shadow-xl max-w-4xl w-full aspect-video bg-secondary/20 fullscreen:bg-black"}
        onPointerEnter={event => {
          pointerInside.current = true;
          touchInteraction.current = event.pointerType === "touch";
          revealControls();
        }}
        onPointerMove={event => {
          pointerInside.current = true;
          touchInteraction.current = event.pointerType === "touch";
          revealControls();
        }}
        onPointerDown={event => {
          touchInteraction.current = event.pointerType === "touch";
          revealControls();
        }}
        onPointerLeave={event => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          pointerInside.current = false;
          if (event.pointerType !== "touch") {
            touchInteraction.current = false;
            hideControls();
          }
        }}
        onFocusCapture={event => {
          if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) revealControls();
        }}
        onKeyDown={revealControls}
      >
        {isVisible ? (
          <>
            <video
              ref={videoRef}
              className={expanded || fullscreen ? "w-full h-full object-contain cursor-pointer" : "w-full h-full object-cover cursor-pointer"}
              autoPlay={section.autoPlay ?? true}
              loop={section.loop ?? true}
              muted={section.muted ?? true}
              playsInline
              preload="metadata"
              disablePictureInPicture
              controlsList="nodownload noremoteplayback"
              onClick={handleVideoClick}
            >
              <source src={section.videoUrl} type={videoType} />
            </video>
            
            {/* Play icon overlay - only visible when paused */}
            {showPlayOverlay && (
              <div
                className="absolute inset-0 flex items-center justify-center cursor-pointer z-10"
                onClick={handleVideoClick}
                aria-label="Play video"
              >
                <div className="w-16 h-16 rounded-full bg-primary/80 flex items-center justify-center transition-opacity duration-200 hover:bg-primary/90">
                  <Play className="w-8 h-8 text-background fill-background ml-1" />
                </div>
              </div>
            )}
            <div
              className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 pb-1 pt-3 text-white transition-opacity [transition-duration:250ms] sm:px-4 motion-reduce:transition-none ${controlsVisible || paused ? "opacity-100" : "opacity-0 pointer-events-none"}`}
              onClick={event => event.stopPropagation()}
            >
              <input
                aria-label="Video playback position"
                aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
                type="range"
                min={0}
                max={duration || 1}
                step={0.01}
                value={Math.min(currentTime, duration)}
                disabled={!duration}
                onChange={event => seekTo(Number(event.currentTarget.value))}
                onPointerDown={event => {
                  seeking.current = true;
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  revealControls();
                }}
                onPointerUp={event => {
                  const bounds = playerRef.current?.getBoundingClientRect();
                  if (event.pointerType !== "touch" && bounds) {
                    pointerInside.current = event.clientX >= bounds.left && event.clientX <= bounds.right &&
                      event.clientY >= bounds.top && event.clientY <= bounds.bottom;
                  }
                  finishSeeking();
                }}
                onPointerCancel={finishSeeking}
                onLostPointerCapture={finishSeeking}
                className="block h-5 w-full cursor-pointer appearance-none accent-violet-500 touch-none bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-400 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-violet-400"
                style={{ backgroundImage: `linear-gradient(to right, #a855f7 0%, #a855f7 ${progress}%, rgba(255,255,255,.35) ${progress}%, rgba(255,255,255,.35) 100%)`, backgroundSize: "100% 3px", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}
              />
              <div className="flex items-center gap-2 sm:gap-3">
                <button type="button" aria-label={paused ? "Play video" : "Pause video"} onClick={handleVideoClick} className="flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400">
                  {paused ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5 fill-current" />}
                </button>
                <span className="text-xs tabular-nums sm:text-sm">{formatTime(currentTime)} / {formatTime(duration)}</span>
                <button type="button" aria-label={expanded || fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={toggleFullscreen} className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400">
                  {expanded || fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="font-body text-sm text-muted-foreground">Loading video...</p>
          </div>
        )}
      </div>
      {isStellaGameplay && (
        <motion.div
          className="pointer-events-none absolute right-1 top-0 z-20 w-[43%] max-w-[270px] -translate-y-[78%] sm:-right-2 sm:w-[34%]"
          initial={false}
          animate={{ opacity: badgeLoaded ? 1 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
        >
          <motion.img
            src="/images/echoes-stella-nomination.webp"
            alt="Future Game Awards — Nominee, Best Animation"
            width={1267}
            height={601}
            onLoad={() => setBadgeLoaded(true)}
            onError={() => setBadgeLoaded(false)}
            className="block h-auto w-full select-none drop-shadow-[0_0_8px_rgba(0,180,255,0.35)]"
            initial={false}
            animate={{ rotate: 8, y: badgeLoaded || reduceMotion ? 0 : -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
            draggable={false}
          />
        </motion.div>
      )}
    </div>
  );
};

export default VideoSection;
