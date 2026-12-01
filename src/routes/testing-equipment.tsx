import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Zap, HeartPulse, Gauge, Activity, Waves, Droplets, Crosshair, Wrench, Play, CheckCircle2, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/testing-equipment")({
  head: () => ({
    meta: [
      { title: "Testing Equipment — SBMT OS" },
      { name: "description", content: "The trolley's eight built-in test instruments with availability, condition and calibration." },
      { property: "og:title", content: "Testing Equipment — SBMT OS" },
      { property: "og:description", content: "The trolley's built-in biomedical test instruments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

type Avail = "Available" | "In Use" | "Calibration Due";
type Reading = { label: string; base: number; unit: string; limit: string; ok: (v: number) => boolean };
type Instrument = {
  name: string; id: string; model: string; compartment: string; status: Avail; condition: string;
  lastCal: string; nextCal: string; icon: typeof Zap; caps: string; readings: Reading[]; wave?: boolean;
};

const r = (label: string, base: number, unit: string, limit: string, ok: (v: number) => boolean): Reading => ({ label, base, unit, limit, ok });

const INSTRUMENTS: Instrument[] = [
  { name: "Electrical Safety Analyzer", id: "TE-ESA-01", model: "Fluke ESA615", compartment: "Drawer 1", status: "Available", condition: "Excellent",
    lastCal: "2025-12-07", nextCal: "2026-12-07", icon: Zap, caps: "Leakage current, insulation, ground resistance",
    readings: [r("Earth leakage current", 182, "µA", "≤ 500 µA", (v) => v <= 500), r("Enclosure leakage", 42, "µA", "≤ 100 µA", (v) => v <= 100),
      r("Insulation resistance", 48, "MΩ", "≥ 2 MΩ", (v) => v >= 2), r("Protective earth resistance", 0.11, "Ω", "≤ 0.2 Ω", (v) => v <= 0.2)] },
  { name: "Patient Simulator", id: "TE-PS-02", model: "Fluke ProSim 8", compartment: "Drawer 1", status: "In Use", condition: "Good",
    lastCal: "2026-03-15", nextCal: "2027-03-15", icon: HeartPulse, caps: "ECG, SpO₂, NIBP, temperature simulation",
    readings: [r("ECG heart rate (set 80)", 80, "bpm", "±1 bpm", (v) => Math.abs(v - 80) <= 1), r("SpO₂ (set 97%)", 97, "%", "±2 %", (v) => Math.abs(v - 97) <= 2),
      r("NIBP systolic (set 120)", 120, "mmHg", "±3 mmHg", (v) => Math.abs(v - 120) <= 3), r("Temperature (set 37.0)", 37, "°C", "±0.1 °C", (v) => Math.abs(v - 37) <= 0.1)] },
  { name: "Digital Multimeter", id: "TE-DMM-03", model: "Fluke 87V", compartment: "Drawer 2", status: "Available", condition: "Good",
    lastCal: "2026-05-02", nextCal: "2027-05-02", icon: Gauge, caps: "Voltage, current, resistance",
    readings: [r("Mains voltage AC", 230.4, "V", "207–253 V", (v) => v >= 207 && v <= 253), r("PSU output DC", 12.02, "V", "11.8–12.2 V", (v) => v >= 11.8 && v <= 12.2),
      r("Load current", 1.48, "A", "≤ 2 A", (v) => v <= 2), r("Fuse resistance", 0.3, "Ω", "≤ 1 Ω", (v) => v <= 1)] },
  { name: "Oscilloscope", id: "TE-OSC-04", model: "Tektronix TBS2104B", compartment: "Side Compartment", status: "Available", condition: "Excellent",
    lastCal: "2026-02-20", nextCal: "2027-02-20", icon: Waves, caps: "Signal waveform preview & troubleshooting", wave: true,
    readings: [r("Frequency", 1.0, "kHz", "0.99–1.01 kHz", (v) => v >= 0.99 && v <= 1.01), r("Peak-to-peak", 5.0, "V", "4.9–5.1 V", (v) => v >= 4.9 && v <= 5.1),
      r("Rise time", 12, "ns", "≤ 20 ns", (v) => v <= 20)] },
  { name: "ECG Simulator", id: "TE-ECG-05", model: "Fluke MPS450", compartment: "Drawer 1", status: "Available", condition: "Good",
    lastCal: "2026-01-11", nextCal: "2027-01-11", icon: Activity, caps: "Waveform, lead and rhythm testing", wave: true,
    readings: [r("Normal sinus rhythm (set 60)", 60, "bpm", "±1 bpm", (v) => Math.abs(v - 60) <= 1), r("Lead II amplitude", 1.0, "mV", "±5 %", (v) => Math.abs(v - 1) <= 0.05),
      r("12-lead continuity", 12, "/12", "12 / 12", (v) => v >= 12)] },
  { name: "Infusion Pump Analyzer", id: "TE-IPA-06", model: "Fluke IDA-5", compartment: "Side Compartment", status: "Calibration Due", condition: "Fair",
    lastCal: "2025-11-28", nextCal: "2026-12-05", icon: Droplets, caps: "Flow rate, pressure, occlusion testing",
    readings: [r("Flow rate (set 100 mL/h)", 99.2, "mL/h", "±5 %", (v) => Math.abs(v - 100) <= 5), r("Occlusion pressure", 640, "mmHg", "≤ 900 mmHg", (v) => v <= 900),
      r("Occlusion alarm time", 38, "s", "≤ 60 s", (v) => v <= 60)] },
  { name: "Calibration Tools", id: "TE-CAL-07", model: "Reference Standards Kit", compartment: "Calibration Kit", status: "Available", condition: "Excellent",
    lastCal: "2026-06-30", nextCal: "2027-06-30", icon: Crosshair, caps: "Reference standards & certificates",
    readings: [r("Pressure reference DPM-4", 100.0, "mmHg", "±0.5 mmHg", (v) => Math.abs(v - 100) <= 0.5), r("Temperature probe", 37.0, "°C", "±0.05 °C", (v) => Math.abs(v - 37) <= 0.05),
      r("Reference resistor 100 Ω", 100.01, "Ω", "±0.02 Ω", (v) => Math.abs(v - 100) <= 0.02)] },
  { name: "General Maintenance Tools", id: "TE-GMT-08", model: "Insulated Tool Set (1000 V)", compartment: "Drawer 2", status: "In Use", condition: "Good",
    lastCal: "2026-04-18", nextCal: "2027-04-18", icon: Wrench, caps: "Insulated screwdrivers, pliers, test leads, fuses",
    readings: [r("Insulated screwdrivers", 8, "/8", "8 / 8 present", (v) => v >= 8), r("Pliers & cutters", 4, "/5", "5 / 5 present", (v) => v >= 5),
      r("Test lead insulation", 210, "MΩ", "≥ 100 MΩ", (v) => v >= 100), r("Spare fuses (T2A)", 12, "pcs", "≥ 10 pcs", (v) => v >= 10)] },
];

const statusCls: Record<Avail, string> = {
  Available: "border-success/30 bg-success/10 text-success",
  "In Use": "border-primary/30 bg-primary/10 text-primary",
  "Calibration Due": "border-warning/30 bg-warning/10 text-warning",
};

function jitter(base: number) {
  const n = base * (1 + (Math.random() - 0.5) * 0.01);
  return Number.isInteger(base) && base > 5 ? Math.round(n) : Number(n.toFixed(base < 1 ? 3 : 2));
}

function Waveform({ ecg }: { ecg: boolean }) {
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = i * 5;
    const t = i % 40;
    const y = ecg ? (t === 18 ? 10 : t === 19 ? 90 : t === 20 ? 40 : t > 26 && t < 32 ? 42 : 50) : (Math.floor(i / 20) % 2 ? 20 : 80);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 600 100" className="h-28 w-full rounded-md bg-navy" aria-label="Simulated waveform">
      <polyline points={pts} fill="none" stroke="var(--success)" strokeWidth="2" />
    </svg>
  );
}

function Page() {
  const [open, setOpen] = useState<Instrument>();
  const [values, setValues] = useState<number[]>([]);
  const [running, setRunning] = useState(false);

  const run = (inst: Instrument) => {
    setRunning(true); setValues([]);
    setTimeout(() => { setValues(inst.readings.map((x) => jitter(x.base))); setRunning(false); }, 900);
  };
  const counts = (s: Avail) => INSTRUMENTS.filter((i) => i.status === s).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Testing Equipment</h1>
          <p className="text-sm text-muted-foreground">Built-in instruments on trolley SBMT-01</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {(["Available", "In Use", "Calibration Due"] as Avail[]).map((s) => (
            <span key={s} className={cn("rounded-full border px-3 py-1 font-medium", statusCls[s])}>{s}: {counts(s)}</span>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {INSTRUMENTS.map((i) => (
          <article key={i.id} className="flex flex-col rounded-md border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-secondary"><i.icon className="h-5 w-5 text-navy" /></div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-navy">{i.name}</h2>
                <p className="truncate text-xs text-muted-foreground">{i.model}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{i.caps}</p>
            <span className={cn("mt-3 w-fit rounded-full border px-2 py-0.5 text-xs font-medium", statusCls[i.status])}>{i.status}</span>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div><dt className="text-muted-foreground">ID</dt><dd className="font-mono">{i.id}</dd></div>
              <div><dt className="text-muted-foreground">Compartment</dt><dd>{i.compartment}</dd></div>
              <div><dt className="text-muted-foreground">Condition</dt><dd>{i.condition}</dd></div>
              <div><dt className="text-muted-foreground">Last cal.</dt><dd className="font-mono">{i.lastCal}</dd></div>
              <div className="col-span-2"><dt className="text-muted-foreground">Next cal.</dt>
                <dd className={cn("font-mono", i.status === "Calibration Due" && "font-semibold text-warning")}>{i.nextCal}</dd></div>
            </dl>
            <button onClick={() => { setOpen(i); setValues([]); }}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Play className="h-4 w-4" /> Run Demo Simulation
            </button>
          </article>
        ))}
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(undefined)}>
        <DialogContent className="max-w-2xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="text-navy">{open.name} — Demo Simulation</DialogTitle>
                <DialogDescription>{open.model} · {open.id}</DialogDescription>
              </DialogHeader>
              <p className="rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
                SIMULATED READINGS — not from live hardware. For technical documentation only.
              </p>
              {open.wave && <Waveform ecg={open.name === "ECG Simulator"} />}
              <table className="w-full text-sm">
                <thead className="bg-secondary text-left text-xs text-muted-foreground">
                  <tr><th className="px-3 py-2">Parameter</th><th className="px-3 py-2">Simulated reading</th><th className="px-3 py-2">Limit</th><th className="px-3 py-2">Result</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {open.readings.map((x, idx) => {
                    const v = values[idx];
                    const pass = v !== undefined && x.ok(v);
                    return (
                      <tr key={x.label}>
                        <td className="px-3 py-2">{x.label}</td>
                        <td className="px-3 py-2 font-mono">{v === undefined ? (running ? "…" : "—") : `${v} ${x.unit}`}</td>
                        <td className="px-3 py-2 text-xs text-muted-foreground">{x.limit}</td>
                        <td className="px-3 py-2">{v !== undefined && (pass
                          ? <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-4 w-4" />Pass</span>
                          : <span className="inline-flex items-center gap-1 text-destructive"><XCircle className="h-4 w-4" />Fail</span>)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <button disabled={running} onClick={() => run(open)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
                <Play className="h-4 w-4" /> {running ? "Running…" : values.length ? "Run again" : "Start simulation"}
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
