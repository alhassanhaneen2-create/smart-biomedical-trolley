import { createFileRoute } from "@tanstack/react-router";
import {
  HeartPulse, Wrench, CheckCircle2, Clock, Gauge, PackageMinus, Zap, Hammer, Cable, Crosshair,
  ScanLine, LogOut, LogIn, ClipboardCheck, AlertTriangle, ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole, PERMISSIONS } from "@/components/sbmt/role-context";
import { useStore } from "@/components/sbmt/store";
import { stockStatus } from "@/components/sbmt/rules";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — SBMT OS" },
      { name: "description", content: "Smart Biomedical Maintenance Trolley dashboard: devices, tasks, analyzers and trolley status." },
      { property: "og:title", content: "Dashboard — SBMT OS" },
      { property: "og:description", content: "Smart Biomedical Maintenance Trolley dashboard for hospital biomedical engineers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

type Level = "success" | "warning" | "critical";
const badge: Record<Level, string> = {
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  critical: "border-destructive/30 bg-destructive/10 text-destructive",
};
const bar: Record<Level, string> = { success: "bg-success", warning: "bg-warning", critical: "bg-destructive" };

const BASE_KPIS = [
  { label: "Total Registered Devices", value: "142", icon: HeartPulse, note: "Across 9 departments" },
  { label: "Under Maintenance", value: "6", icon: Wrench, note: "2 corrective · 4 preventive", level: "warning" as Level },
  { label: "Completed Tasks", value: "89", icon: CheckCircle2, note: "This quarter", level: "success" as Level },
  { label: "Pending Tasks", value: "11", icon: Clock, note: "3 due within 48 h", level: "warning" as Level },
  { label: "Available Analyzers", value: "7/8", icon: Gauge, note: "DA-02 out for calibration" },
  { label: "Low Spare Parts", value: "3", icon: PackageMinus, note: "Reorder required", level: "critical" as Level },
];

const COMPARTMENTS = [
  {
    name: "Drawer 1", sub: "Electrical Safety & Simulators", icon: Zap, level: "success" as Level, state: "Locked · Complete",
    fill: 100, items: ["Fluke ESA615 Safety Analyzer", "ProSim 8 Patient Simulator", "Impulse 7000DP Defib Analyzer"],
  },
  {
    name: "Drawer 2", sub: "Hand Tools", icon: Hammer, level: "warning" as Level, state: "2 tools checked out",
    fill: 88, items: ["Torque screwdriver set (out)", "ESD-safe pliers (out)", "Insulated hex keys · 14/14"],
  },
  {
    name: "Side Compartment", sub: "Cables & Probes", icon: Cable, level: "critical" as Level, state: "Low stock",
    fill: 54, items: ["ECG lead sets · 6", "SpO₂ adapters · 2 (min 5)", "NIBP hoses · 4"],
  },
  {
    name: "Calibration Kit", sub: "Reference Instruments", icon: Crosshair, level: "success" as Level, state: "Sealed · Certified",
    fill: 100, items: ["Pressure meter DPM-4", "Thermometer ref. probe", "Flow analyzer VT900A"],
  },
];

const CALIBRATIONS = [
  { asset: "Impulse 7000DP · DA-02", due: "Overdue 3 days", level: "critical" as Level },
  { asset: "Fluke ESA615 · ES-01", due: "Due in 6 days", level: "warning" as Level },
  { asset: "VT900A Flow Analyzer · FA-01", due: "Due in 12 days", level: "warning" as Level },
];
const STOCK = [
  { part: "SpO₂ probe adapters", qty: "2 / min 5", level: "critical" as Level },
  { part: "Infusion pump door latch", qty: "1 / min 3", level: "critical" as Level },
  { part: "ECG electrode cables (3-lead)", qty: "4 / min 4", level: "warning" as Level },
];

const ACTIVITY = [
  { time: "14:21", icon: ScanLine, text: "Scanned Infusion Pump IP-117 (Asset #BM-00117) — ICU Ward B", who: "Eng. M. Al-Harbi" },
  { time: "14:05", icon: ClipboardCheck, text: "Electrical safety test passed — Patient Monitor PM-032", who: "Eng. S. Rahman", level: "success" as Level },
  { time: "13:58", icon: AlertTriangle, text: "Drawer 2 open longer than 10 minutes", who: "Trolley sensor", level: "critical" as Level },
  { time: "13:40", icon: LogOut, text: "Checked out torque screwdriver set from Drawer 2", who: "Eng. S. Rahman" },
  { time: "12:52", icon: Wrench, text: "Started preventive maintenance — Ventilator VT-044", who: "Eng. M. Al-Harbi" },
  { time: "11:22", icon: CheckCircle2, text: "Maintenance closed — Ventilator VT-044, 1 h 30 min", who: "Eng. M. Al-Harbi", level: "success" as Level },
  { time: "10:47", icon: LogIn, text: "Returned ProSim 8 Patient Simulator to Drawer 1", who: "Eng. L. Haddad" },
];

function Badge({ level, children }: { level: Level; children: React.ReactNode }) {
  return <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", badge[level])}>{children}</span>;
}

function Dashboard() {
  const { role } = useRole();
  const perms = PERMISSIONS[role];
  const { records, inventory } = useStore();
  const notOk = records.filter((r) => r.finalStatus !== "Operational").length;
  const low = inventory.filter((i) => stockStatus(i.qty, i.min, i.missing) !== "Available").length;
  const KPIS = BASE_KPIS.map((k) =>
    k.label === "Completed Tasks" ? { ...k, value: String(89 + records.length) }
    : k.label === "Under Maintenance" ? { ...k, value: String(6 + notOk) }
    : k.label === "Low Spare Parts" ? { ...k, value: String(low) }
    : k);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Trolley SBMT-01 · Biomedical Engineering Department · Tue 1 Dec 2026</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <ScanLine className="h-4 w-4" /> Scan Device
          </button>
          {perms.canApprove && (
            <button className="rounded-md border border-border px-4 py-2 text-sm font-medium text-navy hover:bg-secondary">
              Assign Work Orders
            </button>
          )}
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {KPIS.map((k) => (
          <div key={k.label} className="rounded-md border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <k.icon className="h-5 w-5 text-primary" />
              {k.level && <span className={cn("h-2 w-2 rounded-full", bar[k.level])} />}
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums text-navy">{k.value}</p>
            <p className="mt-1 text-xs font-medium text-foreground">{k.label}</p>
            <p className="text-xs text-muted-foreground">{k.note}</p>
          </div>
        ))}
      </section>

      <section className="rounded-md border border-border bg-secondary p-4 lg:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-navy">Trolley Compartment Status</h2>
          <span className="text-xs text-muted-foreground">Sensors synced 14:22</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {COMPARTMENTS.map((c) => (
            <div key={c.name} className="rounded-md border border-border bg-card p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary">
                  <c.icon className="h-5 w-5 text-navy" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.sub}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge level={c.level}>{c.state}</Badge>
                <span className="text-xs tabular-nums text-muted-foreground">{c.fill}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className={cn("h-full", bar[c.level])} style={{ width: `${c.fill}%` }} />
              </div>
              <ul className="mt-3 space-y-1 text-xs text-foreground">
                {c.items.map((i) => (
                  <li key={i} className="truncate">· {i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-md border border-border bg-card p-4">
          <h2 className="mb-3 font-semibold text-navy">Upcoming Calibrations</h2>
          <ul className="divide-y divide-border">
            {CALIBRATIONS.map((c) => (
              <li key={c.asset} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.asset}</p>
                  <p className="text-xs text-muted-foreground">{c.due}</p>
                </div>
                <Badge level={c.level}>{c.level === "critical" ? "Critical" : "Warning"}</Badge>
              </li>
            ))}
          </ul>
          <button className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
            Schedule calibration <ArrowRight className="h-4 w-4" />
          </button>
        </section>
        <section className="rounded-md border border-border bg-card p-4">
          <h2 className="mb-3 font-semibold text-navy">Low Stock Alerts</h2>
          <ul className="divide-y divide-border">
            {STOCK.map((s) => (
              <li key={s.part} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.part}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">{s.qty}</p>
                </div>
                <Badge level={s.level}>{s.level === "critical" ? "Critical" : "Warning"}</Badge>
              </li>
            ))}
          </ul>
          <button
            disabled={!perms.canApprove}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary disabled:text-muted-foreground"
          >
            {perms.canApprove ? "Approve reorder" : "Request reorder (needs supervisor)"} <ArrowRight className="h-4 w-4" />
          </button>
        </section>
        <section className="rounded-md border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-navy">Live Trolley Activity</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-success">
              <span className="h-2 w-2 rounded-full bg-success" /> Live
            </span>
          </div>
          <ol className="space-y-3">
            {ACTIVITY.map((a, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-10 shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">{a.time}</span>
                <a.icon className={cn("mt-0.5 h-4 w-4 shrink-0", a.level === "critical" ? "text-destructive" : a.level === "success" ? "text-success" : "text-primary")} />
                <div className="min-w-0">
                  <p className="text-sm">{a.text}</p>
                  <p className="text-xs text-muted-foreground">{a.who}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
