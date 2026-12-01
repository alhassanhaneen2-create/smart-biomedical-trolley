import { createFileRoute } from "@tanstack/react-router";
import { Crosshair } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/calibration")({
  head: () => ({
    meta: [
      { title: "Calibration — SBMT OS" },
      { name: "description", content: "Calibration schedules and certificates for every analyzer and reference instrument." },
      { property: "og:title", content: "Calibration — SBMT OS" },
      { property: "og:description", content: "Calibration schedules and certificates for every analyzer and reference instrument." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Calibration" description="Calibration schedules and certificates for every analyzer and reference instrument." icon={Crosshair} />,
});
