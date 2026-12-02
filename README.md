# Smart Biomedical Trolley

Build a professional, interactive web application for a **Smart Biomedical Maintenance Trolley (SBMT)** operating system, designed for Hospital Biomedical Engineers and Medical Equipment Maintenance Departments.

### 1. Design System & Visual Identity (Strict Navy & White Theme)

- **Color Palette:**

  - Deep Navy (`#142B4A`): Sidebar, top navigation accents, and primary headings.

  - Pure White (`#FFFFFF`): Main workspace background and elevated modals.

  - Ice Gray (`#EAF0F6`): Secondary sections, card backgrounds, and subtle borders.

  - Steel Blue (`#3986C9`): Primary buttons, active navigation states, and interactive controls.

  - Medical Teal (`#21A58B`): Success indicators and completed maintenance tasks.

  - Status Colors: Success (`#21A58B`), Warning (`#D99A32`), Critical (`#D94B4B`).

- **Style:** Clean, bright, clinical, and industrial-grade medical software. Avoid dark themes, neon glows, gradients, or cartoon illustrations. Use crisp borders, clean typography, and Lucide icons.

- **Compliance Banner:** Include a subtle top/footer system disclaimer stating: *"DEMO MODE: Simulated analyzer readings for technical documentation only. Not connected to live medical hardware or patient records."*

### 2. Navigation & Role Switching

- **Sidebar Navigation:**

  1. Dashboard

  2. Device Recognition

  3. Medical Devices

  4. Testing Equipment

  5. Maintenance Management

  6. Trolley Inventory

  7. Calibration

  8. Reports & Analytics

  9. Notifications (with badge count)

  10. Settings

- **Top Bar:** Global search input, Trolley Operational Status pill (`System Online` / `Equipment Available`), Notification bell dropdown, and a **Demo Role Switcher** (`Biomedical Engineer`, `Maintenance Supervisor`, `System Administrator`) that dynamically adjusts permissions/UI badges.

### 3. Main Dashboard (Build this page first with rich realistic sample data)

- **KPI Summary Cards:** Total Registered Devices (142), Under Maintenance (6), Completed Tasks (89), Pending Tasks (11), Available Analyzers (7/8), Low Spare Parts (3).

- **Trolley Physical Compartment Status Overview:** Visual summary of the trolley's smart drawers (Drawer 1: Electrical Safety & Simulators, Drawer 2: Hand Tools, Side Compartment: Cables/Probes, Calibration Kit).

- **Upcoming Calibrations & Low Stock Alerts:** Quick action cards with Warning/Critical badges.

- **Live Trolley Activity Feed:** Timestamped log of recent scans, maintenance sessions, and tool check-outs.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ae23c169-8d56-55bf-a367-d6524124bead).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
