import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn, ZoomOut, SkipBack } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
interface ScreenshotGalleryProps {
  images: string[];
  title?: string;
  fit?: "cover" | "contain";
}
const ScreenshotGallery = ({
  images,
  title = "Overview Screenshots",
  fit = "cover"
}: ScreenshotGalleryProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const goToPrevious = () => {
    setCurrentIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
    setZoomLevel(1);
  };
  const goToNext = () => {
    setCurrentIndex(prev => prev === images.length - 1 ? 0 : prev + 1);
    setZoomLevel(1);
  };
  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setZoomLevel(1);
  };
  const openLightbox = () => {
    setIsLightboxOpen(true);
    setZoomLevel(1);
  };
  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setZoomLevel(1);
    // Clean up data attribute after animation
    setTimeout(() => {
      const lightbox = document.querySelector('[data-lightbox-open="true"]');
      if (lightbox) {
        lightbox.removeAttribute('data-lightbox-open');
      }
    }, 200);
  };
  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.5, 3));
  };
  const zoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.5, 1));
  };

  // Handle keyboard navigation in lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if not already handled by parent modal
      if (e.key === "Escape") {
        e.stopPropagation();
        closeLightbox();
      }
      if (e.key === "ArrowLeft") {
        e.stopPropagation();
        goToPrevious();
      }
      if (e.key === "ArrowRight") {
        e.stopPropagation();
        goToNext();
      }
      if (e.key === "+" || e.key === "=") {
        e.stopPropagation();
        zoomIn();
      }
      if (e.key === "-") {
        e.stopPropagation();
        zoomOut();
      }
    };
    // Don't modify body overflow - parent modal already handles it
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isLightboxOpen]);
  // Show placeholder gallery even if images are empty strings (for future uploads)
  const hasValidImages = images.some(img => img && img.trim() !== "");
  if (!images.length && !hasValidImages) return null;
  return <>
      <div className="mt-6 flex flex-col items-center w-full">
        {/* Section Header */}
        <div className="w-full bg-primary/60 rounded-md px-4 py-3 mb-6">
          <h3 className="font-display text-lg font-semibold text-foreground text-center">
            {title}
          </h3>
        </div>

        {/* Main Image Display - Larger Size */}
        <div className="relative w-full max-w-4xl mx-auto flex items-center justify-center gap-4">
          {/* Left Arrow */}
          <button onClick={goToPrevious} className="flex-shrink-0 p-2.5 rounded-full bg-background/90 border border-border/50 text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-md" aria-label="Previous image">
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Image Container */}
          <div className="relative w-full max-w-3xl">
            <div className={`relative ${fit === "contain" ? "aspect-[16/10]" : "aspect-video"} bg-background rounded-xl overflow-hidden border border-border/50 shadow-lg ${images[currentIndex] && images[currentIndex].trim() !== "" ? 'cursor-pointer group' : ''}`} onClick={images[currentIndex] && images[currentIndex].trim() !== "" ? openLightbox : undefined}>
              <AnimatePresence mode="wait">
                {images[currentIndex] && images[currentIndex].trim() !== "" ? (
                  <motion.img key={currentIndex} src={images[currentIndex]} alt={`Screenshot ${currentIndex + 1}`} className={`w-full h-full object-${fit}`} initial={{
                    opacity: 0
                  }} animate={{
                    opacity: 1
                  }} exit={{
                    opacity: 0
                  }} transition={{
                    duration: 0.2
                  }} />
                ) : (
                  <motion.div key={`placeholder-${currentIndex}`} className="w-full h-full flex items-center justify-center bg-muted/20" initial={{
                    opacity: 0
                  }} animate={{
                    opacity: 1
                  }} exit={{
                    opacity: 0
                  }} transition={{
                    duration: 0.2
                  }}>
                    <p className="font-body text-sm text-muted-foreground text-center px-4">
                      Screenshot Coming Soon
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Fullscreen hint overlay - only show if image exists */}
              {images[currentIndex] && images[currentIndex].trim() !== "" && (
                <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-all duration-200 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-background/80 backdrop-blur-sm rounded-full p-3">
                    <Maximize2 className="w-6 h-6 text-foreground" />
                  </div>
                </div>
              )}

              {/* Image Counter */}
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-background/80 backdrop-blur-sm border border-border/50">
                <span className="text-sm font-thin text-left font-sans text-primary-foreground bg-black/0">
                  {currentIndex + 1} / {images.length}
                </span>
              </div>
            </div>
          </div>

          {/* Right Arrow */}
          <button onClick={goToNext} className="flex-shrink-0 p-2.5 rounded-full bg-background/90 border border-border/50 text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-md" aria-label="Next image">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Horizontal Thumbnail Strip */}
        <div className="mt-3 w-full max-w-4xl overflow-x-auto">
          <div className="flex gap-2 justify-center pb-1">
            {images.map((image, index) => (
              <button 
                key={index} 
                onClick={() => goToSlide(index)} 
                className={`flex-shrink-0 w-12 h-8 md:w-18 md:h-11 rounded-md overflow-hidden border transition-all duration-200 ${
                  index === currentIndex 
                    ? "border-primary ring-2 ring-primary/40 opacity-100 scale-105" 
                    : "border-border/40 opacity-60 hover:opacity-100 hover:border-primary/50"
                }`}
              >
                {image && image.trim() !== "" ? (
                  <img src={image} alt={`Thumbnail ${index + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && <motion.div 
          data-lightbox-open="true"
          initial={{
            opacity: 0
          }} 
          animate={{
            opacity: 1
          }} 
          exit={{
            opacity: 0
          }} 
          transition={{
            duration: 0.2
          }} 
          className="fixed inset-0 z-[90] flex items-center justify-center bg-background/95 backdrop-blur-md" 
          onClick={closeLightbox}
        >
            {/* Top Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              {/* Zoom Controls */}
              <div className="flex items-center gap-1 bg-background/80 backdrop-blur-sm border border-border/50 rounded-full px-2 py-1">
                <button onClick={e => {
              e.stopPropagation();
              zoomOut();
            }} disabled={zoomLevel <= 1} className="p-1.5 rounded-full text-foreground hover:bg-primary/20 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed" aria-label="Zoom out">
                  <ZoomOut className="w-5 h-5" />
                </button>
                <span className="font-heading text-sm text-foreground min-w-[3rem] text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button onClick={e => {
              e.stopPropagation();
              zoomIn();
            }} disabled={zoomLevel >= 3} className="p-1.5 rounded-full text-foreground hover:bg-primary/20 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed" aria-label="Zoom in">
                  <ZoomIn className="w-5 h-5" />
                </button>
              </div>

              {/* Close Button */}
              <button onClick={closeLightbox} className="p-2 rounded-full bg-background/80 border border-border/50 text-foreground hover:bg-destructive/20 hover:border-destructive/50 transition-all duration-200" aria-label="Close lightbox">
                <SkipBack className="w-6 h-6" />
              </button>
            </div>

            {/* Navigation Arrows */}
            <button onClick={e => {
          e.stopPropagation();
          goToPrevious();
        }} className="absolute left-4 md:left-8 p-3 rounded-full bg-background/80 border border-border/50 text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 z-10" aria-label="Previous image">
              <ChevronLeft className="w-7 h-7" />
            </button>

            <button onClick={e => {
          e.stopPropagation();
          goToNext();
        }} className="absolute right-4 md:right-8 p-3 rounded-full bg-background/80 border border-border/50 text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 z-10" aria-label="Next image">
              <ChevronRight className="w-7 h-7" />
            </button>

            {/* Lightbox Image with Zoom */}
            <motion.div className="max-w-[90vw] max-h-[85vh] relative overflow-auto" onClick={e => e.stopPropagation()} initial={{
          scale: 0.9,
          opacity: 0
        }} animate={{
          scale: 1,
          opacity: 1
        }} exit={{
          scale: 0.9,
          opacity: 0
        }} transition={{
          duration: 0.2
        }}>
              <AnimatePresence mode="wait">
                <motion.img key={`${currentIndex}-${zoomLevel}`} src={images[currentIndex]} alt={`Screenshot ${currentIndex + 1}`} className="max-w-full max-h-[85vh] object-contain rounded-lg border border-border/30 shadow-2xl cursor-grab active:cursor-grabbing" style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center'
            }} initial={{
              opacity: 0
            }} animate={{
              opacity: 1
            }} exit={{
              opacity: 0
            }} transition={{
              duration: 0.15
            }} draggable={zoomLevel > 1} />
              </AnimatePresence>
            </motion.div>

            {/* Image Counter in Lightbox */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm border border-border/50">
              <span className="font-heading text-sm text-foreground">
                {currentIndex + 1} / {images.length}
              </span>
            </div>
          </motion.div>}
      </AnimatePresence>
    </>;
};
export default ScreenshotGallery;