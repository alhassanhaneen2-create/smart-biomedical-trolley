import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Analytics — SBMT OS" },
      { name: "description", content: "Maintenance performance, device uptime and compliance reporting." },
      { property: "og:title", content: "Reports & Analytics — SBMT OS" },
      { property: "og:description", content: "Maintenance performance, device uptime and compliance reporting." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Reports & Analytics" description="Maintenance performance, device uptime and compliance reporting." icon={BarChart3} />,
});
