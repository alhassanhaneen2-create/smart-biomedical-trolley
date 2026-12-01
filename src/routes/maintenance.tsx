import { createFileRoute, Link } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import { SectionPage } from "@/components/sbmt/section-page";
import { findDevice } from "@/components/sbmt/devices";

export const Route = createFileRoute("/maintenance")({
  validateSearch: (s: Record<string, unknown>): { device?: string } =>
    typeof s["device"] === "string" ? { device: s["device"] } : {},
  head: () => ({
    meta: [
      { title: "Maintenance Management — SBMT OS" },
      { name: "description", content: "Preventive and corrective work orders, assignments and completion records." },
      { property: "og:title", content: "Maintenance Management — SBMT OS" },
      { property: "og:description", content: "Preventive and corrective work orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { device } = Route.useSearch();
  const d = device ? findDevice(device) : undefined;
  return (
    <div className="space-y-6">
      {d && (
        <div className="rounded-md border border-primary/30 bg-primary/5 p-4">
          <p className="text-xs uppercase tracking-wide text-primary">Maintenance session started</p>
          <p className="mt-1 text-lg font-semibold text-navy">{d.name} · {d.manufacturer} {d.model}</p>
          <p className="text-sm text-muted-foreground">{d.assetId} · S/N {d.serial} · {d.room}</p>
          <Link to="/device-recognition" className="mt-2 inline-block text-sm font-medium text-primary">Identify another device</Link>
        </div>
      )}
      <SectionPage title="Maintenance Management" description="Preventive and corrective work orders, assignments and completion records." icon={Wrench} />
    </div>
  );
}
