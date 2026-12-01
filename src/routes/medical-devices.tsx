import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { DEVICES, statusClass, type Device } from "@/components/sbmt/devices";
import { DeviceProfile } from "@/components/sbmt/device-profile";

export const Route = createFileRoute("/medical-devices")({
  head: () => ({
    meta: [
      { title: "Medical Devices — SBMT OS" },
      { name: "description", content: "Register of hospital medical equipment with status, location and maintenance dates." },
      { property: "og:title", content: "Medical Devices — SBMT OS" },
      { property: "og:description", content: "Register of hospital medical equipment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const FILTERS = ["All", "Operational", "Under Maintenance", "Out of Service"] as const;

function Page() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Device>();
  const rows = DEVICES.filter((d) => (filter === "All" || d.status === filter) &&
    `${d.name} ${d.assetId} ${d.department} ${d.manufacturer}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-navy">Medical Devices</h1>
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, asset ID, department…" aria-label="Filter devices"
          className="min-w-0 flex-1 basis-60 rounded-md border border-input px-3 py-2 text-sm" />
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-md border px-3 py-2 text-sm",
            filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border text-navy hover:bg-secondary")}>{f}</button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs text-muted-foreground">
            <tr>{["Asset ID", "Device", "Manufacturer / Model", "Department", "Location", "Status", "Next PM"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((d) => (
              <tr key={d.assetId} onClick={() => setSel(d)} className={cn("cursor-pointer hover:bg-secondary", sel?.assetId === d.assetId && "bg-primary/5")}>
                <td className="px-3 py-2 font-mono text-xs">{d.assetId}</td>
                <td className="px-3 py-2 font-medium">{d.name}</td>
                <td className="px-3 py-2">{d.manufacturer} {d.model}</td>
                <td className="px-3 py-2">{d.department}</td>
                <td className="px-3 py-2">{d.room}</td>
                <td className="px-3 py-2"><span className={cn("whitespace-nowrap rounded-full border px-2 py-0.5 text-xs", statusClass[d.status])}>{d.status}</span></td>
                <td className="px-3 py-2 font-mono text-xs">{d.nextPM}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No devices match.</td></tr>}
          </tbody>
        </table>
      </div>
      {sel && <DeviceProfile device={sel} />}
    </div>
  );
}
