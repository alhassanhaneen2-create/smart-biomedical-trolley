import { createFileRoute } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance Management — SBMT OS" },
      { name: "description", content: "Preventive and corrective work orders, assignments and completion records." },
      { property: "og:title", content: "Maintenance Management — SBMT OS" },
      { property: "og:description", content: "Preventive and corrective work orders, assignments and completion records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Maintenance Management" description="Preventive and corrective work orders, assignments and completion records." icon={Wrench} />,
});
