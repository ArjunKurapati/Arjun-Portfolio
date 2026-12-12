import { motion } from "framer-motion";
import { useId } from "react";
import { ExternalLink } from "lucide-react";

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
  steamUrl?: string;
}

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
  steamUrl,
}: ProjectCardProps) => {
  const steamGradientId = useId();
  // Image-only mode: render all cards as image-only (for landing page)
  if (imageOnly) {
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
          
          {/* Project image or placeholder */}
          {image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="aspect-video w-full object-cover object-center bg-secondary/80"
              style={{
                imageRendering: 'auto',
                WebkitImageRendering: '-webkit-optimize-contrast',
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

          {steamUrl ? (
            <a
              href={steamUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View on Steam"
              aria-label={`View ${title} on Steam (opens in a new tab)`}
              onClick={(event) => event.stopPropagation()}
              className="absolute top-3 right-3 z-20 flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-400 bg-gradient-to-br from-[#08182f] via-[#102e50] to-[#0a1c34] text-white shadow-[0_0_14px_rgba(56,189,248,0.65),0_2px_6px_rgba(0,0,0,0.6)] transition-[box-shadow,border-color] duration-300 hover:border-cyan-200 hover:shadow-[0_0_22px_rgba(56,189,248,0.9),0_2px_8px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 motion-reduce:transition-none"
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-9 w-9 shrink-0">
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
              WebkitImageRendering: '-webkit-optimize-contrast',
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