import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ProjectLevel } from "@/data/projects/types";
import { SectionRenderer } from "./project-sections";

interface ProjectLevelSwitcherProps {
  projectId: string;
  levels: ProjectLevel[];
  renderAfterLevels?: (activeLevel: ProjectLevel) => ReactNode;
}

// The cover and navigation remain in ProjectModal, outside the moving panel.
const ProjectLevelSwitcher = ({ projectId, levels, renderAfterLevels }: ProjectLevelSwitcherProps) => {
  const [selection, setSelection] = useState({ index: 0, direction: 0 });
  const contentRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const reduceMotion = useReducedMotion();
  const activeLevel = levels[selection.index];

  const selectLevel = (index: number) => {
    if (index === selection.index) return;
    // Pause old media immediately; the keyed panel then unmounts and cleans up.
    contentRef.current?.querySelectorAll("video").forEach((video) => video.pause());
    setSelection({ index, direction: index > selection.index ? 1 : -1 });
  };

  if (!activeLevel) return null;

  return (
    <>
      <div className="mx-auto mb-8 flex w-full max-w-xl flex-wrap justify-center gap-2 sm:gap-4" role="group" aria-label="Select level">
        {levels.map((level, index) => {
          const selected = index === selection.index;
          return (
            <button
              key={level.id}
              type="button"
              aria-pressed={selected}
              aria-controls={panelId}
              onClick={() => selectLevel(index)}
              className={`min-w-0 flex-1 basis-[40%] max-w-[16rem] min-h-12 rounded-lg border px-2 py-3 font-heading text-xs font-semibold leading-snug transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-5 sm:text-sm ${
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-[0_0_18px_hsla(262,83%,58%,0.25)] hover:bg-primary/90"
                  : "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/20 hover:border-primary/80"
              }`}
            >
              {level.label}
            </button>
          );
        })}
      </div>
      <div id={panelId} aria-label={activeLevel.label} role="region" ref={contentRef}>
        <motion.div
          key={activeLevel.id}
          initial={selection.direction === 0 || reduceMotion ? false : { x: selection.direction * 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeLevel.sections.map((section, index) => (
            <SectionRenderer
              key={`${activeLevel.id}-${index}-${section.type}`}
              section={section}
              projectId={`${projectId}-${activeLevel.id}`}
            />
          ))}
        </motion.div>
      </div>
      {/* Keep shared footer content outside the keyed sliding panel. */}
      {renderAfterLevels?.(activeLevel)}
    </>
  );
};

export default ProjectLevelSwitcher;
