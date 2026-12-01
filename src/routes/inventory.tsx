import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2, AlertTriangle, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useStore, INV_CATEGORIES, type InvItem } from "@/components/sbmt/store";
import { stockStatus, type StockStatus } from "@/components/sbmt/rules";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Trolley Inventory — SBMT OS" },
      { name: "description", content: "Tools, cables, spare parts and calibration equipment in each trolley compartment." },
      { property: "og:title", content: "Trolley Inventory — SBMT OS" },
      { property: "og:description", content: "Smart trolley inventory with stock alerts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const cls: Record<StockStatus, string> = {
  Available: "border-success/30 bg-success/10 text-success",
  "Attention Required": "border-warning/30 bg-warning/10 text-warning",
  "Critical/Missing": "border-destructive/30 bg-destructive/10 text-destructive",
};
const COMPARTMENTS = ["Drawer A1", "Drawer A2", "Drawer A3", "Side Bay B", "Side Bay C", "Calibration Kit"];
const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

function Page() {
  const { inventory, saveItem, deleteItem } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [edit, setEdit] = useState<InvItem | null>(null);
  const [del, setDel] = useState<InvItem | null>(null);

  const withStatus = inventory.map((i) => ({ ...i, status: stockStatus(i.qty, i.min, i.missing) }));
  const alerts = withStatus.filter((i) => i.status !== "Available");
  const rows = withStatus.filter((i) => (cat === "All" || i.category === cat) && `${i.name} ${i.id} ${i.compartment}`.toLowerCase().includes(q.toLowerCase()));
  const newItem = (): InvItem => ({ id: `INV-${String(Date.now()).slice(-4)}`, name: "", category: "Hand Tools", qty: 1, min: 1, compartment: "Drawer A1", missing: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Trolley Inventory</h1>
          <p className="text-sm text-muted-foreground">{inventory.length} items on trolley SBMT-01</p>
        </div>
        <button onClick={() => setEdit(newItem())} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {alerts.length > 0 && (
        <section role="alert" className="rounded-md border border-warning/30 bg-warning/10 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy"><AlertTriangle className="h-4 w-4 text-warning" /> {alerts.length} stock alerts</p>
          <ul className="grid gap-1 text-sm md:grid-cols-2">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center gap-2">
                <span className={cn("h-2 w-2 shrink-0 rounded-full", a.status === "Critical/Missing" ? "bg-destructive" : "bg-warning")} />
                {a.name} — {a.missing ? "marked missing" : `${a.qty} left (min ${a.min})`} · {a.compartment}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input aria-label="Search inventory" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, compartment…" className={cn(field, "pl-9")} />
        </label>
        {["All", ...INV_CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("rounded-md border px-3 py-2 text-sm", cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-navy hover:bg-secondary")}>{c}</button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs text-muted-foreground"><tr>{["Item ID", "Item Name", "Category", "Qty", "Min", "Compartment", "Status", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">
            {rows.map((i) => (
              <tr key={i.id}>
                <td className="px-3 py-2 font-mono text-xs">{i.id}</td>
                <td className="px-3 py-2 font-medium">{i.name}</td>
                <td className="px-3 py-2">{i.category}</td>
                <td className="px-3 py-2 tabular-nums">{i.qty}</td>
                <td className="px-3 py-2 tabular-nums">{i.min}</td>
                <td className="px-3 py-2">{i.compartment}</td>
                <td className="px-3 py-2"><span className={cn("whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", cls[i.status])}>{i.status}</span></td>
                <td className="px-3 py-2"><div className="flex gap-1">
                  <button aria-label={`Edit ${i.name}`} onClick={() => setEdit(i)} className="rounded p-1.5 hover:bg-secondary"><Pencil className="h-4 w-4 text-navy" /></button>
                  <button aria-label={`Delete ${i.name}`} onClick={() => setDel(i)} className="rounded p-1.5 hover:bg-secondary"><Trash2 className="h-4 w-4 text-destructive" /></button>
                </div></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted-foreground">No items match.</td></tr>}
          </tbody>
        </table>
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="text-navy">{inventory.some((i) => i.id === edit?.id) ? "Edit Item" : "Add Item"}</DialogTitle></DialogHeader>
          {edit && (
            <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); if (edit.name.trim()) { saveItem(edit); setEdit(null); } }}>
              <label className="col-span-2 text-sm">Item Name<input required className={field} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
              <label className="text-sm">Item ID<input required className={cn(field, "font-mono")} value={edit.id} onChange={(e) => setEdit({ ...edit, id: e.target.value })} /></label>
              <label className="text-sm">Category<select className={field} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as InvItem["category"] })}>{INV_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm">Quantity<input type="number" min={0} className={field} value={edit.qty} onChange={(e) => setEdit({ ...edit, qty: Math.max(0, Number(e.target.value)) })} /></label>
              <label className="text-sm">Minimum Stock<input type="number" min={0} className={field} value={edit.min} onChange={(e) => setEdit({ ...edit, min: Math.max(0, Number(e.target.value)) })} /></label>
              <label className="col-span-2 text-sm">Trolley Compartment<select className={field} value={edit.compartment} onChange={(e) => setEdit({ ...edit, compartment: e.target.value })}>{COMPARTMENTS.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.missing} onChange={(e) => setEdit({ ...edit, missing: e.target.checked })} /> Mark as missing</label>
              <div className="col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setEdit(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Save Item</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="text-navy">Delete item?</DialogTitle></DialogHeader>
          <p className="text-sm">Remove <strong>{del?.name}</strong> ({del?.id}) from the trolley inventory.</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setDel(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
            <button onClick={() => { if (del) deleteItem(del.id); setDel(null); }} className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground">Delete</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
