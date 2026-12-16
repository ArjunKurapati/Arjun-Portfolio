import { Project } from "./types";

export const letMeForget: Project = {
  id: "let-me-forget",
  title: "Let Me Forget",
  description: "A first-person puzzle exploration experience.",
  category: "personal",
  icon: "Gamepad2",
  genre: "First Person · Puzzle Exploration",
  thumbnailImage: "/images/let-me-forget.png",
  coverImage: "/images/let-me-forget-cover.png",
  
  sections: [
    {
      type: "text",
      title: "Project Notes",
      paragraphs: [
        {
          text: "Full project details and breakdown coming soon.",
          highlights: ["coming soon"]
        }
      ]
    },
    { type: "levelExperienceCTA", url: "", imageUrl: "/images/cta-reference.png" }
  ]
};
