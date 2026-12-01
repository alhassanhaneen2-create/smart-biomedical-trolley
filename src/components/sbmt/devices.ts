export type DeviceStatus = "Operational" | "Under Maintenance" | "Out of Service";
export type Device = {
  assetId: string; barcode: string; name: string; category: string; manufacturer: string; model: string;
  serial: string; department: string; room: string; status: DeviceStatus; lastPM: string; nextPM: string;
  faults: string[]; history: { date: string; type: string; tech: string; result: string }[];
};

export const DEVICES: Device[] = [
  {
    assetId: "BIO-ICU-104", barcode: "8901234104", name: "Infusion Pump", category: "Infusion", manufacturer: "B. Braun",
    model: "Infusomat Space", serial: "IS-2219-4471", department: "Intensive Care Unit", room: "ICU Ward B · Bed 7",
    status: "Operational", lastPM: "2026-06-14", nextPM: "2026-12-14",
    faults: ["Occlusion alarm false trigger (Mar 2026)", "Door latch worn (Nov 2025)"],
    history: [
      { date: "2026-06-14", type: "Preventive", tech: "Eng. M. Al-Harbi", result: "Pass" },
      { date: "2026-03-02", type: "Corrective", tech: "Eng. S. Rahman", result: "Pressure sensor recalibrated" },
      { date: "2025-11-20", type: "Corrective", tech: "Eng. L. Haddad", result: "Door latch replaced" },
    ],
  },
  {
    assetId: "BIO-ER-032", barcode: "8901234032", name: "Patient Monitor", category: "Monitoring", manufacturer: "Philips",
    model: "IntelliVue MX450", serial: "DE7104-3321", department: "Emergency", room: "ER Resus Bay 2",
    status: "Operational", lastPM: "2026-09-03", nextPM: "2027-03-03",
    faults: ["NIBP module error E-41 (Jul 2026)"],
    history: [
      { date: "2026-09-03", type: "Preventive", tech: "Eng. S. Rahman", result: "Pass" },
      { date: "2026-07-18", type: "Corrective", tech: "Eng. M. Al-Harbi", result: "NIBP pump replaced" },
    ],
  },
  {
    assetId: "BIO-CCU-019", barcode: "8901234019", name: "Defibrillator", category: "Resuscitation", manufacturer: "ZOLL",
    model: "R Series Plus", serial: "AF12-88302", department: "Cardiac Care Unit", room: "CCU Crash Cart 1",
    status: "Under Maintenance", lastPM: "2026-05-22", nextPM: "2026-11-22",
    faults: ["Energy delivery 8% below set (Nov 2026)", "Battery capacity < 70% (Aug 2026)"],
    history: [
      { date: "2026-11-28", type: "Corrective", tech: "Eng. L. Haddad", result: "In progress" },
      { date: "2026-08-10", type: "Corrective", tech: "Eng. S. Rahman", result: "Battery replaced" },
      { date: "2026-05-22", type: "Preventive", tech: "Eng. M. Al-Harbi", result: "Pass" },
    ],
  },
  {
    assetId: "BIO-ICU-044", barcode: "8901234044", name: "Ventilator", category: "Respiratory", manufacturer: "Dräger",
    model: "Evita V500", serial: "ASDF-0921", department: "Intensive Care Unit", room: "ICU Ward A · Bed 3",
    status: "Operational", lastPM: "2026-12-01", nextPM: "2027-06-01",
    faults: ["Flow sensor drift (Jan 2026)"],
    history: [
      { date: "2026-12-01", type: "Preventive", tech: "Eng. M. Al-Harbi", result: "Pass" },
      { date: "2026-01-12", type: "Corrective", tech: "Eng. L. Haddad", result: "Flow sensor replaced" },
    ],
  },
  {
    assetId: "BIO-OR-207", barcode: "8901234207", name: "Electrosurgical Unit", category: "Surgical", manufacturer: "Medtronic",
    model: "Valleylab FT10", serial: "FT10-55710", department: "Operating Theatre", room: "OR 3",
    status: "Operational", lastPM: "2026-08-19", nextPM: "2027-02-19", faults: [],
    history: [{ date: "2026-08-19", type: "Preventive", tech: "Eng. S. Rahman", result: "Pass" }],
  },
  {
    assetId: "BIO-NICU-061", barcode: "8901234061", name: "Infant Incubator", category: "Neonatal", manufacturer: "GE Healthcare",
    model: "Giraffe OmniBed", serial: "GOB-77812", department: "Neonatal ICU", room: "NICU Pod 2",
    status: "Out of Service", lastPM: "2026-04-11", nextPM: "2026-10-11",
    faults: ["Heater control failure (Nov 2026)"],
    history: [
      { date: "2026-11-25", type: "Corrective", tech: "Eng. L. Haddad", result: "Awaiting spare part" },
      { date: "2026-04-11", type: "Preventive", tech: "Eng. M. Al-Harbi", result: "Pass" },
    ],
  },
  {
    assetId: "BIO-RAD-012", barcode: "8901234012", name: "Mobile X-Ray", category: "Imaging", manufacturer: "Siemens Healthineers",
    model: "Mobilett Elara Max", serial: "MEM-10293", department: "Radiology", room: "Radiology Bay 1",
    status: "Operational", lastPM: "2026-10-05", nextPM: "2027-04-05", faults: [],
    history: [{ date: "2026-10-05", type: "Preventive", tech: "Eng. S. Rahman", result: "Pass" }],
  },
  {
    assetId: "BIO-WARD-118", barcode: "8901234118", name: "Syringe Pump", category: "Infusion", manufacturer: "Fresenius Kabi",
    model: "Agilia SP", serial: "AGSP-44120", department: "General Medicine", room: "Ward 4 West · Bed 12",
    status: "Operational", lastPM: "2026-07-30", nextPM: "2027-01-30", faults: ["Syringe detection error (Feb 2026)"],
    history: [{ date: "2026-07-30", type: "Preventive", tech: "Eng. L. Haddad", result: "Pass" }],
  },
];

export const findDevice = (q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return undefined;
  return DEVICES.find((d) => d.assetId.toLowerCase() === s || d.barcode === s);
};

export const statusClass: Record<DeviceStatus, string> = {
  Operational: "border-success/30 bg-success/10 text-success",
  "Under Maintenance": "border-warning/30 bg-warning/10 text-warning",
  "Out of Service": "border-destructive/30 bg-destructive/10 text-destructive",
};
