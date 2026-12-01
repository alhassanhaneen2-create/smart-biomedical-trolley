import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { QrCode, Barcode, Keyboard, Search, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEVICES, findDevice, type Device } from "@/components/sbmt/devices";
import { DeviceProfile } from "@/components/sbmt/device-profile";

export const Route = createFileRoute("/device-recognition")({
  head: () => ({
    meta: [
      { title: "Device Recognition — SBMT OS" },
      { name: "description", content: "Identify a medical device by QR code, barcode, asset ID or name and open its profile." },
      { property: "og:title", content: "Device Recognition — SBMT OS" },
      { property: "og:description", content: "Identify a medical device by QR code, barcode, asset ID or name." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const MODES = [
  { id: "qr", label: "QR Scanner", icon: QrCode },
  { id: "barcode", label: "Barcode Scanner", icon: Barcode },
  { id: "manual", label: "Manual Asset ID", icon: Keyboard },
  { id: "search", label: "Search by Name", icon: Search },
] as const;
type Mode = (typeof MODES)[number]["id"];
const SAMPLES = ["BIO-ICU-104", "BIO-ER-032", "BIO-CCU-019", "BIO-ICU-044"];

function Viewport({ kind, scanning }: { kind: "qr" | "barcode"; scanning: boolean }) {
  return (
    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md border border-border bg-navy">
      <div className={cn("border-2 border-primary", kind === "qr" ? "h-40 w-40 rounded-md" : "h-24 w-72")} />
      {scanning && <div className="absolute inset-x-1/4 top-1/2 h-0.5 animate-pulse bg-success" />}
      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 text-xs text-navy-foreground">
        <Camera className="h-3.5 w-3.5" /> Trolley Camera · {scanning ? "Scanning…" : "Ready"}
      </span>
      <span className="absolute bottom-3 text-xs text-navy-foreground/70">Simulated viewport · no camera access</span>
    </div>
  );
}

function Page() {
  const [mode, setMode] = useState<Mode>("qr");
  const [device, setDevice] = useState<Device>();
  const [scanning, setScanning] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const scan = (id: string) => {
    setScanning(true); setError("");
    setTimeout(() => { setScanning(false); setDevice(findDevice(id)); }, 700);
  };
  const lookup = () => {
    const d = findDevice(input);
    if (d) { setDevice(d); setError(""); } else setError(`No device found for "${input}".`);
  };
  const matches = query.trim()
    ? DEVICES.filter((d) => `${d.name} ${d.manufacturer} ${d.model}`.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Device Recognition</h1>
        <p className="text-sm text-muted-foreground">Identify a device to load its profile and service history.</p>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4" role="tablist">
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => { setMode(m.id); setError(""); }}
            className={cn("flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium",
              mode === m.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-navy hover:bg-secondary")}>
            <m.icon className="h-4 w-4" /> {m.label}
          </button>
        ))}
      </div>

      <section className="grid gap-4 rounded-md border border-border bg-secondary p-4 lg:grid-cols-[3fr_2fr]">
        {(mode === "qr" || mode === "barcode") && (
          <>
            <Viewport kind={mode} scanning={scanning} />
            <div>
              <p className="mb-3 text-sm font-semibold text-navy">{mode === "qr" ? "Simulate QR Scan" : "Simulate Barcode Scan"}</p>
              <div className="grid gap-2">
                {SAMPLES.map((id) => {
                  const d = findDevice(id)!;
                  return (
                    <button key={id} disabled={scanning} onClick={() => scan(id)}
                      className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2.5 text-left text-sm hover:border-primary disabled:opacity-60">
                      <span className="font-medium">{d.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">{mode === "qr" ? d.assetId : d.barcode}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
        {mode === "manual" && (
          <form className="lg:col-span-2" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
            <label htmlFor="asset" className="text-sm font-semibold text-navy">Asset ID or barcode</label>
            <div className="mt-2 flex gap-2">
              <input id="asset" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. BIO-ICU-104"
                className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 font-mono text-sm" />
              <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Identify</button>
            </div>
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
            <p className="mt-2 text-xs text-muted-foreground">Try: {DEVICES.slice(0, 5).map((d) => d.assetId).join(", ")}</p>
          </form>
        )}
        {mode === "search" && (
          <div className="lg:col-span-2">
            <label htmlFor="dname" className="text-sm font-semibold text-navy">Device name</label>
            <input id="dname" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Ventilator, Philips…"
              className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <ul className="mt-2 divide-y divide-border rounded-md border border-border bg-card empty:hidden">
              {matches.map((d) => (
                <li key={d.assetId}>
                  <button onClick={() => setDevice(d)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-secondary">
                    <span>{d.name} · {d.manufacturer} {d.model}</span>
                    <span className="font-mono text-xs text-muted-foreground">{d.assetId}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {device ? <DeviceProfile device={device} /> : (
        <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No device identified yet.</p>
      )}
    </div>
  );
}
