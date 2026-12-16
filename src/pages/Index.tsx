import { useState, useLayoutEffect } from "react";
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
        
        
        {/* Theme toggle */}
        <ThemeToggle />
      </motion.div>
    </>
  );
};

export default Index;