import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { MaintType } from "./rules";

export type MaintRecord = {
  id: string; assetId: string; type: MaintType; technician: string; date: string; instruments: string[];
  values: Record<string, number>; faults: string; actions: string; finalStatus: "Operational" | "Needs Parts" | "Out of Service";
  overall: "Pass" | "Fail";
};
export const INV_CATEGORIES = ["Testing Equipment", "Hand Tools", "Cables & Accessories", "Spare Parts", "Calibration Equipment"] as const;
export type InvItem = { id: string; name: string; category: (typeof INV_CATEGORIES)[number]; qty: number; min: number; compartment: string; missing: boolean };
export type CalRecord = { id: string; name: string; last: string; next: string; provider: string; cert: string };

export const TROLLEY_INSTRUMENTS = [
  { id: "TE-ESA-01", name: "Electrical Safety Analyzer" }, { id: "TE-PS-02", name: "Patient Simulator" },
  { id: "TE-DMM-03", name: "Digital Multimeter" }, { id: "TE-OSC-04", name: "Oscilloscope" },
  { id: "TE-ECG-05", name: "ECG Simulator" }, { id: "TE-IPA-06", name: "Infusion Pump Analyzer" },
  { id: "TE-CAL-07", name: "Calibration Tools" }, { id: "TE-GMT-08", name: "General Maintenance Tools" },
];

const SEED_INV: InvItem[] = [
  { id: "INV-001", name: "Fluke ESA615 Safety Analyzer", category: "Testing Equipment", qty: 1, min: 1, compartment: "Drawer A1", missing: false },
  { id: "INV-002", name: "ProSim 8 Patient Simulator", category: "Testing Equipment", qty: 1, min: 1, compartment: "Drawer A1", missing: false },
  { id: "INV-003", name: "Fluke IDA-5 Infusion Analyzer", category: "Testing Equipment", qty: 1, min: 1, compartment: "Side Bay B", missing: false },
  { id: "INV-010", name: "Insulated screwdriver set (1000 V)", category: "Hand Tools", qty: 8, min: 8, compartment: "Drawer A2", missing: false },
  { id: "INV-011", name: "Torque screwdriver set", category: "Hand Tools", qty: 1, min: 1, compartment: "Drawer A2", missing: true },
  { id: "INV-012", name: "ESD-safe pliers", category: "Hand Tools", qty: 3, min: 4, compartment: "Drawer A2", missing: false },
  { id: "INV-020", name: "ECG lead set (5-lead)", category: "Cables & Accessories", qty: 6, min: 4, compartment: "Side Bay B", missing: false },
  { id: "INV-021", name: "SpO₂ probe adapter", category: "Cables & Accessories", qty: 2, min: 5, compartment: "Side Bay B", missing: false },
  { id: "INV-022", name: "NIBP hose & cuff adapter", category: "Cables & Accessories", qty: 4, min: 3, compartment: "Side Bay B", missing: false },
  { id: "INV-023", name: "Test leads (silicone, 4 mm)", category: "Cables & Accessories", qty: 10, min: 6, compartment: "Drawer A3", missing: false },
  { id: "INV-030", name: "Fuse T2A 250 V", category: "Spare Parts", qty: 12, min: 10, compartment: "Drawer A3", missing: false },
  { id: "INV-031", name: "Infusion pump door latch", category: "Spare Parts", qty: 1, min: 3, compartment: "Drawer A3", missing: false },
  { id: "INV-032", name: "Defibrillator battery pack", category: "Spare Parts", qty: 0, min: 1, compartment: "Side Bay C", missing: false },
  { id: "INV-040", name: "Digital pressure meter DPM-4", category: "Calibration Equipment", qty: 1, min: 1, compartment: "Calibration Kit", missing: false },
  { id: "INV-041", name: "Reference thermometer probe", category: "Calibration Equipment", qty: 1, min: 1, compartment: "Calibration Kit", missing: false },
];

const SEED_CAL: CalRecord[] = [
  { id: "TE-ESA-01", name: "Electrical Safety Analyzer", last: "2025-12-07", next: "2026-12-07", provider: "Fluke Calibration Services", cert: "FCS-2025-11873" },
  { id: "TE-PS-02", name: "Patient Simulator", last: "2026-03-15", next: "2027-03-15", provider: "Fluke Calibration Services", cert: "FCS-2026-02114" },
  { id: "TE-DMM-03", name: "Digital Multimeter", last: "2026-05-02", next: "2027-05-02", provider: "National Metrology Lab", cert: "NML-26-0453" },
  { id: "TE-OSC-04", name: "Oscilloscope", last: "2026-02-20", next: "2027-02-20", provider: "Tektronix Service", cert: "TEK-CAL-88210" },
  { id: "TE-ECG-05", name: "ECG Simulator", last: "2026-01-11", next: "2027-01-11", provider: "Fluke Calibration Services", cert: "FCS-2026-00391" },
  { id: "TE-IPA-06", name: "Infusion Pump Analyzer", last: "2025-11-28", next: "2026-11-28", provider: "MedCal Arabia", cert: "MCA-25-7720" },
  { id: "TE-CAL-07", name: "Calibration Tools", last: "2026-06-30", next: "2027-06-30", provider: "National Metrology Lab", cert: "NML-26-1102" },
  { id: "TE-GMT-08", name: "General Maintenance Tools", last: "2026-04-18", next: "2027-04-18", provider: "In-house Biomedical Dept.", cert: "BME-INT-2026-14" },
];

type State = { records: MaintRecord[]; inventory: InvItem[]; calibrations: CalRecord[] };
const SEED: State = { records: [], inventory: SEED_INV, calibrations: SEED_CAL };
const KEY = "sbmt-state-v1";

type Ctx = State & {
  saveRecord: (r: MaintRecord) => void; deleteRecord: (id: string) => void;
  saveItem: (i: InvItem) => void; deleteItem: (id: string) => void;
  logCalibration: (c: CalRecord) => void; reset: () => void;
};
const StoreCtx = createContext<Ctx | null>(null);

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(SEED);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...SEED, ...(JSON.parse(raw) as Partial<State>) });
    } catch { /* ignore corrupt storage */ }
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const value: Ctx = {
    ...state,
    saveRecord: (r) => setState((s) => ({ ...s, records: upsert(s.records, r) })),
    deleteRecord: (id) => setState((s) => ({ ...s, records: s.records.filter((r) => r.id !== id) })),
    saveItem: (i) => setState((s) => ({ ...s, inventory: upsert(s.inventory, i) })),
    deleteItem: (id) => setState((s) => ({ ...s, inventory: s.inventory.filter((i) => i.id !== id) })),
    logCalibration: (c) => setState((s) => ({ ...s, calibrations: s.calibrations.map((x) => (x.id === c.id ? c : x)) })),
    reset: () => setState(SEED),
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}
