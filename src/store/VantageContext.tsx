import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityEvent,
  BatchStatus,
  CalculationBatch,
  CatalogItem,
  CatalogKey,
  CompensationRule,
  DemoRole,
  DemoUser,
  Employee,
  InspectionRecord,
  MaintenanceSchedule,
  NotificationItem,
  RouteRecord,
  Supplier,
  TireRecord,
  ToastMessage,
  TripRecord,
  Vehicle,
  VehicleUsageLog,
  WorkOrder,
  WorkOrderStatus,
  WorkspaceSettings,
} from '../types';
import {
  SEED_ACTIVITIES,
  SEED_BATCHES,
  SEED_CATALOGS,
  SEED_COMPENSATION_RULES,
  SEED_EMPLOYEES,
  SEED_INSPECTIONS,
  SEED_MAINTENANCE_SCHEDULES,
  SEED_NOTIFICATIONS,
  SEED_ROUTES,
  SEED_SETTINGS,
  SEED_SUPPLIERS,
  SEED_TIRES,
  SEED_TRIPS,
  SEED_USERS,
  SEED_USAGE_LOGS,
  SEED_VEHICLES,
  SEED_WORK_ORDERS,
} from '../data/seedData';

const STORAGE_KEY = 'vantage_enterprise_state_v1';

interface PersistedState {
  currentRole: DemoRole;
  users: DemoUser[];
  settings: WorkspaceSettings;
  employees: Employee[];
  routes: RouteRecord[];
  trips: TripRecord[];
  rules: CompensationRule[];
  batches: CalculationBatch[];
  vehicles: Vehicle[];
  inspections: InspectionRecord[];
  schedules: MaintenanceSchedule[];
  workOrders: WorkOrder[];
  tires: TireRecord[];
  suppliers: Supplier[];
  usageLogs: VehicleUsageLog[];
  catalogs: CatalogItem[];
  activities: ActivityEvent[];
  notifications: NotificationItem[];
}

