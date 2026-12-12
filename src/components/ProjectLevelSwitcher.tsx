import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import "./ProjectLevelSwitcher.css";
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
      <div className="mx-auto mb-8 w-full max-w-xl">
        <h3 className="mb-3 text-center font-heading text-xs font-semibold tracking-wide text-foreground sm:text-sm">
          Select a Level to Explore
        </h3>
        <div className="flex w-full flex-wrap justify-center gap-2 sm:gap-4" role="group" aria-label="Select level">
          {levels.map((level, index) => {
            const selected = index === selection.index;
            return (
              <button
                key={level.id}
                type="button"
                aria-pressed={selected}
                data-analytics-level={level.id}
                aria-controls={panelId}
                onClick={() => selectLevel(index)}
                className={`portfolio-level-button relative isolate inline-flex items-center justify-center gap-1.5 min-w-0 flex-1 basis-[40%] max-w-[16rem] min-h-12 rounded-lg border px-2 py-3 font-heading text-xs font-semibold leading-snug cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-5 sm:text-sm ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border-primary/50 bg-primary/10 text-foreground hover:bg-primary/20 hover:border-primary/80"
                }`}
              >
                <span className="relative z-10">{level.label}</span>
                {!selected && (
                  <>
                    <ArrowRight aria-hidden="true" className="relative z-10 h-3.5 w-3.5 shrink-0 text-primary sm:h-4 sm:w-4" />
                    <span aria-hidden="true" className="portfolio-level-pulse pointer-events-none absolute inset-0 rounded-lg" />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                      <span className="portfolio-level-shine absolute inset-y-0 left-0 w-2/5" />
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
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
