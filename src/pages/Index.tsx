import { useState, useLayoutEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useHomepageMusic } from "@/hooks/useProjectMusic";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import HomeSkillsSection from "@/components/HomeSkillsSection";
import AboutSection from "@/components/AboutSection";
import ProjectsSection from "@/components/ProjectsSection";
import EnvironmentArtSection from "@/components/EnvironmentArtSection";
import ExperienceSection from "@/components/ExperienceSection";
import ContactSection from "@/components/ContactSection";
import EasterEgg from "@/components/EasterEgg";
import LoadingScreen from "@/components/LoadingScreen";
import ThemeToggle from "@/components/ThemeToggle";
import { useBackButtonHandler } from "@/hooks/useBackButtonHandler";

import Seo from "@/components/Seo";
import { motion, AnimatePresence } from "framer-motion";

type RefreshWindow = Window & {
  __portfolioHomeReload?: boolean;
  __portfolioPreviousRestoration?: ScrollRestoration;
};

let introCompleted = false;

const Index = () => {
  const [isLoading, setIsLoading] = useState(() => window.location.pathname === "/" && !introCompleted);
  const refreshWindow = window as RefreshWindow;

  useLayoutEffect(() => {
    if (refreshWindow.__portfolioHomeReload && window.location.pathname === "/") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, []);

  const completeLoading = () => {
    if (refreshWindow.__portfolioHomeReload) {
      if (window.location.pathname === "/") {
        // Reset while the loading overlay is still visible.
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
      refreshWindow.__portfolioHomeReload = false;
      if ("scrollRestoration" in history) {
        history.scrollRestoration = refreshWindow.__portfolioPreviousRestoration ?? "auto";
      }
    }
    introCompleted = true;
    setIsLoading(false);
  };
  
  // Handle browser back button
  useBackButtonHandler();
  const homepageMusic = useHomepageMusic(isLoading);
  
  return (
    <>
      <Seo />

      {/* Loading screen */}
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={completeLoading} />}
      </AnimatePresence>

      {/* Main content */}
      <motion.div 
        className="relative min-h-screen bg-background overflow-x-hidden"
        initial={{ opacity: isLoading ? 0 : 1 }}
        animate={{ opacity: isLoading ? 0 : 1 }}
        transition={{ duration: 0.42, ease: "easeInOut" }}
      >
        {/* Atmospheric overlays */}
        <div className="noise-overlay" />
        <div className="vignette" />
        <div className="scan-lines" />
        
        {/* Navigation */}
        <Navigation />
        
        {/* Main content */}
        <main className="pt-16">
          <div id="home">
            <HeroSection isLoading={isLoading} />
          </div>
          
          <HomeSkillsSection />
          
          <div id="personal-projects">
            <ProjectsSection />
          </div>
          
          <EnvironmentArtSection />
          
          <div id="my-journey" className="scroll-mt-20">
            <ExperienceSection />
          </div>
          
          <div id="about">
            <AboutSection />
          </div>
          
          <div id="contact">
            <ContactSection />
          </div>
        </main>
        
        {/* Easter egg listener */}
        <EasterEgg />
        
        
        {/* Homepage sound control uses the same global soundtrack mute state. */}
        {homepageMusic.active && (
          <button
            type="button"
            data-home-music-toggle
            onClick={homepageMusic.toggle}
            aria-label={!homepageMusic.muted ? "Mute background music" : "Enable background music"}
            aria-pressed={!homepageMusic.muted}
            aria-describedby={homepageMusic.awaitingInteraction ? "home-music-status" : undefined}
            title={homepageMusic.awaitingInteraction ? "Sound enabled; interact with the page to play music" : !homepageMusic.muted ? "Mute background music" : "Enable background music"}
            className="fixed bottom-6 right-20 z-50 inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/60 bg-background/95 text-primary shadow-[0_0_15px_hsla(262,83%,58%,0.25)] backdrop-blur-sm cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            {!homepageMusic.muted ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}

        {homepageMusic.active && homepageMusic.awaitingInteraction && (
          <span id="home-music-status" role="status" className="pointer-events-none fixed bottom-[4.5rem] right-20 z-50 rounded-md border border-primary/40 bg-background/95 px-2 py-1 text-xs text-foreground shadow-sm">
            Interact to play music
          </span>
        )}

        {/* Theme toggle */}
        <ThemeToggle />
      </motion.div>
    </>
  );
};

export default Index;