const DEFAULT_STATE: PersistedState = {
  currentRole: 'Administrator',
  users: SEED_USERS,
  settings: SEED_SETTINGS,
  employees: SEED_EMPLOYEES,
  routes: SEED_ROUTES,
  trips: SEED_TRIPS,
  rules: SEED_COMPENSATION_RULES,
  batches: SEED_BATCHES,
  vehicles: SEED_VEHICLES,
  inspections: SEED_INSPECTIONS,
  schedules: SEED_MAINTENANCE_SCHEDULES,
  workOrders: SEED_WORK_ORDERS,
  tires: SEED_TIRES,
  suppliers: SEED_SUPPLIERS,
  usageLogs: SEED_USAGE_LOGS,
  catalogs: SEED_CATALOGS,
  activities: SEED_ACTIVITIES,
  notifications: SEED_NOTIFICATIONS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface VantageContextValue extends PersistedState {
  currentUser: DemoUser;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  switchRole: (role: DemoRole) => void;
  updateSettings: (partial: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Employees
  addEmployee: (emp: Omit<Employee, 'lastCalculationDate' | 'lastCalculatedAmount' | 'employeeCode'>) => Employee;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;

  // Routes & Trips
  addRoute: (route: Omit<RouteRecord, 'id' | 'tripCount'>) => RouteRecord;
  updateRoute: (id: string, patch: Partial<RouteRecord>) => void;
  addTrip: (trip: Omit<TripRecord, 'id'>) => TripRecord;

  // Compensation Rules
  saveRule: (rule: CompensationRule) => void;

  // Calculation Batches & Approvals
  addBatch: (batch: CalculationBatch) => void;
  updateBatchStatus: (batchId: string, newStatus: BatchStatus, commentText?: string) => void;
  addBatchComment: (batchId: string, commentText: string) => void;

  // Vehicles
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => Vehicle;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;

  // Inspections
  addInspection: (inspection: Omit<InspectionRecord, 'id'>) => InspectionRecord;

  // Preventive Maintenance
  addSchedule: (schedule: Omit<MaintenanceSchedule, 'id'>) => MaintenanceSchedule;
  updateSchedule: (id: string, patch: Partial<MaintenanceSchedule>) => void;
  completeSchedule: (id: string) => void;

  // Work Orders
  addWorkOrder: (wo: Omit<WorkOrder, 'id' | 'timeline' | 'partsUsed'>) => WorkOrder;
  updateWorkOrderStatus: (id: string, status: WorkOrderStatus, note?: string, actualCost?: number) => void;
  addWorkOrderComment: (id: string, note: string) => void;
  updateWorkOrderParts: (id: string, part: { name: string; quantity: number; unitCost: number }) => void;

  // Tires
  addTire: (tire: Omit<TireRecord, 'id' | 'history'>) => TireRecord;
  updateTire: (id: string, patch: Partial<TireRecord>, historyEvent?: { event: TireRecord['history'][0]['event']; note: string; vehicleId?: string; position?: string }) => void;

  // Suppliers
  addSupplier: (sup: Omit<Supplier, 'id'>) => Supplier;
  updateSupplier: (id: string, patch: Partial<Supplier>) => void;

  // Shared Catalogs
  addCatalogItem: (item: Omit<CatalogItem, 'id' | 'updatedAt'>) => CatalogItem;
  updateCatalogItem: (id: string, patch: Partial<CatalogItem>) => void;
  getCatalogOptions: (key: CatalogKey) => string[];
}

const VantageContext = createContext<VantageContextValue | null>(null);

function nowDateISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function nowReadable(): string {
  const d = new Date();
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })}`;
}

export const VantageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const currentUser = useMemo(() => {
    return (
      state.users.find((u) => u.role === state.currentRole) || state.users[0]
    );
  }, [state.users, state.currentRole]);

  const appendActivity = useCallback(
    (
      prev: PersistedState,
      event: Omit<ActivityEvent, 'id' | 'timestamp' | 'date' | 'actor'>,
      notify = false
    ): { activities: ActivityEvent[]; notifications: NotificationItem[] } => {
      const act: ActivityEvent = {
        ...event,
        id: `ACT-${Date.now().toString().slice(-5)}`,
        actor: currentUser.name,
        timestamp: nowReadable(),
        date: nowDateISO(),
      };
      const notifications = notify
        ? [
            {
              id: `NOT-${Date.now().toString().slice(-5)}`,
              title: event.title,
              description: event.description,
              module: event.module,
              timestamp: 'Just now',
              read: false,
              targetPath: event.targetPath,
            },
            ...prev.notifications,
          ].slice(0, 20)
        : prev.notifications;

      return {
        activities: [act, ...prev.activities].slice(0, 60),
        notifications,
      };
    },
    [currentUser.name]
  );

  const switchRole = useCallback(
    (role: DemoRole) => {
      setState((prev) => ({ ...prev, currentRole: role }));
      pushToast({
        type: 'info',
        title: `Switched demo role to ${role}`,
        description: 'Navigation and available operational actions updated.',
      });
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (partial: Partial<WorkspaceSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
      pushToast({
        type: 'success',
        title: 'Workspace settings saved',
        description: 'Preferences persisted locally.',
      });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    pushToast({
      type: 'info',
      title: 'Demo dataset restored',
      description: 'All records reset to initial operational state.',
    });
  }, [pushToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  // --- EMPLOYEES ---
  const addEmployee: VantageContextValue['addEmployee'] = useCallback(
    (emp) => {
      const created: Employee = {
        ...emp,
        employeeCode: `VT-${100 + state.employees.length + 1}`,
        lastCalculationDate: 'Pending',
        lastCalculatedAmount: emp.baseCompensation,
      };
      setState((prev) => {
        const meta = appendActivity(
          prev,
          {
            module: 'Compensation',
            type: 'Employee',
            title: `Employee ${created.fullName} added`,
            description: `${created.position} assigned to ${created.department} (${created.compensationType}).`,
            targetPath: `/app/compensation/employees/${created.id}`,
            referenceId: created.id,
          },
          true
        );
        return {
          ...prev,
          ...meta,
          employees: [created, ...prev.employees],
        };
      });
      pushToast({ type: 'success', title: 'Employee record created', description: `${created.fullName} (${created.id})` });
      return created;
    },
    [appendActivity, pushToast, state.employees.length]
  );

  const updateEmployee: VantageContextValue['updateEmployee'] = useCallback(
    (id, patch) => {
      setState((prev) => {
        const existing = prev.employees.find((e) => e.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch };
        const meta = appendActivity(prev, {
          module: 'Compensation',
          type: 'Employee',
          title: `Employee record updated: ${updated.fullName}`,
          description: `Status: ${updated.status} · Department: ${updated.department}`,
          targetPath: `/app/compensation/employees/${id}`,
          referenceId: id,
        });
        return {
          ...prev,
          ...meta,
          employees: prev.employees.map((e) => (e.id === id ? updated : e)),
        };
      });
      pushToast({ type: 'success', title: 'Employee updated', description: `Saved changes for ${id}.` });
    },
    [appendActivity, pushToast]
  );

  // --- ROUTES & TRIPS ---
  const addRoute: VantageContextValue['addRoute'] = useCallback(
    (route) => {
      const id = `RT-${String(state.routes.length + 1).padStart(2, '0')}`;
      const created: RouteRecord = { ...route, id, tripCount: 0 };
      setState((prev) => {
        const meta = appendActivity(prev, {
          module: 'Compensation',
          type: 'Employee',
          title: `Route ${created.name} created`,
          description: `${created.origin} → ${created.destination} (${created.distanceKm} km).`,
          targetPath: '/app/compensation/routes',
          referenceId: id,
        });
        return { ...prev, ...meta, routes: [created, ...prev.routes] };
      });
      pushToast({ type: 'success', title: 'Route created', description: `${created.name} (${id})` });
      return created;
    },
    [appendActivity, pushToast, state.routes.length]
  );

  const updateRoute: VantageContextValue['updateRoute'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        routes: prev.routes.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
      pushToast({ type: 'success', title: 'Route updated', description: `Updated route ${id}.` });
    },
    [pushToast]
  );

  const addTrip: VantageContextValue['addTrip'] = useCallback(
    (trip) => {
      const id = `TRP-${4001 + state.trips.length}`;
      const created: TripRecord = { ...trip, id };
      setState((prev) => {
        const emp = prev.employees.find((e) => e.id === trip.employeeId);
        const rt = prev.routes.find((r) => r.id === trip.routeId);
        const meta = appendActivity(prev, {
          module: 'Compensation',
          type: 'Employee',
          title: `Trip ${id} recorded`,
          description: `${emp?.fullName || trip.employeeId} on ${rt?.name || trip.routeId} (${trip.distanceKm} km).`,
          targetPath: '/app/compensation/routes',
          referenceId: id,
        });
        return {
          ...prev,
          ...meta,
          trips: [created, ...prev.trips],
          routes: prev.routes.map((r) =>
            r.id === trip.routeId ? { ...r, tripCount: r.tripCount + 1 } : r
          ),
        };
      });
      pushToast({ type: 'success', title: 'Trip logged', description: `${id} added to operational log.` });
      return created;
    },
    [appendActivity, pushToast, state.trips.length]
  );

  // --- COMPENSATION RULES ---
  const saveRule: VantageContextValue['saveRule'] = useCallback(
    (rule) => {
      setState((prev) => {
        const exists = prev.rules.some((r) => r.id === rule.id);
        const meta = appendActivity(
          prev,
          {
            module: 'Compensation',
            type: 'Rule',
            title: exists ? `Compensation rule updated: ${rule.name}` : `New compensation rule: ${rule.name}`,
            description: `${rule.compensationType} · ${rule.calculationMethod}`,
            targetPath: '/app/compensation/rules',
            referenceId: rule.id,
          },
          !exists
        );
        return {
          ...prev,
          ...meta,
          rules: exists
            ? prev.rules.map((r) => (r.id === rule.id ? rule : r))
            : [rule, ...prev.rules],
        };
      });
      pushToast({ type: 'success', title: 'Compensation rule saved', description: rule.name });
    },
    [appendActivity, pushToast]
  );

  // --- BATCHES & APPROVALS ---
  const addBatch: VantageContextValue['addBatch'] = useCallback(
    (batch) => {
      setState((prev) => {
        const meta = appendActivity(
          prev,
          {
            module: 'Compensation',
            type: 'Batch',
            title: `Calculation batch ${batch.id} saved`,
            description: `${batch.items.length} employees processed · Gross total $${batch.totalGross.toLocaleString()}.`,
            targetPath: '/app/compensation/approvals',
            referenceId: batch.id,
          },
          true
        );
        // Update employee lastCalculationDate & amount
        const updatedEmployees = prev.employees.map((emp) => {
          const item = batch.items.find((i) => i.employeeId === emp.id);
          if (!item) return emp;
          return {
            ...emp,
            lastCalculationDate: batch.createdAt,
            lastCalculatedAmount: item.grossTotal,
          };
        });
        return {
          ...prev,
          ...meta,
          employees: updatedEmployees,
          batches: [batch, ...prev.batches],
        };
      });
      pushToast({
        type: 'success',
        title: `Batch ${batch.id} saved`,
        description: 'Available in Reviews & Approvals.',
      });
    },
    [appendActivity, pushToast]
  );

  const updateBatchStatus: VantageContextValue['updateBatchStatus'] = useCallback(
    (batchId, newStatus, commentText) => {
      setState((prev) => {
        const target = prev.batches.find((b) => b.id === batchId);
        if (!target) return prev;
        const actionMap: Record<BatchStatus, 'Submitted' | 'Approved' | 'Returned' | 'Comment'> = {
          Draft: 'Comment',
          'Pending Review': 'Submitted',
          Approved: 'Approved',
          Returned: 'Returned',
        };
        const newComment = {
          id: `BC-${Date.now()}`,
          author: currentUser.name,
          role: prev.currentRole,
          date: nowReadable(),
          text:
            commentText?.trim() ||
            `Batch status updated to ${newStatus}.`,
          action: actionMap[newStatus],
        };
        const meta = appendActivity(
          prev,
          {
            module: 'Compensation',
            type: 'Batch',
            title: `Batch ${batchId} marked ${newStatus}`,
            description: `${target.title} (${target.items.length} employees · $${target.totalGross.toLocaleString()}).`,
            targetPath: '/app/compensation/approvals',
            referenceId: batchId,
          },
          true
        );
        return {
          ...prev,
          ...meta,
          batches: prev.batches.map((b) =>
            b.id === batchId
              ? { ...b, status: newStatus, comments: [...b.comments, newComment] }
              : b
          ),
        };
      });
      pushToast({
        type: newStatus === 'Returned' ? 'warning' : 'success',
        title: `Batch ${batchId} → ${newStatus}`,
        description: 'Approval status updated across workspace.',
      });
    },
    [appendActivity, currentUser.name, pushToast]
  );

  const addBatchComment: VantageContextValue['addBatchComment'] = useCallback(
    (batchId, commentText) => {
      if (!commentText.trim()) return;
      setState((prev) => ({
        ...prev,
        batches: prev.batches.map((b) =>
          b.id === batchId
            ? {
                ...b,
                comments: [
                  ...b.comments,
                  {
                    id: `BC-${Date.now()}`,
                    author: currentUser.name,
                    role: prev.currentRole,
                    date: nowReadable(),
                    text: commentText.trim(),
                    action: 'Comment',
                  },
                ],
              }
            : b
        ),
      }));
      pushToast({ type: 'info', title: 'Review comment added' });
    },
    [currentUser.name, pushToast]
  );

  // --- VEHICLES ---
  const addVehicle: VantageContextValue['addVehicle'] = useCallback(
    (vehicle) => {
      const id = `VEH-${201 + state.vehicles.length}`;
      const created: Vehicle = { ...vehicle, id };
      setState((prev) => {
        const meta = appendActivity(
          prev,
          {
            module: 'Fleet',
            type: 'Vehicle',
            title: `Vehicle ${created.registrationNumber} registered`,
            description: `${created.year} ${created.make} ${created.model} (${created.category}).`,
            targetPath: `/app/fleet/vehicles/${id}`,
            referenceId: id,
          },
          true
        );
        return { ...prev, ...meta, vehicles: [created, ...prev.vehicles] };
      });
      pushToast({ type: 'success', title: 'Vehicle added to fleet', description: `${created.registrationNumber} (${id})` });
      return created;
    },
    [appendActivity, pushToast, state.vehicles.length]
  );

  const updateVehicle: VantageContextValue['updateVehicle'] = useCallback(
    (id, patch) => {
      setState((prev) => {
        const existing = prev.vehicles.find((v) => v.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch };
        const meta = appendActivity(prev, {
          module: 'Fleet',
          type: 'Vehicle',
          title: `Vehicle ${updated.registrationNumber} updated`,
          description: `Status: ${updated.status} · Mileage: ${updated.currentMileage.toLocaleString()} km`,
          targetPath: `/app/fleet/vehicles/${id}`,
          referenceId: id,
        });
        return {
          ...prev,
          ...meta,
          vehicles: prev.vehicles.map((v) => (v.id === id ? updated : v)),
        };
      });
      pushToast({ type: 'success', title: 'Vehicle updated', description: `Saved changes for ${id}.` });
    },
    [appendActivity, pushToast]
  );

  // --- INSPECTIONS ---
  const addInspection: VantageContextValue['addInspection'] = useCallback(
    (inspection) => {
      const id = `INS-${901 + state.inspections.length}`;
      const created: InspectionRecord = { ...inspection, id };
      setState((prev) => {
        const veh = prev.vehicles.find((v) => v.id === inspection.vehicleId);
        const meta = appendActivity(
          prev,
          {
            module: 'Fleet',
            type: 'Inspection',
            title: `Inspection ${id} submitted (${created.result})`,
            description: `${created.type} for ${veh?.registrationNumber || created.vehicleId} by ${created.inspector}.`,
            targetPath: `/app/fleet/vehicles/${created.vehicleId}`,
            referenceId: id,
          },
          true
        );
        return {
          ...prev,
          ...meta,
          inspections: [created, ...prev.inspections],
          vehicles: prev.vehicles.map((v) =>
            v.id === created.vehicleId
              ? {
                  ...v,
                  lastInspectionDate: created.date,
                  currentMileage: Math.max(v.currentMileage, created.mileageAtInspection),
                  status: created.result === 'Failed' ? 'Under Repair' : v.status,
                }
              : v
          ),
        };
      });
      pushToast({
        type: created.result === 'Failed' ? 'warning' : 'success',
        title: `Inspection ${id} recorded`,
        description: `Outcome: ${created.result}. Vehicle profile updated.`,
      });
      return created;
    },
    [appendActivity, pushToast, state.inspections.length]
  );

  // --- PREVENTIVE MAINTENANCE ---
  const addSchedule: VantageContextValue['addSchedule'] = useCallback(
    (schedule) => {
      const id = `PM-${301 + state.schedules.length}`;
      const created: MaintenanceSchedule = { ...schedule, id };
      setState((prev) => {
        const veh = prev.vehicles.find((v) => v.id === created.vehicleId);
        const meta = appendActivity(prev, {
          module: 'Fleet',
          type: 'Maintenance',
          title: `Preventive schedule ${id} created`,
          description: `${created.maintenanceType} for ${veh?.registrationNumber || created.vehicleId} due ${created.dueDate}.`,
          targetPath: '/app/fleet/preventive',
          referenceId: id,
        });
        return { ...prev, ...meta, schedules: [created, ...prev.schedules] };
      });
      pushToast({ type: 'success', title: 'Maintenance schedule created', description: `${id} added.` });
      return created;
    },
    [appendActivity, pushToast, state.schedules.length]
  );

  const updateSchedule: VantageContextValue['updateSchedule'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      pushToast({ type: 'success', title: 'Schedule updated', description: `Saved changes to ${id}.` });
    },
    [pushToast]
  );

  const completeSchedule: VantageContextValue['completeSchedule'] = useCallback(
    (id) => {
      const today = nowDateISO();
      setState((prev) => {
        const sch = prev.schedules.find((s) => s.id === id);
        if (!sch) return prev;
        const veh = prev.vehicles.find((v) => v.id === sch.vehicleId);
        const meta = appendActivity(
          prev,
          {
            module: 'Fleet',
            type: 'Maintenance',
            title: `Preventive maintenance ${id} completed`,
            description: `${sch.maintenanceType} completed for ${veh?.registrationNumber || sch.vehicleId}.`,
            targetPath: '/app/fleet/preventive',
            referenceId: id,
          },
          true
        );
        return {
          ...prev,
          ...meta,
          schedules: prev.schedules.map((s) =>
            s.id === id ? { ...s, status: 'Completed', lastServiceDate: today } : s
          ),
          vehicles: prev.vehicles.map((v) =>
            v.id === sch.vehicleId && v.status === 'Scheduled Maintenance'
              ? { ...v, status: 'Operational' }
              : v
          ),
        };
      });
      pushToast({ type: 'success', title: 'Preventive service marked completed' });
    },
    [appendActivity, pushToast]
  );

  // --- WORK ORDERS ---
  const addWorkOrder: VantageContextValue['addWorkOrder'] = useCallback(
    (wo) => {
      const id = `WO-${701 + state.workOrders.length}`;
      const created: WorkOrder = {
        ...wo,
        id,
        partsUsed: [],
        timeline: [
          {
            id: `WT-${Date.now()}`,
            date: nowReadable(),
            actor: currentUser.name,
            action: 'Corrective work order created',
            note: wo.notes || wo.issueSummary,
            status: wo.status,
          },
        ],
      };
      setState((prev) => {
        const veh = prev.vehicles.find((v) => v.id === wo.vehicleId);
        const meta = appendActivity(
          prev,
          {
            module: 'Fleet',
            type: 'Work Order',
            title: `Work order ${id} created`,
            description: `${created.issueSummary} on ${veh?.registrationNumber || created.vehicleId} (${created.priority}).`,
            targetPath: '/app/fleet/work-orders',
            referenceId: id,
          },
          true
        );
        return {
          ...prev,
          ...meta,
          workOrders: [created, ...prev.workOrders],
          vehicles: prev.vehicles.map((v) =>
            v.id === created.vehicleId && created.status !== 'Closed' && created.status !== 'Completed'
              ? { ...v, status: 'Under Repair' }
              : v
          ),
        };
      });
      pushToast({ type: 'success', title: `Work order ${id} created`, description: created.issueSummary });
      return created;
    },
    [appendActivity, currentUser.name, pushToast, state.workOrders.length]
  );

  const updateWorkOrderStatus: VantageContextValue['updateWorkOrderStatus'] = useCallback(
    (id, status, note, actualCost) => {
      setState((prev) => {
        const wo = prev.workOrders.find((w) => w.id === id);
        if (!wo) return prev;
        const veh = prev.vehicles.find((v) => v.id === wo.vehicleId);
        const entry = {
          id: `WT-${Date.now()}`,
          date: nowReadable(),
          actor: currentUser.name,
          action: `Status changed to ${status}`,
          note: note?.trim() || undefined,
          status,
        };
        const isDone = status === 'Completed' || status === 'Closed';
        const meta = appendActivity(
          prev,
          {
            module: 'Fleet',
            type: 'Work Order',
            title: `Work order ${id} → ${status}`,
            description: `${veh?.registrationNumber || wo.vehicleId}${actualCost ? ` · Actual cost $${actualCost.toLocaleString()}` : ''}`,
            targetPath: '/app/fleet/work-orders',
            referenceId: id,
          },
          isDone
        );
        return {
          ...prev,
          ...meta,
          workOrders: prev.workOrders.map((w) =>
            w.id === id
              ? {
                  ...w,
                  status,
                  actualCost: actualCost !== undefined ? actualCost : w.actualCost,
                  completedDate: isDone ? nowDateISO() : w.completedDate,
                  timeline: [...w.timeline, entry],
                }
              : w
          ),
          vehicles: prev.vehicles.map((v) =>
            v.id === wo.vehicleId && isDone ? { ...v, status: 'Operational' } : v
          ),
        };
      });
      pushToast({ type: 'success', title: `Work order ${id} updated`, description: `New status: ${status}` });
    },
    [appendActivity, currentUser.name, pushToast]
  );

  const addWorkOrderComment: VantageContextValue['addWorkOrderComment'] = useCallback(
    (id, note) => {
      if (!note.trim()) return;
      setState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === id
            ? {
                ...w,
                timeline: [
                  ...w.timeline,
                  {
                    id: `WT-${Date.now()}`,
                    date: nowReadable(),
                    actor: currentUser.name,
                    action: 'Technician note added',
                    note: note.trim(),
                  },
                ],
              }
            : w
        ),
      }));
      pushToast({ type: 'info', title: 'Comment logged to timeline' });
    },
    [currentUser.name, pushToast]
  );

  const updateWorkOrderParts: VantageContextValue['updateWorkOrderParts'] = useCallback(
    (id, part) => {
      setState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === id
            ? {
                ...w,
                partsUsed: [...w.partsUsed, part],
                timeline: [
                  ...w.timeline,
                  {
                    id: `WT-${Date.now()}`,
                    date: nowReadable(),
                    actor: currentUser.name,
                    action: `Part added: ${part.name} (×${part.quantity})`,
                    note: `Unit cost $${part.unitCost}`,
                  },
                ],
              }
            : w
        ),
      }));
      pushToast({ type: 'success', title: 'Part added to work order' });
    },
    [currentUser.name, pushToast]
  );

  // --- TIRES ---
  const addTire: VantageContextValue['addTire'] = useCallback(
    (tire) => {
      const id = `TIR-${501 + state.tires.length}`;
      const created: TireRecord = {
        ...tire,
        id,
        history: [
          {
            id: `TH-${Date.now()}`,
            date: nowDateISO(),
            event: tire.status === 'Installed' ? 'Installed' : 'Registered',
            vehicleId: tire.assignedVehicleId,
            position: tire.position,
            mileage: tire.mileageUsed,
            note: tire.status === 'Installed' ? `Registered and installed on ${tire.assignedVehicleId}` : 'Added to central tire inventory',
          },
        ],
      };
      setState((prev) => ({ ...prev, tires: [created, ...prev.tires] }));
      pushToast({ type: 'success', title: `Tire ${id} registered`, description: `${created.brand} ${created.model}` });
      return created;
    },
    [pushToast, state.tires.length]
  );

  const updateTire: VantageContextValue['updateTire'] = useCallback(
    (id, patch, historyEvent) => {
      setState((prev) => ({
        ...prev,
        tires: prev.tires.map((t) => {
          if (t.id !== id) return t;
          const nextHistory = historyEvent
            ? [
                ...t.history,
                {
                  id: `TH-${Date.now()}`,
                  date: nowDateISO(),
                  event: historyEvent.event,
                  vehicleId: historyEvent.vehicleId,
                  position: historyEvent.position,
                  mileage: patch.mileageUsed ?? t.mileageUsed,
                  note: historyEvent.note,
                },
              ]
            : t.history;
          return { ...t, ...patch, history: nextHistory };
        }),
      }));
      pushToast({ type: 'success', title: `Tire ${id} updated` });
    },
    [pushToast]
  );

  // --- SUPPLIERS ---
  const addSupplier: VantageContextValue['addSupplier'] = useCallback(
    (sup) => {
      const id = `SUP-${String(state.suppliers.length + 1).padStart(2, '0')}`;
      const created: Supplier = { ...sup, id };
      setState((prev) => ({ ...prev, suppliers: [created, ...prev.suppliers] }));
      pushToast({ type: 'success', title: 'Supplier added', description: created.name });
      return created;
    },
    [pushToast, state.suppliers.length]
  );

  const updateSupplier: VantageContextValue['updateSupplier'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      pushToast({ type: 'success', title: 'Supplier updated' });
    },
    [pushToast]
  );

  // --- SHARED CATALOGS ---
  const addCatalogItem: VantageContextValue['addCatalogItem'] = useCallback(
    (item) => {
      const id = `CAT-${state.catalogs.length + 10}`;
      const created: CatalogItem = { ...item, id, updatedAt: nowDateISO() };
      setState((prev) => {
        const meta = appendActivity(
          prev,
          {
            module: 'Platform',
            type: 'Catalog',
            title: `Catalog entry added: ${created.name}`,
            description: `Added to ${created.catalogKey} (${created.code}). Immediately available in forms & filters.`,
            targetPath: '/app/catalogs',
            referenceId: id,
          },
          true
        );
        return { ...prev, ...meta, catalogs: [created, ...prev.catalogs] };
      });
      pushToast({
        type: 'success',
        title: 'Shared catalog entry added',
        description: `"${created.name}" is now live across both modules.`,
      });
      return created;
    },
    [appendActivity, pushToast, state.catalogs.length]
  );

  const updateCatalogItem: VantageContextValue['updateCatalogItem'] = useCallback(
    (id, patch) => {
      setState((prev) => {
        const existing = prev.catalogs.find((c) => c.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch, updatedAt: nowDateISO() };
        const meta = appendActivity(prev, {
          module: 'Platform',
          type: 'Catalog',
          title: `Shared catalog updated: ${updated.name}`,
          description: `Status: ${updated.enabled ? 'Enabled' : 'Disabled'} · Code: ${updated.code}`,
          targetPath: '/app/catalogs',
          referenceId: id,
        });
        return {
          ...prev,
          ...meta,
          catalogs: prev.catalogs.map((c) => (c.id === id ? updated : c)),
        };
      });
      pushToast({
        type: 'success',
        title: 'Catalog updated',
        description: 'Changes propagated to dependent forms and filters.',
      });
    },
    [appendActivity, pushToast]
  );

  const getCatalogOptions = useCallback(
    (key: CatalogKey) =>
      state.catalogs
        .filter((c) => c.catalogKey === key && c.enabled)
        .map((c) => c.name),
    [state.catalogs]
  );

  const value: VantageContextValue = {
    ...state,
    currentUser,
    toasts,
    dismissToast,
    pushToast,
    switchRole,
    updateSettings,
    resetDemoData,
    markNotificationRead,
    markAllNotificationsRead,
    addEmployee,
    updateEmployee,
    addRoute,
    updateRoute,
    addTrip,
    saveRule,
    addBatch,
    updateBatchStatus,
    addBatchComment,
    addVehicle,
    updateVehicle,
    addInspection,
    addSchedule,
    updateSchedule,
    completeSchedule,
    addWorkOrder,
    updateWorkOrderStatus,
    addWorkOrderComment,
    updateWorkOrderParts,
    addTire,
    updateTire,
    addSupplier,
    updateSupplier,
    addCatalogItem,
    updateCatalogItem,
    getCatalogOptions,
  };

  return <VantageContext.Provider value={value}>{children}</VantageContext.Provider>;
};

export function useVantage(): VantageContextValue {
  const ctx = useContext(VantageContext);
  if (!ctx) throw new Error('useVantage must be used inside VantageProvider');
  return ctx;
}
