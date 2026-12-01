import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Trolley Inventory — SBMT OS" },
      { name: "description", content: "Tools, cables, probes and spare parts stored in each trolley compartment." },
      { property: "og:title", content: "Trolley Inventory — SBMT OS" },
      { property: "og:description", content: "Tools, cables, probes and spare parts stored in each trolley compartment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Trolley Inventory" description="Tools, cables, probes and spare parts stored in each trolley compartment." icon={Package} />,
});
