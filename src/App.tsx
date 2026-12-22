import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { VantageProvider } from './store/VantageContext';
import { InitialLoader } from './components/brand/InitialLoader';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';

// Lazy-loaded route modules for fast initial load & clean chunk splitting
const LandingPage = lazy(() =>
  import('./pages/landing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const ExecutiveOverviewPage = lazy(() =>
  import('./pages/overview/ExecutiveOverviewPage').then((m) => ({
    default: m.ExecutiveOverviewPage,
  }))
);

// Employee Compensation Module
const CompensationDashboardPage = lazy(() =>
  import('./pages/compensation/CompensationDashboardPage').then((m) => ({
    default: m.CompensationDashboardPage,
  }))
);
const EmployeesPage = lazy(() =>
  import('./pages/compensation/EmployeesPage').then((m) => ({ default: m.EmployeesPage }))
);
const EmployeeDetailPage = lazy(() =>
  import('./pages/compensation/EmployeeDetailPage').then((m) => ({
    default: m.EmployeeDetailPage,
  }))
);
const RoutesTripsPage = lazy(() =>
  import('./pages/compensation/RoutesTripsPage').then((m) => ({
    default: m.RoutesTripsPage,
  }))
);
const CompensationRulesPage = lazy(() =>
  import('./pages/compensation/CompensationRulesPage').then((m) => ({
    default: m.CompensationRulesPage,
  }))
);
const CalculationWizardPage = lazy(() =>
  import('./pages/compensation/CalculationWizardPage').then((m) => ({
    default: m.CalculationWizardPage,
  }))
);
const ApprovalsPage = lazy(() =>
  import('./pages/compensation/ApprovalsPage').then((m) => ({ default: m.ApprovalsPage }))
);
const CompensationReportsPage = lazy(() =>
  import('./pages/compensation/CompensationReportsPage').then((m) => ({
    default: m.CompensationReportsPage,
  }))
);

// Fleet Maintenance Module
const FleetDashboardPage = lazy(() =>
  import('./pages/fleet/FleetDashboardPage').then((m) => ({ default: m.FleetDashboardPage }))
);
const VehiclesPage = lazy(() =>
  import('./pages/fleet/VehiclesPage').then((m) => ({ default: m.VehiclesPage }))
);
const VehicleDetailPage = lazy(() =>
  import('./pages/fleet/VehicleDetailPage').then((m) => ({ default: m.VehicleDetailPage }))
);
const InspectionsPage = lazy(() =>
  import('./pages/fleet/InspectionsPage').then((m) => ({ default: m.InspectionsPage }))
);
const PreventiveMaintenancePage = lazy(() =>
  import('./pages/fleet/PreventiveMaintenancePage').then((m) => ({
    default: m.PreventiveMaintenancePage,
  }))
);
const WorkOrdersPage = lazy(() =>
  import('./pages/fleet/WorkOrdersPage').then((m) => ({ default: m.WorkOrdersPage }))
);
const TiresPage = lazy(() =>
  import('./pages/fleet/TiresPage').then((m) => ({ default: m.TiresPage }))
);
const SuppliersPage = lazy(() =>
  import('./pages/fleet/SuppliersPage').then((m) => ({ default: m.SuppliersPage }))
);
const FleetCostsUsagePage = lazy(() =>
  import('./pages/fleet/FleetCostsUsagePage').then((m) => ({
    default: m.FleetCostsUsagePage,
  }))
);

// Shared Platform & Administration
const SharedCatalogsPage = lazy(() =>
  import('./pages/shared/SharedCatalogsPage').then((m) => ({ default: m.SharedCatalogsPage }))
);
const SharedReportsPage = lazy(() =>
  import('./pages/shared/SharedReportsPage').then((m) => ({ default: m.SharedReportsPage }))
);
const ActivityCenterPage = lazy(() =>
  import('./pages/shared/ActivityCenterPage').then((m) => ({ default: m.ActivityCenterPage }))
);
const UsersRolesPage = lazy(() =>
  import('./pages/shared/UsersRolesPage').then((m) => ({ default: m.UsersRolesPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/shared/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const HelpSupportPage = lazy(() =>
  import('./pages/shared/HelpSupportPage').then((m) => ({ default: m.HelpSupportPage }))
);

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[260px] items-center justify-center">
    <div className="h-[2px] w-32 overflow-hidden bg-[#E4E2DC]">
      <div className="h-full w-1/2 animate-pulse bg-[#667F8A]" />
    </div>
  </div>
);

export const App: React.FC = () => {
  const [showInitialLoader, setShowInitialLoader] = useState(() => {
    try {
      return !sessionStorage.getItem('vantage_loaded_once');
    } catch {
      return true;
    }
  });

  const handleLoaderComplete = () => {
    try {
      sessionStorage.setItem('vantage_loaded_once', '1');
    } catch {
      // ignore
    }
    setShowInitialLoader(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <VantageProvider>
        {showInitialLoader && <InitialLoader onComplete={handleLoaderComplete} />}
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />

              <Route path="/app" element={<AppShell />}>
                <Route index element={<Navigate to="/app/overview" replace />} />
                <Route path="overview" element={<ExecutiveOverviewPage />} />

                {/* Employee Compensation */}
                <Route path="compensation" element={<CompensationDashboardPage />} />
                <Route path="compensation/employees" element={<EmployeesPage />} />
                <Route path="compensation/employees/:id" element={<EmployeeDetailPage />} />
                <Route path="compensation/routes" element={<RoutesTripsPage />} />
                <Route path="compensation/rules" element={<CompensationRulesPage />} />
                <Route path="compensation/calculate" element={<CalculationWizardPage />} />
                <Route path="compensation/approvals" element={<ApprovalsPage />} />
                <Route path="compensation/reports" element={<CompensationReportsPage />} />

                {/* Vehicle Fleet Maintenance */}
                <Route path="fleet" element={<FleetDashboardPage />} />
                <Route path="fleet/vehicles" element={<VehiclesPage />} />
                <Route path="fleet/vehicles/:id" element={<VehicleDetailPage />} />
                <Route path="fleet/inspections" element={<InspectionsPage />} />
                <Route path="fleet/preventive" element={<PreventiveMaintenancePage />} />
                <Route path="fleet/work-orders" element={<WorkOrdersPage />} />
                <Route path="fleet/tires" element={<TiresPage />} />
                <Route path="fleet/suppliers" element={<SuppliersPage />} />
                <Route path="fleet/costs" element={<FleetCostsUsagePage />} />

                {/* Shared Platform & Admin */}
                <Route path="catalogs" element={<SharedCatalogsPage />} />
                <Route path="reports" element={<SharedReportsPage />} />
                <Route path="activity" element={<ActivityCenterPage />} />
                <Route path="users" element={<UsersRolesPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="help" element={<HelpSupportPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <ToastContainer />
      </VantageProvider>
    </MotionConfig>
  );
};

export default App;
