// Pure business rules shared by pages and tests.
export type Param = { key: string; label: string; unit: string; min?: number; max?: number; sample: number };

export const MAINT_TYPES = [
  "Preventive Maintenance", "Corrective Maintenance", "Electrical Safety Testing", "Performance Testing", "Calibration",
] as const;
export type MaintType = (typeof MAINT_TYPES)[number];

export const PARAMS: Record<MaintType, Param[]> = {
  "Electrical Safety Testing": [
    { key: "earth", label: "Earth Leakage Current", unit: "µA", max: 500, sample: 182 },
    { key: "encl", label: "Enclosure Leakage Current", unit: "µA", max: 100, sample: 42 },
    { key: "pat", label: "Patient Leakage Current", unit: "µA", max: 10, sample: 4 },
    { key: "pe", label: "Protective Earth Resistance", unit: "Ω", max: 0.2, sample: 0.11 },
    { key: "ins", label: "Insulation Resistance", unit: "MΩ", min: 2, sample: 48 },
  ],
  "Performance Testing": [
    { key: "flow", label: "Flow Rate Accuracy (deviation)", unit: "%", min: -5, max: 5, sample: -0.8 },
    { key: "occ", label: "Occlusion Alarm Pressure", unit: "mmHg", max: 900, sample: 640 },
    { key: "hr", label: "ECG Heart Rate Error", unit: "bpm", min: -1, max: 1, sample: 0 },
    { key: "spo2", label: "SpO₂ Reading Error", unit: "%", min: -2, max: 2, sample: 1 },
  ],
  "Preventive Maintenance": [
    { key: "earth", label: "Earth Leakage Current", unit: "µA", max: 500, sample: 190 },
    { key: "batt", label: "Battery Run Time", unit: "min", min: 60, sample: 145 },
    { key: "alarm", label: "Alarm Sound Level", unit: "dB", min: 45, sample: 62 },
  ],
  "Corrective Maintenance": [
    { key: "earth", label: "Earth Leakage Current (post-repair)", unit: "µA", max: 500, sample: 175 },
    { key: "func", label: "Functional Test Error", unit: "%", min: -5, max: 5, sample: 1.2 },
  ],
  Calibration: [
    { key: "press", label: "Pressure Deviation", unit: "mmHg", min: -3, max: 3, sample: 0.6 },
    { key: "temp", label: "Temperature Deviation", unit: "°C", min: -0.1, max: 0.1, sample: 0.03 },
    { key: "flow", label: "Flow Rate Accuracy (deviation)", unit: "%", min: -5, max: 5, sample: 1.1 },
  ],
};

export function checkParam(p: Param, value: number | undefined): "Pass" | "Fail" | "—" {
  if (value === undefined || Number.isNaN(value)) return "—";
  if (p.min !== undefined && value < p.min) return "Fail";
  if (p.max !== undefined && value > p.max) return "Fail";
  return "Pass";
}

export const limitText = (p: Param) =>
  p.min !== undefined && p.max !== undefined ? `${p.min} to ${p.max} ${p.unit}` : p.max !== undefined ? `≤ ${p.max} ${p.unit}` : `≥ ${p.min} ${p.unit}`;

export type StockStatus = "Available" | "Attention Required" | "Critical/Missing";
export function stockStatus(qty: number, min: number, missing: boolean): StockStatus {
  if (missing || qty <= 0) return "Critical/Missing";
  if (qty < min) return "Attention Required";
  return "Available";
}

export type CalStatus = "Valid" | "Due Soon" | "Overdue";
export function calStatus(nextDue: string, today: Date): CalStatus {
  const days = (new Date(nextDue + "T00:00:00").getTime() - new Date(today.toDateString()).getTime()) / 86400000;
  if (days < 0) return "Overdue";
  if (days <= 30) return "Due Soon";
  return "Valid";
}
