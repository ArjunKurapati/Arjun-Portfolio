import { motion } from "framer-motion";
import { useEffect, useId, useRef } from "react";
import { useGameplayHoverPreview } from "@/hooks/useGameplayHoverPreview";
import { ExternalLink } from "lucide-react";

const webkitRendering = { WebkitImageRendering: '-webkit-optimize-contrast' } as const;

interface ProjectCardProps {
  title: string;
  description: string;
  role: string;
  tools: string[];
  icon: React.ReactNode;
  index: number;
  onClick?: () => void;
  image?: string;
  genre?: string;
  hasImage?: boolean;
  imageOnly?: boolean;
  gameplayPreviewUrl?: string;
  steamUrl?: string;
  showItchBadge?: boolean;
  itchUrl?: string;
  showDriveBadge?: boolean;
  projectHref?: string;
}

const PlatformBadge = ({ title, url, platform = "itch" }: { title: string; url?: string; platform?: "itch" | "drive" }) => {
  const badgeClass = platform === "drive" ? "absolute top-3 right-3 z-20 flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-emerald-400 bg-white text-white shadow-[0_0_14px_rgba(52,168,83,0.65),0_2px_6px_rgba(0,0,0,0.6)] transition-[box-shadow,border-color] duration-300 hover:border-emerald-200 hover:shadow-[0_0_22px_rgba(52,168,83,0.9),0_2px_8px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 motion-reduce:transition-none" : "absolute top-3 right-3 z-20 flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-red-400 bg-[#fa5c5c] text-white shadow-[0_0_14px_rgba(250,92,92,0.65),0_2px_6px_rgba(0,0,0,0.6)] transition-[box-shadow,border-color] duration-300 hover:border-red-200 hover:shadow-[0_0_22px_rgba(250,92,92,0.9),0_2px_8px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 motion-reduce:transition-none";
  const platformName = platform === "drive" ? "Google Drive" : "itch.io";
  const logo = platform === "drive" ? (
    <img aria-hidden="true" alt="" draggable={false} className="h-7 w-7 shrink-0 object-contain" src="https://upload.wikimedia.org/wikipedia/commons/5/5f/Google_Drive_icon_%282026%29.svg" />
  ) : (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7 shrink-0">
      <path d="M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45c1.33 0 2.436-1.102 2.436-2.41c0 1.308 1.07 2.41 2.4 2.41c1.328 0 2.362-1.102 2.362-2.41c0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41c0 1.308 1.034 2.41 2.363 2.41c1.33 0 2.4-1.102 2.4-2.41c0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612c-3.253-.114-5.508-.134-8.87-.133c-3.362 0-7.945.053-8.87.133m6.376 6.477a2.7 2.7 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.8 2.8 0 0 1-1.95-.795a2.6 2.6 0 0 1-.446-.59a2.8 2.8 0 0 1-.486.59a2.8 2.8 0 0 1-1.95.795a.8.8 0 0 1-.264-.052a40 40 0 0 0-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85c1.952.454 5.545.662 9.15.663c3.605 0 7.198-.21 9.15-.664c1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004a40 40 0 0 0-.168-2.95a.9.9 0 0 1-.263.052a2.8 2.8 0 0 1-1.95-.795a2.7 2.7 0 0 1-.486-.59c-.127.22-.265.412-.447.59a2.8 2.8 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.7 2.7 0 0 1-.468-.602a2.7 2.7 0 0 1-.463.602a2.8 2.8 0 0 1-1.95.794h-.16a2.8 2.8 0 0 1-1.95-.793a2.7 2.7 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953A20 20 0 0 1 12 11.253c.72 0 1.438.035 2.125.107c.873-.953 1.578-.95 2.372-.953c.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07c-2.03-.075-3.156-1.55-3.156-3.025c-1.124.184-2.436.276-3.748.277c-1.312 0-2.624-.093-3.748-.277c0 1.475-1.125 2.95-3.156 3.026c-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007c.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z" />
    </svg>
  );
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={`Available on ${platformName}`}
      aria-label={`View ${title} on ${platformName} (opens in a new tab)`}
      onClick={(event) => event.stopPropagation()}
      className={badgeClass}
    >
      {logo}
    </a>
  ) : (
    <span className={badgeClass} title={`Available on ${platformName}`} role="img" aria-label={`Available on ${platformName}`}>
      {logo}
    </span>
  );
};

