import { ProjectSection } from "@/data/projects/types";
import VideoSection from "./VideoSection";
import TwoColumnSection from "./TwoColumnSection";
import ScreenshotGallerySection from "./ScreenshotGallerySection";
import TextSection from "./TextSection";
import ImageGridSection from "./ImageGridSection";
import LevelLayoutSection from "./LevelLayoutSection";
import LevelBeatsSection from "./LevelBeatsSection";
import GraphSection from "./GraphSection";
import DevelopmentSection from "./DevelopmentSection";
import PostMortemSection from "./PostMortemSection";
import CreditsSection from "./CreditsSection";
import LevelExperienceCTA from "./LevelExperienceCTA";
import YokaiSteamSection from "./YokaiSteamSection";

interface SectionRendererProps {
  section: ProjectSection;
  projectId?: string;
}

const SectionRenderer = ({ section, projectId }: SectionRendererProps) => {
  switch (section.type) {
    case "video":
      return <VideoSection section={section} projectId={projectId} />;
    case "twoColumn":
      return <TwoColumnSection section={section} />;
    case "screenshotGallery":
      return <ScreenshotGallerySection section={section} />;
    case "text":
      return <TextSection section={section} />;
    case "imageGrid":
      return <ImageGridSection section={section} />;
    case "levelLayout":
      return <LevelLayoutSection section={section} />;
    case "levelBeats":
      return <LevelBeatsSection section={section} />;
    case "graph":
      return <GraphSection section={section} />;
    case "development":
      return <DevelopmentSection section={section} projectId={projectId} />;
    case "postMortem":
      return <PostMortemSection section={section} />;
    case "credits":
      return <CreditsSection section={section} />;
    case "steamCTA":
      return (
        <YokaiSteamSection
          heading={section.title}
          url={section.url}
          linkLabel={`${section.title} on Steam (opens in a new tab)`}
          className="my-10 px-4"
        />
      );
    case "itchCTA":
      return (
        <YokaiSteamSection
          platform="itch"
          heading={section.title}
          url={section.url}
          linkLabel={`${section.title} (opens in a new tab)`}
          className="my-10 px-4"
        />
      );
    case "levelExperienceCTA":
      if (projectId && ["the-lost-underworld", "the-light-remains", "let-me-forget"].includes(projectId)) {
        return <YokaiSteamSection platform="drive" heading="Download the Level" url={section.url || ""} linkLabel="Download on Google Drive (opens in a new tab)" className="my-10 px-4" />;
      }
      return <LevelExperienceCTA url={section.url} imageUrl={section.imageUrl} />;
    case "overview":
    case "focusAreas":
    case "designPillars":
    case "custom":
      // These are handled within other sections or can be extended
      return null;
    default:
      return null;
  }
};

export default SectionRenderer;
