# VANTAGE — Enterprise Workforce & Fleet Operations

**VANTAGE** is a fully interactive frontend enterprise platform prototype that unifies **Employee Compensation Management** and **Vehicle Fleet Maintenance Management** within one shared operational environment.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, **Recharts**, and **Lucide React**, with pure frontend business calculation services and `localStorage` persistence.

---

## Quick Start

```bash
npm install
npm run dev
```

Open the local development URL printed by Vite (typically `http://localhost:5173`).

### Production Build & Type Check

```bash
npm run build
npm run preview
```

---

## Platform Architecture

```text
src/
├── components/
│   ├── brand/          # Architectural interlocking emblem, wordmark & first-visit loader
│   ├── layout/         # AppShell (collapsible 254px sidebar, mobile drawer, Ctrl+K global search, role switcher)
│   └── ui/             # DataTable, Modal, Drawer, ConfirmDialog, Tabs, StatusBadge, FormFields, ActivityTimeline, Toasts
├── data/
│   └── seedData.ts     # Interconnected realistic dataset (18 employees, 7 routes, 36 trips, 5 rules, 8 batches,
│                       # 16 vehicles, 16 inspections, 12 schedules, 14 work orders, 22 tires, 7 suppliers, 9 catalogs)
├── services/
│   ├── calculationEngine.ts  # Pure compensation calculation formulas & exception governance logic
│   └── exportUtils.ts        # CSV exporter & currency/date/number formatters
├── store/
│   └── VantageContext.tsx    # React state + localStorage persistence + cross-module Activity & Notification logging
└── pages/
    ├── landing/        # Cinematic public landing page with local MP4 hero video & interactive product showcases
    ├── overview/       # Executive Overview Dashboard ("Good afternoon, Alex.")
    ├── compensation/   # Dashboard, Employee Directory, Employee Profile, Routes & Trips, Rules Engine,
    │                   # 7-Step Calculation Wizard, Reviews & Approvals, Compensation Reports
    ├── fleet/          # Dashboard, Vehicle Directory, Vehicle Profile, Interactive 14-Point Inspections,
    │                   # Preventive Maintenance (List + Calendar), Corrective Work Orders, Tire Lifecycle,
    │                   # Workshops & Suppliers, Maintenance Costs & Usage History
    └── shared/         # Shared Catalogs (9 live domains), Unified Reporting, Activity Center,
                        # Users & Roles, Workspace Settings (with Reset Demo Data), Help & Guided Journeys
```

---

## Guided Demonstration Journeys

1. **Journey A — Employee Compensation**
   - Navigate to **Employee Compensation → Employee Directory** and open **Daniel Kowalski**.
   - Review his assigned corridor, trips, and historical compensation.
   - Open **Compensation Rules** to inspect the **Interstate Distance-Based Freight** formula with live interactive preview.
   - Launch the **7-Step Calculation Engine**, select employees, adjust inputs, compute payouts, and save a new batch.
   - Open **Reviews & Approvals**, submit the batch, switch demo roles in the top-right profile menu, approve the batch, and inspect **Compensation Reports** (with CSV export).

2. **Journey B — Fleet Maintenance**
   - Navigate to **Fleet Management → Vehicle Directory** and open **VEH-204 (VTG-4404-IN)**.
   - Start a new **Interactive Inspection Checklist**, flag an item as *Attention Required* or *Failed*, attach a local photo preview, and submit.
   - Create a **Corrective Work Order**, assign a workshop, log parts, advance its lifecycle status, and record actual repair cost upon completion.
   - Inspect **Maintenance Costs & Usage History** and export usage logs to CSV.

3. **Journey C — Shared Platform**
   - Inspect cross-module metrics on the **Executive Overview**.
   - Press `Ctrl + K` (or click the top search bar) to search simultaneously across employees, batches, vehicles, work orders, and suppliers.
   - Open **Shared Catalogs**, add a new department or maintenance category, and observe it immediately appear in Employee and Vehicle forms & filters.
   - Switch between **Administrator**, **Compensation Manager**, and **Fleet Manager** demo personas in the profile menu.
