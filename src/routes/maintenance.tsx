import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Wand2, Printer, Download, Pencil, Trash2, Eye, Plus, CheckCircle2, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { DEVICES } from "@/components/sbmt/devices";
import { MAINT_TYPES, PARAMS, checkParam, limitText, type MaintType } from "@/components/sbmt/rules";
import { useStore, TROLLEY_INSTRUMENTS, type MaintRecord } from "@/components/sbmt/store";
import { reportHtml, printReport, downloadReport } from "@/components/sbmt/report";
import { useRole, PERMISSIONS } from "@/components/sbmt/role-context";

export const Route = createFileRoute("/maintenance")({
  validateSearch: (s: Record<string, unknown>): { device?: string } =>
    typeof s["device"] === "string" ? { device: s["device"] } : {},
  head: () => ({
    meta: [
      { title: "Maintenance Management — SBMT OS" },
      { name: "description", content: "Step-by-step maintenance sessions with test validation and service reports." },
      { property: "og:title", content: "Maintenance Management — SBMT OS" },
      { property: "og:description", content: "Step-by-step maintenance sessions with service reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TECHS = ["Eng. M. Al-Harbi", "Eng. S. Rahman", "Eng. L. Haddad", "Eng. N. Qureshi"];
const STEPS = ["Device", "Type & Technician", "Instruments", "Test Parameters", "Findings & Status"];
const FINAL = ["Operational", "Needs Parts", "Out of Service"] as const;

type Form = Omit<MaintRecord, "id" | "date" | "overall"> & { id?: string; date?: string };
const blank = (assetId = ""): Form => ({
  assetId, type: "Preventive Maintenance", technician: TECHS[0]!, instruments: [], values: {}, faults: "", actions: "", finalStatus: "Operational",
});
const overallOf = (type: MaintType, values: Record<string, number>) =>
  PARAMS[type].some((p) => checkParam(p, values[p.key]) === "Fail") ? "Fail" : "Pass";

const input = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

function Page() {
  const { device } = Route.useSearch();
  const { records, saveRecord, deleteRecord } = useStore();
  const { role } = useRole();
  const canDelete = PERMISSIONS[role].canApprove;
  const [form, setForm] = useState<Form | null>(device ? blank(device) : null);
  const [step, setStep] = useState(0);
  const [view, setView] = useState<MaintRecord>();
  const [saved, setSaved] = useState<string>();

  useEffect(() => { if (device) { setForm(blank(device)); setStep(0); } }, [device]);

  const set = (patch: Partial<Form>) => setForm((f) => (f ? { ...f, ...patch } : f));
  const dev = form ? DEVICES.find((d) => d.assetId === form.assetId) : undefined;
  const params = form ? PARAMS[form.type] : [];
  const canNext = form && (step !== 0 || !!dev) && (step !== 2 || form.instruments.length > 0) &&
    (step !== 3 || params.every((p) => form.values[p.key] !== undefined));

  const save = () => {
    if (!form) return;
    const rec: MaintRecord = {
      ...form, id: form.id ?? `MR-${Date.now().toString().slice(-6)}`,
      date: form.date ?? new Date().toISOString().slice(0, 10), overall: overallOf(form.type, form.values),
    };
    saveRecord(rec); setForm(null); setStep(0); setSaved(rec.id); setView(rec);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Maintenance Management</h1>
          <p className="text-sm text-muted-foreground">Guided maintenance sessions and service reports</p>
        </div>
        {!form && (
          <button onClick={() => { setForm(blank()); setStep(0); }} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <Plus className="h-4 w-4" /> New Maintenance Session
          </button>
        )}
      </div>

      {saved && !form && (
        <p className="rounded-md border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">Session {saved} saved and added to the device history.</p>
      )}

      {form && (
        <section className="rounded-md border border-border bg-card" aria-label="Maintenance session">
          <ol className="flex flex-wrap gap-2 border-b border-border p-4">
            {STEPS.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium",
                i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground")}>
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current">{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>{s}
              </li>
            ))}
          </ol>
          <div className="space-y-4 p-4">
            {step === 0 && (
              <>
                <label className="block text-sm font-semibold text-navy" htmlFor="dev">Step 1 · Medical device</label>
                <select id="dev" className={input} value={form.assetId} onChange={(e) => set({ assetId: e.target.value })}>
                  <option value="">Select a device…</option>
                  {DEVICES.map((d) => <option key={d.assetId} value={d.assetId}>{d.assetId} — {d.name} ({d.manufacturer} {d.model})</option>)}
                </select>
                {dev && (
                  <div className="grid grid-cols-2 gap-3 rounded-md bg-secondary p-3 text-sm md:grid-cols-4">
                    <div><p className="text-xs text-muted-foreground">Serial</p>{dev.serial}</div>
                    <div><p className="text-xs text-muted-foreground">Department</p>{dev.department}</div>
                    <div><p className="text-xs text-muted-foreground">Location</p>{dev.room}</div>
                    <div><p className="text-xs text-muted-foreground">Status</p>{dev.status}</div>
                  </div>
                )}
              </>
            )}
            {step === 1 && (
              <div className="grid gap-4 md:grid-cols-2">
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-navy">Step 2 · Maintenance type</legend>
                  <div className="grid gap-2">
                    {MAINT_TYPES.map((t) => (
                      <label key={t} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm", form.type === t ? "border-primary bg-primary/5" : "border-border")}>
                        <input type="radio" name="type" checked={form.type === t} onChange={() => set({ type: t, values: {} })} /> {t}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="tech" className="mb-2 block text-sm font-semibold text-navy">Technician name</label>
                  <input id="tech" list="techs" className={input} value={form.technician} onChange={(e) => set({ technician: e.target.value })} />
                  <datalist id="techs">{TECHS.map((t) => <option key={t} value={t} />)}</datalist>
                </div>
              </div>
            )}
            {step === 2 && (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-navy">Step 3 · Testing instruments from the trolley</legend>
                <div className="grid gap-2 md:grid-cols-2">
                  {TROLLEY_INSTRUMENTS.map((i) => {
                    const on = form.instruments.includes(i.id);
                    return (
                      <label key={i.id} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm", on ? "border-primary bg-primary/5" : "border-border")}>
                        <input type="checkbox" checked={on} onChange={() => set({ instruments: on ? form.instruments.filter((x) => x !== i.id) : [...form.instruments, i.id] })} />
                        <span className="flex-1">{i.name}</span><span className="font-mono text-xs text-muted-foreground">{i.id}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}
            {step === 3 && (
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-navy">Step 4 · {form.type} parameters</p>
                  <button onClick={() => set({ values: Object.fromEntries(params.map((p) => [p.key, p.sample])) })}
                    className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-navy hover:bg-secondary">
                    <Wand2 className="h-4 w-4" /> Auto-fill simulated readings
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-secondary text-left text-xs text-muted-foreground"><tr><th className="px-3 py-2">Parameter</th><th className="px-3 py-2">Reading</th><th className="px-3 py-2">Limit</th><th className="px-3 py-2">Result</th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {params.map((p) => {
                        const v = form.values[p.key];
                        const res = checkParam(p, v);
                        return (
                          <tr key={p.key}>
                            <td className="px-3 py-2"><label htmlFor={`p-${p.key}`}>{p.label}</label></td>
                            <td className="px-3 py-2"><div className="flex items-center gap-2">
                              <input id={`p-${p.key}`} type="number" step="any" className={cn(input, "w-28 font-mono")} value={v ?? ""}
                                onChange={(e) => { const n = e.target.value === "" ? undefined : Number(e.target.value); const values = { ...form.values }; if (n === undefined) delete values[p.key]; else values[p.key] = n; set({ values }); }} />
                              <span className="text-xs text-muted-foreground">{p.unit}</span></div></td>
                            <td className="px-3 py-2 text-xs text-muted-foreground">{limitText(p)}</td>
                            <td className="px-3 py-2">{res === "Pass" ? <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-4 w-4" />Pass</span>
                              : res === "Fail" ? <span className="inline-flex items-center gap-1 text-destructive"><XCircle className="h-4 w-4" />Fail</span> : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Simulated values for documentation only.</p>
              </div>
            )}
            {step === 4 && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-navy" htmlFor="faults">Step 5 · Fault observations</label>
                  <textarea id="faults" rows={3} className={input} value={form.faults} onChange={(e) => set({ faults: e.target.value })} />
                  <label className="block text-sm font-semibold text-navy" htmlFor="actions">Actions performed</label>
                  <textarea id="actions" rows={3} className={input} value={form.actions} onChange={(e) => set({ actions: e.target.value })} />
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-navy">Final device status</legend>
                  <div className="grid gap-2">
                    {FINAL.map((f) => (
                      <label key={f} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm", form.finalStatus === f ? "border-primary bg-primary/5" : "border-border")}>
                        <input type="radio" name="final" checked={form.finalStatus === f} onChange={() => set({ finalStatus: f })} /> {f}
                      </label>
                    ))}
                  </div>
                  <p className="mt-3 text-sm">Overall test result: <strong className={overallOf(form.type, form.values) === "Pass" ? "text-success" : "text-destructive"}>{overallOf(form.type, form.values)}</strong></p>
                </fieldset>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border p-4">
            <button onClick={() => (step === 0 ? setForm(null) : setStep(step - 1))} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm text-navy">
              <ChevronLeft className="h-4 w-4" /> {step === 0 ? "Cancel" : "Back"}
            </button>
            {step < 4 ? (
              <button disabled={!canNext} onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={save} className="inline-flex items-center gap-1 rounded-md bg-success px-4 py-2 text-sm font-medium text-primary-foreground">
                <Check className="h-4 w-4" /> {form.id ? "Update Record" : "Save Session"}
              </button>
            )}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-semibold text-navy">Saved Maintenance Records</h2>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs text-muted-foreground"><tr>{["Report", "Date", "Device", "Type", "Technician", "Result", "Final Status", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-border">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2 font-mono text-xs">{r.id}</td>
                  <td className="px-3 py-2 font-mono text-xs">{r.date}</td>
                  <td className="px-3 py-2">{DEVICES.find((d) => d.assetId === r.assetId)?.name} <span className="font-mono text-xs text-muted-foreground">{r.assetId}</span></td>
                  <td className="px-3 py-2">{r.type}</td>
                  <td className="px-3 py-2">{r.technician}</td>
                  <td className={cn("px-3 py-2 font-medium", r.overall === "Pass" ? "text-success" : "text-destructive")}>{r.overall}</td>
                  <td className="px-3 py-2">{r.finalStatus}</td>
                  <td className="px-3 py-2"><div className="flex gap-1">
                    <button aria-label={`View ${r.id}`} onClick={() => setView(r)} className="rounded p-1.5 hover:bg-secondary"><Eye className="h-4 w-4 text-primary" /></button>
                    <button aria-label={`Edit ${r.id}`} onClick={() => { setForm(r); setStep(0); setSaved(undefined); }} className="rounded p-1.5 hover:bg-secondary"><Pencil className="h-4 w-4 text-navy" /></button>
                    {canDelete && <button aria-label={`Delete ${r.id}`} onClick={() => confirm(`Delete ${r.id}?`) && deleteRecord(r.id)} className="rounded p-1.5 hover:bg-secondary"><Trash2 className="h-4 w-4 text-destructive" /></button>}
                  </div></td>
                </tr>
              ))}
              {!records.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted-foreground">No sessions saved yet. Start one above or from Device Recognition.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(undefined)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle className="text-navy">Maintenance Service Report</DialogTitle></DialogHeader>
          {view && (
            <>
              <iframe title="Service report" srcDoc={reportHtml(view)} className="h-[60vh] w-full rounded-md border border-border" />
              <div className="flex flex-wrap justify-end gap-2">
                <button onClick={() => { setForm(view); setStep(0); setView(undefined); }} className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-navy"><Pencil className="h-4 w-4" />Edit</button>
                <button onClick={() => downloadReport(view)} className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-navy"><Download className="h-4 w-4" />Export</button>
                <button onClick={() => printReport(view)} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"><Printer className="h-4 w-4" />Print</button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
