import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect, Suspense, lazy } from "react";
import { Gamepad2, Map, Mountain, Compass, Building, Layers } from "lucide-react";
import ProjectCard from "./ProjectCard";
import SilkroadHandwrittenNote from "./SilkroadHandwrittenNote";
import StellaGhostPeek from "./StellaGhostPeek";
import { projects, getProjectsByCategory, Project } from "@/data/projects";

// Reuse the same primary gameplay section as the project detail page.
const getGameplayPreview = (project: Project) => {
  const sections = project.id === "yokai-tales-fox"
    ? project.levels?.find(level => level.id === "fishing-village")?.sections
    : project.sections;
  const video = sections?.find(section => section.type === "video");
  return video?.type === "video" ? video.videoUrl : undefined;
};

// Lazy load ProjectModal - only load when needed
const ProjectModal = lazy(() => import("./ProjectModal"));

const itchCardUrls: Record<string, string> = {
  "puddle-whispers": "https://chris-pepe.itch.io/puddle-whispers",
  "just-my-duck": "https://futuregames.itch.io/justmyduck",
  "sushi-2-go": "https://futuregames.itch.io/sushi-2-go",
};

const iconComponents: Record<string, React.ReactNode> = {
  Gamepad2: <Gamepad2 className="w-8 h-8 text-primary" />,
  Map: <Map className="w-8 h-8 text-primary" />,
  Mountain: <Mountain className="w-8 h-8 text-primary" />,
  Compass: <Compass className="w-8 h-8 text-primary" />,
  Building: <Building className="w-8 h-8 text-primary" />,
  Layers: <Layers className="w-8 h-8 text-primary" />,
};

interface ProjectSectionProps {
  category: Project["category"];
  title?: string;
  id?: string;
  showHeader?: boolean;
}

