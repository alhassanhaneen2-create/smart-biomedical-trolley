import {
  LayoutDashboard, ScanLine, HeartPulse, Gauge, Wrench, Package, Crosshair, BarChart3, Bell, Settings,
} from "lucide-react";

export const NAV = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Device Recognition", to: "/device-recognition", icon: ScanLine },
  { title: "Medical Devices", to: "/medical-devices", icon: HeartPulse },
  { title: "Testing Equipment", to: "/testing-equipment", icon: Gauge },
  { title: "Maintenance Management", to: "/maintenance", icon: Wrench },
  { title: "Trolley Inventory", to: "/inventory", icon: Package },
  { title: "Calibration", to: "/calibration", icon: Crosshair },
  { title: "Reports & Analytics", to: "/reports", icon: BarChart3 },
  { title: "Notifications", to: "/notifications", icon: Bell },
  { title: "Settings", to: "/settings", icon: Settings },
] as const;

export const NOTIFICATIONS = [
  { id: 1, level: "critical", text: "Defibrillator Analyzer DA-02 calibration overdue by 3 days", time: "08:12" },
  { id: 2, level: "warning", text: "SpO₂ probe adapters below minimum stock (2 left)", time: "09:40" },
  { id: 3, level: "warning", text: "Infusion pump IP-117 PM due tomorrow — ICU Ward B", time: "10:05" },
  { id: 4, level: "success", text: "Ventilator VT-044 maintenance closed by Eng. Al-Harbi", time: "11:22" },
  { id: 5, level: "critical", text: "Drawer 2 left open > 10 min on Ward 4 West", time: "13:58" },
] as const;
