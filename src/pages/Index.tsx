import { useState, useMemo, useLayoutEffect } from "react";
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

import { Helmet } from "react-helmet-async";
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
  
  // Get absolute URL for og:image
  const ogImageUrl = useMemo(() => {
    return 'https://arjunkurapati.com/og-image.jpg';
  }, []);

  return (
    <>
      <Helmet>
        {/* Basic SEO Metadata */}
        <title>Kurapati Arjun – Game & Level Designer</title>
        <meta 
          name="description" 
          content="Portfolio of Kurapati Arjun showcasing level design, gameplay systems, and game projects." 
        />
        <link rel="canonical" href="https://arjunkurapati.com/" />
        <meta name="robots" content="index, follow" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Kurapati Arjun" />
        <meta property="og:title" content="Kurapati Arjun – Game & Level Designer" />
        <meta property="og:description" content="Portfolio of Kurapati Arjun showcasing level design, gameplay systems, and game projects." />
        <meta property="og:url" content="https://arjunkurapati.com/" />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        
        {/* Twitter / X Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Kurapati Arjun – Game & Level Designer" />
        <meta name="twitter:description" content="Portfolio of Kurapati Arjun showcasing level design, gameplay systems, and game projects." />
        <meta name="twitter:image" content={ogImageUrl} />
        <meta name="twitter:creator" content="Kurapati Arjun" />
      </Helmet>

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