const ProjectSection = ({ category, title, id, showHeader = true }: ProjectSectionProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const categoryProjects = getProjectsByCategory(category);
  
  // Filter out any invalid/empty projects
  // For personal projects: must have valid title, id, AND valid thumbnail image (not placeholder)
  // For group projects: must have valid title and id
  const validProjects = categoryProjects.filter(project => {
    // Basic validation: project exists, has title and id
    if (!project || !project.title || project.title.trim() === "" || !project.id) {
      return false;
    }
    
    // For personal projects: also require valid thumbnail image (not placeholder)
    if (category === "personal") {
      const hasValidImage = project.thumbnailImage && 
                            project.thumbnailImage.trim() !== "" && 
                            project.thumbnailImage !== "/placeholder.svg" &&
                            !project.thumbnailImage.includes("placeholder");
      return hasValidImage;
    }
    
    // For group projects: basic validation is enough
    return true;
  });
  
  // Check if only one project exists (for centering)
  const isSingleProject = validProjects.length === 1;
  
  // Consistent spacing for both sections
  const paddingTop = category === "professional" ? "pt-4" : "pt-16";
  const paddingBottom = "pb-20";

  // Don't render section if no valid projects
  if (validProjects.length === 0) {
    return null;
  }

  return (
    <section
  className={`relative ${paddingTop} ${paddingBottom} px-6 ${category === "personal" ? "scroll-mt-20" : ""}`}
  id={id}
  ref={ref}
>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-40 h-40 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-20 w-60 h-60 bg-primary/3 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <motion.div
  className="mb-16 text-center"
  initial={{ opacity: 0, y: 30 }}
  animate={isInView ? { opacity: 1, y: 0 } : {}}
  transition={{ duration: 0.8 }}
>
  {showHeader && title && (
    <>
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="w-12 h-px bg-gradient-to-r from-transparent to-primary" />
        <span className="font-heading text-sm tracking-[0.2em] text-primary uppercase">
          Portfolio
        </span>
        <div className="w-12 h-px bg-gradient-to-l from-transparent to-primary" />
      </div>

      <h2 className="font-section-title text-3xl md:text-5xl font-normal text-foreground mb-4 relative">
        <span className="relative z-10">{title}</span>
        <span 
          className="absolute inset-0 blur-2xl opacity-40 bg-gradient-to-r from-primary/50 via-purple-400/40 to-pink-400/30 -z-10"
          aria-hidden="true"
        />
      </h2>
    </>
  )}

  <p className="font-body text-muted-foreground max-w-lg mx-auto">
    Select a project to explore the design process and final implementation
  </p>
</motion.div>

        <div className={isSingleProject 
          ? "grid grid-cols-1 justify-items-center gap-6 md:gap-8 items-stretch" 
          : category === "group" 
            ? "group-projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch"
          : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch"
        }>
          <style>{`
            .group-projects-grid {
              justify-items: start;
            }
            @media (min-width: 1024px) {
              .group-projects-grid {
                justify-items: start;
              }
              /* Center last row when there are exactly 2 items (items 4 and 5) */
              .group-projects-grid > div:nth-child(4):nth-last-child(2) {
                grid-column: 2;
                justify-self: center;
              }
              .group-projects-grid > div:nth-child(5):last-child {
                grid-column: 3;
                justify-self: center;
              }
              /* For 4 items total: center the last item in middle column */
              .group-projects-grid > div:nth-child(4):last-child:not(:nth-last-child(2)) {
                grid-column: 2;
                justify-self: center;
              }
            }
          `}</style>
          {validProjects.map((project, index) => (
            <div key={project.id} className={isSingleProject ? `w-full max-w-[400px]${category === "professional" && project.id === "yokai-tales-fox" ? " relative silkroad-note-host" : ""}` : project.id === "metro-descent" ? "w-full relative isolate stella-ghost-host" : "w-full"}>
              {project.id === "metro-descent" && <StellaGhostPeek />}
              <ProjectCard
                title={project.title}
                projectHref={`/projects/${project.id}`}
                description={project.description}
                role=""
                tools={[]}
                icon={iconComponents[project.icon]}
                index={index}
                image={project.thumbnailImage}
                genre={project.genre}
                hasImage={(category === "personal" && !!project.thumbnailImage) || (project.id === "metro-descent" && !!project.thumbnailImage) || (project.id === "just-my-duck" && !!project.thumbnailImage)}
                imageOnly={true}
                gameplayPreviewUrl={getGameplayPreview(project)}
                showItchBadge={Object.prototype.hasOwnProperty.call(itchCardUrls, project.id) || project.id === "sabershot-jack-of-all-blades"}
                itchUrl={itchCardUrls[project.id]}
                showDriveBadge={category === "personal" && ["the-lost-underworld", "the-light-remains", "let-me-forget"].includes(project.id)}
                steamUrl={project.id === "yokai-tales-fox" ? "https://store.steampowered.com/app/2817760/Yokai_Tales_Fox/" : project.id === "metro-descent" ? "https://store.steampowered.com/app/4573570/Echoes_of_Stella/" : undefined}
                onClick={() => window.dispatchEvent(new CustomEvent('openProject', { detail: { projectId: project.id } }))}
              />
              {category === "professional" && project.id === "yokai-tales-fox" && (
                <SilkroadHandwrittenNote />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ProjectsSection = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Function to sync modal state with current URL
  const syncModalWithUrl = () => {
    const pathname = window.location.pathname;
    if (pathname.startsWith('/projects/')) {
      const projectId = pathname.replace('/projects/', '');
      const project = projects.find(p => p.id === projectId);
      if (project) {
        setSelectedProject(project);
      } else {
        // Invalid project ID in URL, redirect to home
        window.history.replaceState(null, '', '/');
        setSelectedProject(null);
      }
    } else {
      // URL is not a project URL, close modal
      setSelectedProject(null);
    }
  };

  useEffect(() => {
    // Check URL on mount to open project if URL is /projects/project-id
    syncModalWithUrl();

    const handleOpenProject = (event: CustomEvent<{ projectId: string }>) => {
      const project = projects.find(p => p.id === event.detail.projectId);
      if (project) {
        setSelectedProject(project);
      }
    };

    // Listen to popstate (back/forward button) to sync UI with URL changes
    const handlePopState = () => {
      syncModalWithUrl();
    };

    window.addEventListener('openProject', handleOpenProject as EventListener);
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('openProject', handleOpenProject as EventListener);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return (
    <><section id="professional-work" className="relative pt-20 pb-4 px-6 scroll-mt-20">
  <div className="max-w-7xl mx-auto">
    <div className="text-center">
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="w-12 h-px bg-gradient-to-r from-transparent to-primary" />
        <span className="font-heading text-sm tracking-[0.2em] text-primary uppercase">
          Portfolio
        </span>
        <div className="w-12 h-px bg-gradient-to-l from-transparent to-primary" />
      </div>

      <h2 className="font-section-title text-3xl md:text-5xl font-normal text-foreground">
        Professional Work
      </h2>
    </div>
  </div>
</section>
      <ProjectSection
  category="professional"
  title=""
  showHeader={false}
/>
      <ProjectSection category="personal" title="Personal Projects" id="personal-projects" />
      <ProjectSection category="group" title="Group Projects" id="group-projects" />

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            onClose={() => {
              setSelectedProject(null);
              // Update URL when closing manually
              if (window.location.pathname.startsWith('/projects/')) {
                window.history.replaceState(null, '', '/');
              }
              window.dispatchEvent(new CustomEvent('closeProject'));
            }}
          />
        </Suspense>
      )}
    </>
  );
};

export default ProjectsSection;
