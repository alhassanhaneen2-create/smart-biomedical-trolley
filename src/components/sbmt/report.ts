import { DEVICES } from "./devices";
import { PARAMS, checkParam, limitText } from "./rules";
import { TROLLEY_INSTRUMENTS, type MaintRecord } from "./store";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

export function reportHtml(r: MaintRecord) {
  const d = DEVICES.find((x) => x.assetId === r.assetId);
  const rows = PARAMS[r.type].map((p) => {
    const v = r.values[p.key];
    return `<tr><td>${esc(p.label)}</td><td>${v ?? "—"} ${p.unit}</td><td>${esc(limitText(p))}</td><td class="${checkParam(p, v)}">${checkParam(p, v)}</td></tr>`;
  }).join("");
  const inst = r.instruments.map((id) => TROLLEY_INSTRUMENTS.find((i) => i.id === id)?.name ?? id).join(", ") || "—";
  return `<!doctype html><html><head><meta charset="utf-8"><title>Service Report ${r.id}</title><style>
body{font-family:Arial,sans-serif;color:#142B4A;margin:32px;font-size:13px}h1{font-size:20px;margin:0}
.demo{border:1px solid #D99A32;background:#fdf6ea;padding:6px 10px;font-size:11px;margin:12px 0}
table{width:100%;border-collapse:collapse;margin:8px 0 16px}td,th{border:1px solid #EAF0F6;padding:6px 8px;text-align:left}
th{background:#EAF0F6}.Pass{color:#21A58B;font-weight:bold}.Fail{color:#D94B4B;font-weight:bold}h2{font-size:14px;margin:16px 0 4px}
</style></head><body>
<h1>Maintenance Service Report</h1><div>Report ${esc(r.id)} · ${esc(r.date)} · Trolley SBMT-01</div>
<div class="demo">DEMO MODE: Simulated analyzer readings for technical documentation only. Not connected to live medical hardware or patient records.</div>
<h2>Device</h2><table>
<tr><th>Device</th><td>${esc(d?.name ?? r.assetId)}</td><th>Asset ID</th><td>${esc(r.assetId)}</td></tr>
<tr><th>Manufacturer / Model</th><td>${esc(d ? d.manufacturer + " " + d.model : "—")}</td><th>Serial</th><td>${esc(d?.serial ?? "—")}</td></tr>
<tr><th>Location</th><td>${esc(d ? d.department + " · " + d.room : "—")}</td><th>Maintenance type</th><td>${esc(r.type)}</td></tr>
<tr><th>Technician</th><td>${esc(r.technician)}</td><th>Instruments</th><td>${esc(inst)}</td></tr></table>
<h2>Test results — overall <span class="${r.overall}">${r.overall}</span></h2>
<table><tr><th>Parameter</th><th>Reading</th><th>Limit</th><th>Result</th></tr>${rows}</table>
<h2>Fault observations</h2><p>${esc(r.faults || "None recorded.")}</p>
<h2>Actions performed</h2><p>${esc(r.actions || "—")}</p>
<h2>Final device status</h2><p><strong>${esc(r.finalStatus)}</strong></p>
<br><br><table><tr><th>Technician signature</th><td style="height:40px"></td><th>Supervisor signature</th><td></td></tr></table>
</body></html>`;
}

export function printReport(r: MaintRecord) {
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(reportHtml(r));
  w.document.close();
  w.focus();
  w.print();
}

export function downloadReport(r: MaintRecord) {
  const blob = new Blob([reportHtml(r)], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `service-report-${r.id}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
}
