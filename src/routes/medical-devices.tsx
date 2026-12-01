import { createFileRoute } from "@tanstack/react-router";
import { HeartPulse } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/medical-devices")({
  head: () => ({
    meta: [
      { title: "Medical Devices — SBMT OS" },
      { name: "description", content: "The full register of hospital medical equipment with asset tags, locations and status." },
      { property: "og:title", content: "Medical Devices — SBMT OS" },
      { property: "og:description", content: "The full register of hospital medical equipment with asset tags, locations and status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Medical Devices" description="The full register of hospital medical equipment with asset tags, locations and status." icon={HeartPulse} />,
});
