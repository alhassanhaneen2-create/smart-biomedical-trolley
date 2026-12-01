import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — SBMT OS" },
      { name: "description", content: "All alerts raised by the trolley and maintenance schedule." },
      { property: "og:title", content: "Notifications — SBMT OS" },
      { property: "og:description", content: "All alerts raised by the trolley and maintenance schedule." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Notifications" description="All alerts raised by the trolley and maintenance schedule." icon={Bell} />,
});
