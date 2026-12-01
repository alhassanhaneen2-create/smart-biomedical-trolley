import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FilePlus2, ShieldCheck, Clock, AlertOctagon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useStore, type CalRecord } from "@/components/sbmt/store";
import { calStatus, type CalStatus } from "@/components/sbmt/rules";

export const Route = createFileRoute("/calibration")({
  head: () => ({
    meta: [
      { title: "Calibration — SBMT OS" },
      { name: "description", content: "Calibration status, due dates, providers and certificates for trolley test instruments." },
      { property: "og:title", content: "Calibration — SBMT OS" },
      { property: "og:description", content: "Calibration management for trolley test instruments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const cls: Record<CalStatus, string> = {
  Valid: "border-success/30 bg-success/10 text-success",
  "Due Soon": "border-warning/30 bg-warning/10 text-warning",
  Overdue: "border-destructive/30 bg-destructive/10 text-destructive",
};
const label: Record<CalStatus, string> = { Valid: "Valid", "Due Soon": "Warning · Due ≤ 30 days", Overdue: "Critical · Overdue" };
const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";
const addYear = (d: string) => { const x = new Date(d + "T00:00:00"); x.setFullYear(x.getFullYear() + 1); return x.toISOString().slice(0, 10); };

function Page() {
  const { calibrations, logCalibration } = useStore();
  const [log, setLog] = useState<CalRecord | null>(null);
  const today = new Date();
  const rows = calibrations.map((c) => ({ ...c, status: calStatus(c.next, today) }))
    .sort((a, b) => a.next.localeCompare(b.next));
  const count = (s: CalStatus) => rows.filter((r) => r.status === s).length;
  const cards = [
    { s: "Valid" as CalStatus, title: "Calibrated", icon: ShieldCheck },
    { s: "Due Soon" as CalStatus, title: "Due within 30 days", icon: Clock },
    { s: "Overdue" as CalStatus, title: "Overdue", icon: AlertOctagon },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Calibration</h1>
        <p className="text-sm text-muted-foreground">Calibration status of all trolley testing instruments</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.s} className="rounded-md border border-border bg-card p-4">
            <c.icon className={cn("h-5 w-5", c.s === "Valid" ? "text-success" : c.s === "Due Soon" ? "text-warning" : "text-destructive")} />
            <p className="mt-2 text-3xl font-semibold tabular-nums text-navy">{count(c.s)}</p>
            <p className="text-sm">{c.title}</p>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs text-muted-foreground"><tr>{["Instrument", "ID", "Status", "Last Calibration", "Next Due", "Provider", "Certificate Ref.", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">
            {rows.map((c) => (
              <tr key={c.id} className={cn(c.status === "Overdue" && "bg-destructive/5", c.status === "Due Soon" && "bg-warning/5")}>
                <td className="px-3 py-2 font-medium">{c.name}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.id}</td>
                <td className="px-3 py-2"><span className={cn("whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", cls[c.status])}>{label[c.status]}</span></td>
                <td className="px-3 py-2 font-mono text-xs">{c.last}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.next}</td>
                <td className="px-3 py-2">{c.provider}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.cert}</td>
                <td className="px-3 py-2">
                  <button onClick={() => { const d = today.toISOString().slice(0, 10); setLog({ ...c, last: d, next: addYear(d), cert: "" }); }}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-border px-2 py-1 text-xs text-navy hover:bg-secondary">
                    <FilePlus2 className="h-3.5 w-3.5" /> Log certificate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!log} onOpenChange={(o) => !o && setLog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="text-navy">Log Calibration Certificate</DialogTitle></DialogHeader>
          {log && (
            <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); logCalibration(log); setLog(null); }}>
              <p className="col-span-2 text-sm font-medium">{log.name} · <span className="font-mono">{log.id}</span></p>
              <label className="text-sm">Calibration date<input type="date" required className={field} value={log.last} onChange={(e) => setLog({ ...log, last: e.target.value, next: addYear(e.target.value) })} /></label>
              <label className="text-sm">Next due<input type="date" required className={field} value={log.next} onChange={(e) => setLog({ ...log, next: e.target.value })} /></label>
              <label className="col-span-2 text-sm">Calibration provider<input required className={field} value={log.provider} onChange={(e) => setLog({ ...log, provider: e.target.value })} /></label>
              <label className="col-span-2 text-sm">Certificate reference ID<input required className={cn(field, "font-mono")} value={log.cert} onChange={(e) => setLog({ ...log, cert: e.target.value })} placeholder="e.g. FCS-2026-12001" /></label>
              <div className="col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setLog(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Save Certificate</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
