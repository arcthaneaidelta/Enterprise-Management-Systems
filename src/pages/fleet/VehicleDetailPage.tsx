import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardCheck,
  Gauge,
  MapPin,
  User,
  Wrench,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { VehicleOperationalStatus } from '../../types';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Tabs } from '../../components/ui/Tabs';
import { PrimaryButton, SelectInput } from '../../components/ui/FormFields';

export const VehicleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    settings,
    vehicles,
    employees,
    inspections,
    schedules,
    workOrders,
    tires,
    suppliers,
    usageLogs,
    updateVehicle,
  } = useVantage();

  const [tab, setTab] = useState('overview');

  const vehicle = vehicles.find((v) => v.id === id);

  const driver = useMemo(
    () => employees.find((e) => e.id === vehicle?.assignedDriverId),
    [employees, vehicle]
  );
  const vehInspections = useMemo(
    () => inspections.filter((i) => i.vehicleId === vehicle?.id),
    [inspections, vehicle]
  );
  const vehSchedules = useMemo(
    () => schedules.filter((s) => s.vehicleId === vehicle?.id),
    [schedules, vehicle]
  );
  const vehWorkOrders = useMemo(
    () => workOrders.filter((w) => w.vehicleId === vehicle?.id),
    [workOrders, vehicle]
  );
  const vehTires = useMemo(
    () => tires.filter((t) => t.assignedVehicleId === vehicle?.id),
    [tires, vehicle]
  );
  const vehUsage = useMemo(
    () => usageLogs.filter((u) => u.vehicleId === vehicle?.id),
    [usageLogs, vehicle]
  );

  if (!vehicle) {
    return (
      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-10 text-center">
        <p className="text-[16px] font-semibold text-[#29343A]">Vehicle record not found</p>
        <div className="mt-4">
          <PrimaryButton onClick={() => navigate('/app/fleet/vehicles')}>
            Return to Vehicle Directory
          </PrimaryButton>
        </div>
      </div>
    );
  }

  const totalCost =
    vehWorkOrders.reduce((s, w) => s + (w.actualCost ?? w.estimatedCost), 0) +
    vehSchedules.filter((s) => s.status === 'Completed').reduce((s, sc) => s + sc.estimatedCost, 0);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/app/fleet/vehicles')}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Vehicle Directory
      </button>

      {/* Editorial Vehicle Visual Header Panel */}
      <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[220px] bg-[#29343A] lg:col-span-4">
            <img
              src={vehicle.imageUrl}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E272C]/70 via-transparent to-transparent" />
            <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[#FCFBF8]">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em]">
                {vehicle.id}
              </span>
              <span className="rounded bg-[#FCFBF8]/18 px-2 py-0.5 font-ui text-[11px] backdrop-blur-xs">
                {vehicle.fuelType}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] font-semibold text-[#29343A]">
                    {vehicle.registrationNumber}
                  </h1>
                  <StatusBadge status={vehicle.status} size="md" />
                </div>
                <p className="mt-1 text-[15px] text-[#3E515B]">
                  {vehicle.year} {vehicle.make} {vehicle.model} · {vehicle.category}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] text-[#667F8A]">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-[#929995]" />
                    {vehicle.currentMileage.toLocaleString()} {settings.distanceUnit}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#929995]" />
                    {vehicle.depotLocation}
                  </span>
                  {driver && (
                    <button
                      type="button"
                      onClick={() => navigate(`/app/compensation/employees/${driver.id}`)}
                      className="inline-flex items-center gap-1.5 text-[#3E515B] underline decoration-[#D9CBB8] underline-offset-4 hover:text-[#B77D69]"
                    >
                      <User className="h-3.5 w-3.5" />
                      {driver.fullName}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SelectInput
                  value={vehicle.status}
                  onChange={(e) =>
                    updateVehicle(vehicle.id, {
                      status: e.target.value as VehicleOperationalStatus,
                    })
                  }
                  className="w-44"
                  aria-label="Update vehicle status"
                >
                  {['Operational', 'Scheduled Maintenance', 'Under Repair', 'Out of Service'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </SelectInput>
                <PrimaryButton
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/app/fleet/inspections?vehicle=${vehicle.id}`)}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Inspect
                </PrimaryButton>
                <PrimaryButton
                  size="sm"
                  variant="terracotta"
                  onClick={() => navigate(`/app/fleet/work-orders?vehicle=${vehicle.id}`)}
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Work Order
                </PrimaryButton>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E4E2DC] pt-4 sm:grid-cols-4">
              <div>
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Department</p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#29343A]">{vehicle.assignedDepartment}</p>
              </div>
              <div>
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Last Inspection</p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#29343A]">{formatDate(vehicle.lastInspectionDate)}</p>
              </div>
              <div>
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Next Service</p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#29343A]">{formatDate(vehicle.nextMaintenanceDate)}</p>
              </div>
              <div>
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Cumulative Spend</p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#B77D69]">
                  {formatCurrency(totalCost, settings.currency)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Overview | Maintenance | Inspections | Tires | Costs | History */}
      <Tabs
        activeTab={tab}
        onChange={setTab}
        layoutId="vehicle-detail-tabs"
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'maintenance', label: 'Maintenance', count: vehWorkOrders.length + vehSchedules.length },
          { id: 'inspections', label: 'Inspections', count: vehInspections.length },
          { id: 'tires', label: 'Tires', count: vehTires.length },
          { id: 'costs', label: 'Costs' },
          { id: 'history', label: 'History', count: vehUsage.length },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
            <h2 className="text-[15px] font-semibold text-[#29343A]">
              Registration &amp; Specifications
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2">
              {[
                ['Vehicle ID', vehicle.id],
                ['Registration Plate', vehicle.registrationNumber],
                ['VIN', vehicle.vin],
                ['Make & Model', `${vehicle.make} ${vehicle.model}`],
                ['Model Year', String(vehicle.year)],
                ['Vehicle Category', vehicle.category],
                ['Powertrain / Fuel', vehicle.fuelType],
                ['Acquisition Date', formatDate(vehicle.purchaseDate)],
                ['Home Depot', vehicle.depotLocation],
                ['Assigned Department', vehicle.assignedDepartment],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-[#E4E2DC]/60 pb-2.5">
                  <dt className="font-ui text-[11px] uppercase tracking-wider text-[#929995]">{k}</dt>
                  <dd className="mt-1 font-medium text-[#29343A]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <h3 className="text-[14px] font-semibold text-[#29343A]">Maintenance Summary</h3>
              <div className="mt-3 space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#667F8A]">Open Work Orders</span>
                  <span className="font-semibold tabular-nums">
                    {vehWorkOrders.filter((w) => w.status !== 'Closed' && w.status !== 'Completed').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667F8A]">Active Preventive Schedules</span>
                  <span className="font-semibold tabular-nums">
                    {vehSchedules.filter((s) => s.status !== 'Completed').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667F8A]">Mounted Tracked Tires</span>
                  <span className="font-semibold tabular-nums">{vehTires.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667F8A]">Logged Inspections</span>
                  <span className="font-semibold tabular-nums">{vehInspections.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
            <div className="border-b border-[#E4E2DC] px-5 py-3.5">
              <h2 className="text-[14px] font-semibold text-[#29343A]">
                Corrective Work Orders ({vehWorkOrders.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E4E2DC]">
              {vehWorkOrders.map((wo) => {
                const sup = suppliers.find((s) => s.id === wo.workshopId);
                return (
                  <div key={wo.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                    <div>
                      <p className="text-[13px] font-semibold text-[#29343A]">
                        {wo.id} — {wo.issueSummary}
                      </p>
                      <p className="text-[12px] text-[#667F8A]">
                        {wo.issueCategory} · Workshop: {sup?.name || wo.workshopId} · Logged {formatDate(wo.createdDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-ui text-[13px] font-semibold tabular-nums">
                        {formatCurrency(wo.actualCost ?? wo.estimatedCost, settings.currency)}
                      </span>
                      <StatusBadge status={wo.status} />
                    </div>
                  </div>
                );
              })}
              {vehWorkOrders.length === 0 && (
                <p className="px-5 py-8 text-center text-[13px] text-[#929995]">
                  No corrective work orders logged for this vehicle.
                </p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
            <div className="border-b border-[#E4E2DC] px-5 py-3.5">
              <h2 className="text-[14px] font-semibold text-[#29343A]">
                Preventive Maintenance Schedules ({vehSchedules.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E4E2DC]">
              {vehSchedules.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="text-[13px] font-semibold text-[#29343A]">{s.maintenanceType}</p>
                    <p className="text-[12px] text-[#667F8A]">
                      {s.triggerType} · Due {formatDate(s.dueDate)} or {s.dueMileage.toLocaleString()} km
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))}
              {vehSchedules.length === 0 && (
                <p className="px-5 py-8 text-center text-[13px] text-[#929995]">
                  No preventive schedules assigned yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'inspections' && (
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
          <div className="divide-y divide-[#E4E2DC]">
            {vehInspections.map((ins) => (
              <div key={ins.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-semibold text-[#29343A]">
                      {ins.id} · {ins.type}
                    </p>
                    <p className="text-[12px] text-[#667F8A]">
                      {formatDate(ins.date)} · Inspector: {ins.inspector} · Odometer:{' '}
                      {ins.mileageAtInspection.toLocaleString()} km
                    </p>
                  </div>
                  <StatusBadge status={ins.result} size="md" />
                </div>
                <p className="mt-2.5 text-[13px] text-[#3E515B]">{ins.notes}</p>
                {ins.checklist.some((c) => c.status === 'Failed' || c.status === 'Attention Required') && (
                  <div className="mt-3 space-y-1.5 rounded-md border border-[#DFC4BA] bg-[#F4EAE6]/60 p-3 text-[12px]">
                    {ins.checklist
                      .filter((c) => c.status === 'Failed' || c.status === 'Attention Required')
                      .map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#29343A]">
                            [{item.category}] {item.label}
                            {item.note ? ` — ${item.note}` : ''}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
            {vehInspections.length === 0 && (
              <p className="p-8 text-center text-[13px] text-[#929995]">
                No inspections logged for this vehicle yet.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === 'tires' && (
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                  <th className="px-4 py-2.5">Tire ID / Serial</th>
                  <th className="px-4 py-2.5">Brand &amp; Model</th>
                  <th className="px-4 py-2.5">Axle Position</th>
                  <th className="px-4 py-2.5 text-right">Tread Depth</th>
                  <th className="px-4 py-2.5 text-right">Mileage</th>
                  <th className="px-4 py-2.5">Condition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {vehTires.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-ui text-[12px] font-semibold text-[#3E515B]">
                      {t.id} <span className="font-normal text-[#929995]">({t.serialNumber})</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#29343A]">
                      {t.brand} {t.model} ({t.size})
                    </td>
                    <td className="px-4 py-3 text-[#667F8A]">{t.position || '—'}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.treadDepthMm.toFixed(1)} mm</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.mileageUsed.toLocaleString()} km</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.condition} />
                    </td>
                  </tr>
                ))}
                {vehTires.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#929995]">
                      No serialized tires currently assigned to this vehicle.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'costs' && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4">
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Work Orders Total</p>
              <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#29343A]">
                {formatCurrency(
                  vehWorkOrders.reduce((s, w) => s + (w.actualCost ?? w.estimatedCost), 0),
                  settings.currency
                )}
              </p>
            </div>
            <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4">
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Tire Asset Value</p>
              <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#29343A]">
                {formatCurrency(
                  vehTires.reduce((s, t) => s + t.purchaseCost, 0),
                  settings.currency
                )}
              </p>
            </div>
            <div className="rounded-md border border-[#3E515B] bg-[#3E515B] p-4 text-[#FCFBF8]">
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#D9CBB8]">Cost / 1,000 km</p>
              <p className="mt-1 text-[22px] font-semibold tabular-nums">
                {formatCurrency(
                  (totalCost / Math.max(1, vehicle.currentMileage)) * 1000,
                  settings.currency
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
          <div className="border-b border-[#E4E2DC] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#29343A]">
              Vehicle Usage &amp; Odometer Log
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Driver</th>
                  <th className="px-4 py-2.5">Usage Category</th>
                  <th className="px-4 py-2.5 text-right">Start Odometer</th>
                  <th className="px-4 py-2.5 text-right">End Odometer</th>
                  <th className="px-4 py-2.5 text-right">Distance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {vehUsage.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 text-[#667F8A]">{formatDate(u.date)}</td>
                    <td className="px-4 py-3 font-medium text-[#29343A]">{u.driverName}</td>
                    <td className="px-4 py-3 text-[#667F8A]">{u.usageCategory}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{u.startMileage.toLocaleString()} km</td>
                    <td className="px-4 py-3 text-right tabular-nums">{u.endMileage.toLocaleString()} km</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#3E515B]">
                      +{u.distanceKm.toLocaleString()} km
                    </td>
                  </tr>
                ))}
                {vehUsage.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#929995]">
                      No odometer logs recorded in the current window.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
