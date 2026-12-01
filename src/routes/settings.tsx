import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — SBMT OS" },
      { name: "description", content: "Trolley configuration, user roles and system preferences." },
      { property: "og:title", content: "Settings — SBMT OS" },
      { property: "og:description", content: "Trolley configuration, user roles and system preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Settings" description="Trolley configuration, user roles and system preferences." icon={Settings} />,
});
