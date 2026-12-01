import { Link } from "@tanstack/react-router";
import { Wrench, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusClass, type Device } from "./devices";
import { useStore } from "./store";

export function DeviceProfile({ device: d }: { device: Device }) {
  const { records } = useStore();
  const saved = records.filter((r) => r.assetId === d.assetId);
  const history = [
    ...saved.map((r) => ({ date: r.date, type: r.type, tech: r.technician, result: `${r.overall} · ${r.finalStatus}` })),
    ...d.history,
  ];
  const fields: [string, string][] = [
    ["Manufacturer", d.manufacturer], ["Model", d.model], ["Serial Number", d.serial], ["Asset ID", d.assetId],
    ["Department", d.department], ["Room Location", d.room], ["Last Maintenance", d.lastPM], ["Next Maintenance", d.nextPM],
  ];
  return (
    <section className="rounded-md border border-border bg-card" aria-label="Device Profile">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Device Profile</p>
          <h2 className="text-xl font-semibold text-navy">{d.name}</h2>
        </div>
        <span className={cn("rounded-full border px-3 py-1 text-xs font-medium", statusClass[d.status])}>{d.status}</span>
        <Link
          to="/maintenance"
          search={{ device: d.assetId }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Wrench className="h-4 w-4" /> Start Maintenance Session
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 md:grid-cols-4">
        {fields.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="truncate text-sm font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 border-t border-border p-4 lg:grid-cols-[1fr_2fr]">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-navy">Previous Faults</h3>
          {d.faults.length ? (
            <ul className="space-y-1.5">
              {d.faults.map((f) => (
                <li key={f} className="flex gap-2 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />{f}</li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">No faults recorded.</p>}
        </div>
        <div className="overflow-x-auto">
          <h3 className="mb-2 text-sm font-semibold text-navy">Maintenance History</h3>
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs text-muted-foreground">
              <tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Technician</th><th className="px-3 py-2">Result</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((h) => (
                <tr key={h.date + h.type + h.tech + h.result}><td className="px-3 py-2 font-mono text-xs">{h.date}</td><td className="px-3 py-2">{h.type}</td><td className="px-3 py-2">{h.tech}</td><td className="px-3 py-2">{h.result}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