const ProjectCard = ({
  title,
  description,
  role,
  tools,
  icon,
  index,
  onClick,
  image,
  genre,
  hasImage = false,
  imageOnly = false,
  gameplayPreviewUrl,
  steamUrl,
  showItchBadge = false,
  itchUrl,
  showDriveBadge = false,
  projectHref,
}: ProjectCardProps) => {
  const steamGradientId = useId();
  const preview = useGameplayHoverPreview(imageOnly ? gameplayPreviewUrl : undefined);
  const progressFill = useRef<HTMLDivElement>(null);

  // Observe the existing video clock without changing playback or hover logic.
  useEffect(() => {
    if (!preview.visible) return;
    const video = preview.videoRef.current;
    const fill = progressFill.current;
    if (!video || !fill) return;

    let frame = 0;
    const update = () => {
      const duration = video.duration;
      const ratio = Number.isFinite(duration) && duration > 0
        ? Math.min(1, Math.max(0, video.currentTime / duration))
        : 0;
      fill.style.transform = `scaleX(${ratio})`;
      frame = window.requestAnimationFrame(update);
    };
    update();
    return () => {
      window.cancelAnimationFrame(frame);
      fill.style.transform = "scaleX(0)";
    };
  }, [preview.visible, preview.videoRef]);

  // Image-only mode: render all cards as image-only (for landing page)
  if (imageOnly) {
    return (
      <div
        className="relative group h-full"
        onPointerEnter={preview.enter}
        onPointerLeave={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          preview.stop();
        }}
        onPointerCancel={preview.stop}
      >
      <motion.div
        className="relative group cursor-pointer h-full"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, delay: index * 0.15, ease: [0.4, 0, 0.2, 1] }}
        whileHover={{ 
          y: -5,
          transition: { duration: 0.3 } 
        }}
        onClick={(event) => {
          preview.stop();
          onClick?.();
        }}
      >
        {/* Image container with border and glow */}
        <div className="relative rounded-lg overflow-hidden border border-primary/30 group-hover:border-primary/60 transition-all duration-300 group-hover:shadow-[0_0_30px_hsla(262,83%,58%,0.3)] h-full">
          {/* Animated glow effect on hover */}
          <motion.div
            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10"
            style={{
              background: "radial-gradient(circle at center, hsla(262, 83%, 58%, 0.15) 0%, transparent 70%)",
            }}
          />
          
          {/* Project image or placeholder */}
          {image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="aspect-video w-full object-cover object-center bg-secondary/80"
              style={{
                imageRendering: 'auto',
                ...webkitRendering,
                willChange: 'auto',
              }}
            />
          ) : (
            <div className="aspect-video bg-secondary/80 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                  {icon}
                </div>
              </div>
            </div>
          )}

          {gameplayPreviewUrl && (
            <video
              ref={preview.videoRef}
              aria-hidden="true"
              tabIndex={-1}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              onPlaying={preview.show}
              onError={preview.stop}
              className={`pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover object-center transition-opacity duration-300 motion-reduce:transition-none ${preview.visible ? "opacity-100" : "opacity-0"}`}
            />
          )}

          {gameplayPreviewUrl && preview.visible && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[11] h-[3px] overflow-hidden bg-gray-400/40"
            >
              <div
                ref={progressFill}
                className="h-full w-full origin-left bg-gradient-to-r from-violet-600 to-purple-400"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          )}

          {projectHref && (
            <a href={projectHref} aria-label={`Explore ${title}`} className="absolute inset-0 z-[12] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) { event.stopPropagation(); return; }
              event.preventDefault();
              event.stopPropagation();
              preview.stop();
              onClick?.();
            }} />
          )}

          {steamUrl ? (
            <a
              href={steamUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View on Steam"
              aria-label={`View ${title} on Steam (opens in a new tab)`}
              onClick={(event) => event.stopPropagation()}
              className="absolute top-3 right-3 z-20 flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-sky-400 bg-gradient-to-br from-[#08182f] via-[#102e50] to-[#0a1c34] text-white shadow-[0_0_14px_rgba(56,189,248,0.65),0_2px_6px_rgba(0,0,0,0.6)] transition-[box-shadow,border-color] duration-300 hover:border-cyan-200 hover:shadow-[0_0_22px_rgba(56,189,248,0.9),0_2px_8px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 motion-reduce:transition-none"
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-7 w-7 shrink-0">
                <defs>
                  <linearGradient id={steamGradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111D2E" />
                    <stop offset="55%" stopColor="#154C79" />
                    <stop offset="100%" stopColor="#1A9FFF" />
                  </linearGradient>
                </defs>
                <circle cx="12" cy="12" r="11.85" fill="white" />
                <path fill={`url(#${steamGradientId})`} d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.4 3.4 0 0 1 1.912-.59q.094.001.188.006l2.861-4.142V8.91a4.53 4.53 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911l.004.159a3.39 3.39 0 0 1-3.39 3.396a3.41 3.41 0 0 1-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0M7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25a2.551 2.551 0 0 0 3.337-3.324a2.547 2.547 0 0 0-3.255-1.413l1.523.63a1.878 1.878 0 0 1-1.445 3.467zm11.415-9.303a3.02 3.02 0 0 0-3.015-3.015a3.015 3.015 0 1 0 3.015 3.015m-5.273-.005a2.264 2.264 0 1 1 4.531 0a2.267 2.267 0 0 1-2.266 2.265a2.264 2.264 0 0 1-2.265-2.265" />
              </svg>
            </a>
          ) : showItchBadge ? (
            <PlatformBadge title={title} url={itchUrl} />
          ) : showDriveBadge ? (
            <PlatformBadge title={title} platform="drive" />
          ) : (
            <motion.div
              className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
              whileHover={{ scale: 1.1 }}
            >
              <div className="w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm border border-primary/40 flex items-center justify-center">
                <ExternalLink className="w-5 h-5 text-primary" />
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
      </div>
    );
  }

  // Image-based card layout (for personal projects with images)
  if (hasImage && image) {
    return (
      <motion.div
        className="relative group cursor-pointer h-full"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, delay: index * 0.15, ease: [0.4, 0, 0.2, 1] }}
        whileHover={{ 
          y: -5,
          transition: { duration: 0.3 } 
        }}
        onClick={onClick}
      >
        {/* Image container with border and glow */}
        <div className="relative rounded-lg overflow-hidden border border-primary/30 group-hover:border-primary/60 transition-all duration-300 group-hover:shadow-[0_0_30px_hsla(262,83%,58%,0.3)] h-full">
          {/* Animated glow effect on hover */}
          <motion.div
            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10"
            style={{
              background: "radial-gradient(circle at center, hsla(262, 83%, 58%, 0.15) 0%, transparent 70%)",
            }}
          />
          
          {/* Project image */}
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="aspect-video w-full object-cover object-center bg-secondary/80"
            style={{
              imageRendering: 'crisp-edges',
              ...webkitRendering,
            }}
          />

          {/* Hover indicator button */}
          <motion.div
            className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            whileHover={{ scale: 1.1 }}
          >
            <div className="w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm border border-primary/40 flex items-center justify-center">
              <ExternalLink className="w-5 h-5 text-primary" />
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // Default card layout (for group projects without images)
  return (
    <motion.div
      className="relative group cursor-pointer rounded-xl p-6 md:p-8 bg-secondary/50 backdrop-blur-sm border border-primary/20 hover:border-primary/40 transition-all duration-300 h-full flex flex-col"
      initial={{ opacity: 0, y: 40, rotateX: 10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: index * 0.15, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ 
        scale: 1.02, 
        y: -5,
        boxShadow: "0 20px 40px -20px hsla(262, 83%, 58%, 0.3)",
        transition: { duration: 0.3 } 
      }}
      onClick={onClick}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Animated glow effect on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: "radial-gradient(circle at center, hsla(262, 83%, 58%, 0.1) 0%, transparent 70%)",
        }}
      />

      {/* Floating animation wrapper */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: index * 0.5 }}
      >
        {/* Icon container */}
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/40 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_30px_hsla(262,83%,58%,0.3)] transition-all duration-300">
          {icon}
        </div>

        {/* Content */}
        <h3 className="font-display text-xl md:text-2xl font-bold mb-2 text-gradient group-hover:text-glow transition-all duration-300">
          {title}
        </h3>
        
        <p className="font-body text-sm md:text-base text-muted-foreground mb-4 line-clamp-2">
          {description}
        </p>

        <div className="flex items-center gap-2 mb-4">
          <span className="badge-primary font-heading text-xs tracking-wider uppercase">
            {role}
          </span>
        </div>

        {/* Tools */}
        <div className="flex flex-wrap gap-2">
          {tools.map((tool, i) => (
            <span
              key={i}
              className="px-3 py-1 text-xs font-body text-muted-foreground bg-background/50 rounded-full border border-border/50 group-hover:border-primary/30 transition-colors duration-300"
            >
              {tool}
            </span>
          ))}
        </div>

        {/* Hover indicator */}
        <motion.div
          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          whileHover={{ scale: 1.1 }}
        >
          <ExternalLink className="w-5 h-5 text-primary" />
        </motion.div>
      </motion.div>

      {/* HUD corners */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-primary/30 group-hover:border-primary/60 transition-colors duration-300" />
      <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-primary/30 group-hover:border-primary/60 transition-colors duration-300" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-primary/30 group-hover:border-primary/60 transition-colors duration-300" />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-primary/30 group-hover:border-primary/60 transition-colors duration-300" />
    </motion.div>
  );
};

export default ProjectCard;