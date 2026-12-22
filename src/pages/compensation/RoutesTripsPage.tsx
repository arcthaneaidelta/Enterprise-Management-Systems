import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Route as RouteIcon, Truck } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { RouteRecord, TripRecord } from '../../types';
import { formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs } from '../../components/ui/Tabs';
import { ColumnDef, DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Drawer } from '../../components/ui/Drawer';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/ui/FormFields';

export const RoutesTripsPage: React.FC = () => {
  const { settings, routes, trips, employees, vehicles, addRoute, updateRoute, addTrip } =
    useVantage();

  const [tab, setTab] = useState('routes');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRoute, setSelectedRoute] = useState<RouteRecord | null>(null);

  // Route modal
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteRecord | null>(null);
  const [routeForm, setRouteForm] = useState({
    name: '',
    origin: '',
    destination: '',
    distanceKm: 250,
    status: 'Active' as RouteRecord['status'],
    compensationRelevance: 'High — Distance & Trip' as RouteRecord['compensationRelevance'],
    assignedEmployeeIds: [] as string[],
    notes: '',
  });

  // Trip modal
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [tripForm, setTripForm] = useState({
    employeeId: employees[0]?.id || '',
    routeId: routes[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    distanceKm: routes[0]?.distanceKm || 300,
    category: 'Linehaul' as TripRecord['category'],
    status: 'Verified' as TripRecord['status'],
    vehicleId: vehicles[0]?.id || '',
  });

  const filteredRoutes = useMemo(
    () =>
      statusFilter === 'All'
        ? routes
        : routes.filter((r) => r.status === statusFilter),
    [routes, statusFilter]
  );

  const openCreateRoute = () => {
    setEditingRoute(null);
    setRouteForm({
      name: '',
      origin: '',
      destination: '',
      distanceKm: 280,
      status: 'Active',
      compensationRelevance: 'High — Distance & Trip',
      assignedEmployeeIds: [],
      notes: '',
    });
    setRouteModalOpen(true);
  };

  const openEditRoute = (r: RouteRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingRoute(r);
    setRouteForm({
      name: r.name,
      origin: r.origin,
      destination: r.destination,
      distanceKm: r.distanceKm,
      status: r.status,
      compensationRelevance: r.compensationRelevance,
      assignedEmployeeIds: r.assignedEmployeeIds,
      notes: r.notes,
    });
    setRouteModalOpen(true);
  };

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeForm.name.trim() || !routeForm.origin.trim() || !routeForm.destination.trim()) return;
    if (editingRoute) {
      updateRoute(editingRoute.id, {
        ...routeForm,
        distanceKm: Number(routeForm.distanceKm),
      });
    } else {
      addRoute({
        ...routeForm,
        distanceKm: Number(routeForm.distanceKm),
      });
    }
    setRouteModalOpen(false);
  };

  const handleSaveTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripForm.employeeId || !tripForm.routeId) return;
    addTrip({
      employeeId: tripForm.employeeId,
      routeId: tripForm.routeId,
      date: tripForm.date,
      distanceKm: Number(tripForm.distanceKm),
      category: tripForm.category,
      status: tripForm.status,
      vehicleId: tripForm.vehicleId || undefined,
    });
    setTripModalOpen(false);
  };

  const toggleEmployeeAssignment = (empId: string) => {
    setRouteForm((prev) => ({
      ...prev,
      assignedEmployeeIds: prev.assignedEmployeeIds.includes(empId)
        ? prev.assignedEmployeeIds.filter((id) => id !== empId)
        : [...prev.assignedEmployeeIds, empId],
    }));
  };

  const routeColumns: ColumnDef<RouteRecord>[] = [
    {
      key: 'id',
      header: 'Route ID',
      sortable: true,
      render: (r) => <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{r.id}</span>,
    },
    {
      key: 'name',
      header: 'Route Name',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-[#29343A]">{r.name}</p>
          <p className="text-[11px] text-[#667F8A]">
            {r.origin} → {r.destination}
          </p>
        </div>
      ),
    },
    {
      key: 'assignedEmployeeIds',
      header: 'Assigned Staff',
      align: 'center',
      sortable: true,
      sortValue: (r) => r.assignedEmployeeIds.length,
      render: (r) => <span className="tabular-nums font-medium">{r.assignedEmployeeIds.length}</span>,
    },
    {
      key: 'tripCount',
      header: 'Trip Count',
      align: 'right',
      sortable: true,
      render: (r) => <span className="tabular-nums font-semibold">{r.tripCount}</span>,
    },
    {
      key: 'distanceKm',
      header: 'Distance',
      align: 'right',
      sortable: true,
      render: (r) => (
        <span className="tabular-nums text-[#3E515B]">
          {r.distanceKm} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'compensationRelevance',
      header: 'Compensation Relevance',
      hideOnMobile: true,
      render: (r) => <span className="text-[12px] text-[#667F8A]">{r.compensationRelevance}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'edit',
      header: '',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => openEditRoute(r, e)}
          className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
          title="Edit route"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  const tripColumns: ColumnDef<TripRecord>[] = [
    {
      key: 'id',
      header: 'Trip Reference',
      sortable: true,
      render: (t) => <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{t.id}</span>,
    },
    {
      key: 'employeeId',
      header: 'Employee',
      sortable: true,
      render: (t) => {
        const emp = employees.find((e) => e.id === t.employeeId);
        return <span className="font-medium text-[#29343A]">{emp?.fullName || t.employeeId}</span>;
      },
    },
    {
      key: 'routeId',
      header: 'Route',
      sortable: true,
      render: (t) => {
        const rt = routes.find((r) => r.id === t.routeId);
        return <span className="text-[#3E515B]">{rt?.name || t.routeId}</span>;
      },
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (t) => <span className="text-[#667F8A]">{formatDate(t.date)}</span>,
    },
    {
      key: 'distanceKm',
      header: 'Distance',
      align: 'right',
      sortable: true,
      render: (t) => (
        <span className="tabular-nums font-medium">
          {t.distanceKm.toLocaleString()} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Trip Category',
      hideOnMobile: true,
      render: (t) => <span className="text-[12px] text-[#667F8A]">{t.category}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (t) => <StatusBadge status={t.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Operational Inputs"
        title="Routes & Trips"
        description="Manage corridor definitions and manually recorded operational trip logs used as inputs for distance-based, per-trip, and hybrid compensation."
        actions={
          <>
            <PrimaryButton variant="secondary" onClick={openCreateRoute}>
              <RouteIcon className="h-4 w-4" />
              Create Route
            </PrimaryButton>
            <PrimaryButton onClick={() => setTripModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Log Operational Trip
            </PrimaryButton>
          </>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        layoutId="routes-trips-tabs"
        tabs={[
          { id: 'routes', label: 'Corridor Routes', count: routes.length },
          { id: 'trips', label: 'Operational Trip Log', count: trips.length },
        ]}
      />

      {tab === 'routes' ? (
        <DataTable
          data={filteredRoutes}
          columns={routeColumns}
          rowKey={(r) => r.id}
          onRowClick={(r) => setSelectedRoute(r)}
          searchPlaceholder="Search routes by ID, corridor name, origin, or destination..."
          searchFilter={(r, q) =>
            r.name.toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q) ||
            r.origin.toLowerCase().includes(q) ||
            r.destination.toLowerCase().includes(q)
          }
          toolbarExtra={
            <SelectInput
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-40 py-1.5 text-[12px]"
              aria-label="Filter routes by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Seasonal">Seasonal</option>
              <option value="Under Review">Under Review</option>
            </SelectInput>
          }
        />
      ) : (
        <DataTable
          data={trips}
          columns={tripColumns}
          rowKey={(t) => t.id}
          searchPlaceholder="Search trips by reference, employee, route, or category..."
          searchFilter={(t, q) => {
            const emp = employees.find((e) => e.id === t.employeeId)?.fullName || '';
            const rt = routes.find((r) => r.id === t.routeId)?.name || '';
            return (
              t.id.toLowerCase().includes(q) ||
              emp.toLowerCase().includes(q) ||
              rt.toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q)
            );
          }}
        />
      )}

      {/* Route Detail Drawer */}
      <Drawer
        open={!!selectedRoute}
        onClose={() => setSelectedRoute(null)}
        title={selectedRoute ? `${selectedRoute.name} (${selectedRoute.id})` : ''}
        subtitle={
          selectedRoute ? `${selectedRoute.origin} → ${selectedRoute.destination}` : ''
        }
      >
        {selectedRoute && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Distance</p>
                <p className="mt-1 text-[18px] font-semibold tabular-nums text-[#29343A]">
                  {selectedRoute.distanceKm} km
                </p>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Trips</p>
                <p className="mt-1 text-[18px] font-semibold tabular-nums text-[#29343A]">
                  {selectedRoute.tripCount}
                </p>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Status</p>
                <div className="mt-1.5">
                  <StatusBadge status={selectedRoute.status} />
                </div>
              </div>
            </div>

            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                Operational Notes
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#3E515B]">
                {selectedRoute.notes}
              </p>
            </div>

            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                Assigned Employees ({selectedRoute.assignedEmployeeIds.length})
              </p>
              <div className="mt-2.5 divide-y divide-[#E4E2DC] rounded-md border border-[#E4E2DC]">
                {selectedRoute.assignedEmployeeIds.map((empId) => {
                  const emp = employees.find((e) => e.id === empId);
                  return (
                    <div key={empId} className="flex items-center justify-between px-3.5 py-2.5 text-[13px]">
                      <div>
                        <p className="font-medium text-[#29343A]">{emp?.fullName || empId}</p>
                        <p className="text-[11px] text-[#667F8A]">{emp?.position}</p>
                      </div>
                      <span className="font-ui text-[11px] text-[#929995]">
                        {emp?.compensationType}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                Recent Trips on Corridor
              </p>
              <div className="mt-2.5 space-y-2">
                {trips
                  .filter((t) => t.routeId === selectedRoute.id)
                  .slice(0, 6)
                  .map((t) => {
                    const emp = employees.find((e) => e.id === t.employeeId);
                    return (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded border border-[#E4E2DC] bg-[#F5F3EE]/50 px-3 py-2 text-[12px]"
                      >
                        <div>
                          <span className="font-semibold text-[#29343A]">{t.id}</span>
                          <span className="ml-2 text-[#667F8A]">{emp?.fullName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums text-[#3E515B]">{t.distanceKm} km</span>
                          <StatusBadge status={t.status} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create / Edit Route Modal */}
      <Modal
        open={routeModalOpen}
        onClose={() => setRouteModalOpen(false)}
        title={editingRoute ? `Edit Route · ${editingRoute.id}` : 'Create Operational Route'}
        size="lg"
      >
        <form onSubmit={handleSaveRoute} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Route Name" required>
              <TextInput
                required
                value={routeForm.name}
                onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
                placeholder="e.g. Southern Gulf Express"
              />
            </FieldWrapper>
            <FieldWrapper label="Standard Distance (km)" required>
              <TextInput
                required
                type="number"
                value={routeForm.distanceKm}
                onChange={(e) =>
                  setRouteForm({ ...routeForm, distanceKm: Number(e.target.value) })
                }
              />
            </FieldWrapper>
            <FieldWrapper label="Origin Terminal" required>
              <TextInput
                required
                value={routeForm.origin}
                onChange={(e) => setRouteForm({ ...routeForm, origin: e.target.value })}
                placeholder="Dallas Freight Hub"
              />
            </FieldWrapper>
            <FieldWrapper label="Destination Terminal" required>
              <TextInput
                required
                value={routeForm.destination}
                onChange={(e) => setRouteForm({ ...routeForm, destination: e.target.value })}
                placeholder="Houston Port Terminal"
              />
            </FieldWrapper>
            <FieldWrapper label="Status">
              <SelectInput
                value={routeForm.status}
                onChange={(e) =>
                  setRouteForm({ ...routeForm, status: e.target.value as RouteRecord['status'] })
                }
              >
                <option value="Active">Active</option>
                <option value="Seasonal">Seasonal</option>
                <option value="Under Review">Under Review</option>
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Compensation Relevance">
              <SelectInput
                value={routeForm.compensationRelevance}
                onChange={(e) =>
                  setRouteForm({
                    ...routeForm,
                    compensationRelevance: e.target.value as RouteRecord['compensationRelevance'],
                  })
                }
              >
                <option value="High — Distance & Trip">High — Distance &amp; Trip</option>
                <option value="Standard — Per Trip">Standard — Per Trip</option>
                <option value="Hybrid Incentive">Hybrid Incentive</option>
                <option value="Fixed Corridor">Fixed Corridor</option>
              </SelectInput>
            </FieldWrapper>
          </div>

          <FieldWrapper label="Assign Employees">
            <div className="grid max-h-36 grid-cols-1 gap-1.5 overflow-y-auto rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/50 p-2.5 sm:grid-cols-2">
              {employees.map((emp) => (
                <label
                  key={emp.id}
                  className="flex items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-[#FCFBF8]"
                >
                  <input
                    type="checkbox"
                    checked={routeForm.assignedEmployeeIds.includes(emp.id)}
                    onChange={() => toggleEmployeeAssignment(emp.id)}
                    className="accent-[#3E515B]"
                  />
                  <span className="truncate text-[#29343A]">{emp.fullName}</span>
                </label>
              ))}
            </div>
          </FieldWrapper>

          <FieldWrapper label="Corridor Notes">
            <TextAreaInput
              value={routeForm.notes}
              onChange={(e) => setRouteForm({ ...routeForm, notes: e.target.value })}
            />
          </FieldWrapper>

          <div className="flex justify-end gap-2.5 pt-2">
            <PrimaryButton type="button" variant="secondary" onClick={() => setRouteModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editingRoute ? 'Save Route' : 'Create Route'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Log Trip Modal */}
      <Modal
        open={tripModalOpen}
        onClose={() => setTripModalOpen(false)}
        title="Record Operational Trip"
        subtitle="Manual trip entry available immediately to compensation batch calculations."
        size="md"
      >
        <form onSubmit={handleSaveTrip} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Employee" required>
              <SelectInput
                value={tripForm.employeeId}
                onChange={(e) => setTripForm({ ...tripForm, employeeId: e.target.value })}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullName} ({emp.id})
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Corridor Route" required>
              <SelectInput
                value={tripForm.routeId}
                onChange={(e) => {
                  const rt = routes.find((r) => r.id === e.target.value);
                  setTripForm({
                    ...tripForm,
                    routeId: e.target.value,
                    distanceKm: rt?.distanceKm ?? tripForm.distanceKm,
                  });
                }}
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — {r.name}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Trip Date" required>
              <TextInput
                type="date"
                required
                value={tripForm.date}
                onChange={(e) => setTripForm({ ...tripForm, date: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Recorded Distance (km)" required>
              <TextInput
                type="number"
                required
                value={tripForm.distanceKm}
                onChange={(e) =>
                  setTripForm({ ...tripForm, distanceKm: Number(e.target.value) })
                }
              />
            </FieldWrapper>
            <FieldWrapper label="Trip Category">
              <SelectInput
                value={tripForm.category}
                onChange={(e) =>
                  setTripForm({ ...tripForm, category: e.target.value as TripRecord['category'] })
                }
              >
                {['Linehaul', 'Regional Distribution', 'Express Shuttle', 'Cross-Dock Transfer', 'Port Drayage'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Associated Vehicle (Optional)">
              <SelectInput
                value={tripForm.vehicleId}
                onChange={(e) => setTripForm({ ...tripForm, vehicleId: e.target.value })}
              >
                <option value="">Not specified</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} ({v.make} {v.model})
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
          </div>
          <div className="flex items-center justify-between border-t border-[#E4E2DC] pt-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#929995]">
              <Truck className="h-3.5 w-3.5" />
              Linked to Fleet vehicle catalog
            </span>
            <div className="flex gap-2.5">
              <PrimaryButton type="button" variant="secondary" onClick={() => setTripModalOpen(false)}>
                Cancel
              </PrimaryButton>
              <PrimaryButton type="submit">Log Trip</PrimaryButton>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
