import { motion } from "framer-motion";
import CareerHighlights from "./CareerHighlights";
import { ChevronDown, Play } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { registerVideo, unregisterVideo } from "@/utils/videoManager";

interface HeroSectionProps {
  isLoading: boolean;
}

const HeroSection = ({ isLoading }: HeroSectionProps) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isMounted, setIsMounted] = useState(false);
  const dimensionsRef = useRef({ width: 1, height: 1 });
  const rafRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false); // Track if user manually paused the video
  const [showPlayOverlay, setShowPlayOverlay] = useState(false); // Track if play overlay should be visible

  useEffect(() => {
    // Cache dimensions on mount and resize
    let resizeTimeout: NodeJS.Timeout;
    const updateDimensions = () => {
      dimensionsRef.current = {
        width: window.innerWidth || 1,
        height: window.innerHeight || 1,
      };
    };
    
    updateDimensions();
    
    // Debounce resize events
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateDimensions, 150);
    };
    
    window.addEventListener("resize", handleResize, { passive: true });
    
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Cancel any pending animation frame to avoid layout thrashing
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      
      rafRef.current = requestAnimationFrame(() => {
        const { width, height } = dimensionsRef.current;
        setMousePosition({
          x: (e.clientX / width - 0.5) * 20,
          y: (e.clientY / height - 0.5) * 20,
        });
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Control video playback based on loading state
  useEffect(() => {
    if (videoRef.current) {
      if (isLoading) {
        // Pause video while loading screen is visible
        videoRef.current.pause();
      } else {
        // Start video playback when loading completes (only if on landing page)
        const isLandingPage = window.location.pathname === '/';
        if (isLandingPage) {
          userPausedRef.current = false; // Reset user pause state on load
          videoRef.current.play().catch(() => {
            // Ignore autoplay errors
          });
        }
      }
    }
  }, [isLoading]);

  // Control video playback based on route/URL changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateVideoPlayback = () => {
      const pathname = window.location.pathname;
      const isLandingPage = pathname === '/';
      
      if (isLandingPage && !isLoading) {
        // Resume video when on landing page
        // Reset video to beginning if it's at the end
        if (video.ended) {
          video.currentTime = 0;
        }
        // Ensure video is ready before playing
        if (video.readyState >= 2) {
          video.play().catch(() => {
            // Ignore autoplay errors (browser may block autoplay)
          });
        } else {
          // Wait for video to be ready
          const handleCanPlay = () => {
            video.play().catch(() => {
              // Ignore autoplay errors
            });
            video.removeEventListener('canplay', handleCanPlay);
          };
          video.addEventListener('canplay', handleCanPlay);
        }
      } else {
        // Pause video when navigating away from landing page
        video.pause();
      }
    };

    // Handle popstate (browser back/forward buttons)
    const handlePopState = () => {
      // Small delay to ensure URL has updated
      setTimeout(updateVideoPlayback, 0);
    };

    // Handle project open/close events
    const handleProjectOpen = () => {
      video.pause();
    };

    const handleProjectClose = () => {
      const pathname = window.location.pathname;
      if (pathname === '/' && !isLoading) {
        // Small delay to ensure state is updated
        setTimeout(() => {
          updateVideoPlayback();
        }, 0);
      }
    };

    // Initial check
    updateVideoPlayback();

    // Listen to navigation events
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('openProject', handleProjectOpen as EventListener);
    window.addEventListener('closeProject', handleProjectClose);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('openProject', handleProjectOpen as EventListener);
      window.removeEventListener('closeProject', handleProjectClose);
    };
  }, [isLoading]);

  // Register hero video for single-play management
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      registerVideo(video);
    };

    video.addEventListener("play", handlePlay);

    return () => {
      video.removeEventListener("play", handlePlay);
      unregisterVideo(video);
    };
  }, []);

  // Handle video pause/resume when tab visibility changes (Page Visibility API)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab became hidden - pause video (browser does this automatically, but we ensure it)
        if (!video.paused) {
          video.pause();
        }
      } else {
        // Tab became visible - resume video if we're on the landing page and user didn't manually pause
        const pathname = window.location.pathname;
        const isLandingPage = pathname === '/';
        
        if (isLandingPage && !isLoading && video.paused && !video.ended && !userPausedRef.current) {
          // Only resume if video was paused by browser (not user) and we're on landing page
          // Ensure video is ready before playing
          if (video.readyState >= 2) {
            video.play().catch(() => {
              // Ignore autoplay errors (browser may block autoplay)
            });
          } else {
            // Wait for video to be ready
            const handleCanPlay = () => {
              video.play().catch(() => {});
              video.removeEventListener('canplay', handleCanPlay);
            };
            video.addEventListener('canplay', handleCanPlay);
          }
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isLoading]);

  // Track video play/pause state for overlay visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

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
  }, []);

  // Handle click-to-play/pause for hero video
  const handleVideoClick = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      userPausedRef.current = false; // User wants to play
      setShowPlayOverlay(false); // Hide overlay immediately
      video.play().catch(() => {
        // Ignore autoplay errors
      });
    } else {
      userPausedRef.current = true; // User manually paused
      video.pause();
    }
  };

  // Delay animations until after first paint
  useEffect(() => {
    // Use requestAnimationFrame to ensure animations start after paint
    const rafId = requestAnimationFrame(() => {
      setIsMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className="relative w-full overflow-hidden" aria-label="Arjun Kurapati — Game Designer and Level Designer">
      {/* Accessible text equivalent of the name and profession already displayed in the hero video. */}
      <h1 className="sr-only">Arjun Kurapati — Game Designer &amp; Level Designer</h1>
      {/* Cinematic background video container */}
      <div className="relative w-full aspect-[21/9] overflow-hidden">
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          className="absolute inset-0 w-full h-full object-cover z-0 cursor-pointer"
          onClick={handleVideoClick}
        >
          <source src={`${import.meta.env.BASE_URL}videos/hero-background.mp4`} type="video/mp4" />
        </video>

        {/* Play icon overlay - only visible when paused */}
        {showPlayOverlay && (
          <div
            className="absolute inset-0 z-[2] flex items-center justify-center cursor-pointer"
            onClick={handleVideoClick}
            aria-label="Play video"
          >
            <div className="w-16 h-16 rounded-full bg-primary/80 flex items-center justify-center transition-opacity duration-200 hover:bg-primary/90">
              <Play className="w-8 h-8 text-background fill-background ml-1" />
            </div>
          </div>
        )}

        {/* Soft gradient background overlay */}
        <div className="absolute inset-0 z-[1]">
          <div className="absolute inset-0 bg-gradient-to-br from-background/40 via-secondary/20 to-background/40" />
          {/* Subtle animated orbs - only animate after mount */}
          <motion.div
            className="absolute top-1/4 right-1/3 w-[500px] h-[500px] rounded-full opacity-30 blur-[120px]"
            style={{ background: "hsl(262, 83%, 70%)" }}
            animate={isMounted ? { 
              scale: [1, 1.2, 1],
              x: [0, 30, 0],
            } : {}}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full opacity-25 blur-[100px]"
            style={{ background: "hsl(280, 70%, 75%)" }}
            animate={isMounted ? { 
              scale: [1.2, 1, 1.2],
            } : {}}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
        </div>

        {/* Animated background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent z-[1]" />
        
        {/* Floating decorative elements - softer - only animate after mount */}
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 border border-primary/15 rounded-2xl opacity-40 z-[2]"
          style={{
            transform: `translate(${isMounted ? mousePosition.x * 0.5 : 0}px, ${isMounted ? mousePosition.y * 0.5 : 0}px)`,
          }}
          animate={isMounted ? { rotate: 360 } : {}}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute bottom-32 right-20 w-24 h-24 border border-primary/10 rounded-full opacity-30 z-[2]"
          style={{
            transform: `translate(${isMounted ? -mousePosition.x * 0.3 : 0}px, ${isMounted ? -mousePosition.y * 0.3 : 0}px)`,
          }}
          animate={isMounted ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Accent lines - refined */}
        <div className="absolute top-1/4 left-0 w-1/3 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent z-[2]" />
        <div className="absolute bottom-1/3 right-0 w-1/4 h-px bg-gradient-to-l from-transparent via-primary/15 to-transparent z-[2]" />
        
        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
          initial={{ opacity: 0 }}
          animate={isMounted ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: isMounted ? 1.5 : 0 }}
        >
          <span className="font-body text-xs tracking-widest text-muted-foreground uppercase">
            Scroll
          </span>
          <motion.div
            className="animate-scroll-bounce"
          >
            <ChevronDown className="w-5 h-5 text-primary" />
          </motion.div>
        </motion.div>
        
        {/* HUD corners */}
        <div className="absolute bottom-20 left-10 hud-corner hud-corner-bl opacity-30 z-[2]" />
        <div className="absolute top-20 right-10 hud-corner hud-corner-tr opacity-30 z-[2]" />
      </div>
      {/* The name and role are embedded in the existing video. Keep the video
          intact and place availability beneath the role on wide screens; on
          compact screens use normal flow so the text cannot cover the video. */}
      <div className="relative z-20 flex flex-col items-center gap-1.5 bg-background px-4 pt-3 pb-1 text-center xl:absolute xl:inset-x-0 xl:top-[75%] xl:pt-0 xl:pb-0 xl:bg-transparent xl:pointer-events-none">
        <a
          href="#contact"
          onClick={(event) => {
            const contact = document.getElementById("contact");
            if (!contact) return;
            event.preventDefault();
            contact.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
              block: "start",
            });
          }}
          className="pointer-events-auto inline-flex min-h-8 items-center justify-center gap-2 rounded-full border border-emerald-400/65 bg-[#0b1915]/75 px-4 py-1 font-body text-xs sm:text-sm font-medium text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.15)] backdrop-blur-sm transition-colors duration-300 hover:border-emerald-300 hover:bg-[#10271d]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          aria-label="Available for Work — go to Contact"
        >
          <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inset-0 rounded-full bg-emerald-400 opacity-70 motion-safe:animate-pulse" />
            <span className="relative m-auto h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
          </span>
          Available for Work
        </a>
        <p className="max-w-full font-body text-xs leading-snug text-muted-foreground xl:text-white/85 xl:drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
          Open to Full-time, Remote &amp; International Opportunities
        </p>
      </div>
      <CareerHighlights isLoading={isLoading} />
    </section>
  );
};

export default HeroSection;