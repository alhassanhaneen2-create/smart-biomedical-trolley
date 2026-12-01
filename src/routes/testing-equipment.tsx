import { createFileRoute } from "@tanstack/react-router";
import { Gauge } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/testing-equipment")({
  head: () => ({
    meta: [
      { title: "Testing Equipment — SBMT OS" },
      { name: "description", content: "Analyzers and simulators carried on the trolley, with availability and calibration state." },
      { property: "og:title", content: "Testing Equipment — SBMT OS" },
      { property: "og:description", content: "Analyzers and simulators carried on the trolley, with availability and calibration state." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Testing Equipment" description="Analyzers and simulators carried on the trolley, with availability and calibration state." icon={Gauge} />,
});
