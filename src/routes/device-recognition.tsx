import { createFileRoute } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";

export const Route = createFileRoute("/device-recognition")({
  head: () => ({
    meta: [
      { title: "Device Recognition — SBMT OS" },
      { name: "description", content: "Scan a device barcode or RFID tag to identify it and load its service history." },
      { property: "og:title", content: "Device Recognition — SBMT OS" },
      { property: "og:description", content: "Scan a device barcode or RFID tag to identify it and load its service history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SectionPage title="Device Recognition" description="Scan a device barcode or RFID tag to identify it and load its service history." icon={ScanLine} />,
});
