import { createFileRoute } from "@tanstack/react-router";
import { SimulationStudio } from "@/components/studio/simulation-studio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BLACKOUT — Simulation Studio" },
      {
        name: "description",
        content:
          "A controlled, visual-only security simulation studio. Configure Windows, macOS, and Linux scenarios with fictional recovery and demo settlements.",
      },
      { property: "og:title", content: "BLACKOUT — Simulation Studio" },
      {
        property: "og:description",
        content:
          "BLACKOUT Locker and KRONOS Vault, unified in a safe, browser-local simulation studio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SimulationStudio,
});
