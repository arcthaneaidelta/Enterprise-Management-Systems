import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  Mail,
  MapPin,
  Phone,
  Route as RouteIcon,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { EmploymentStatus } from '../../types';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Tabs } from '../../components/ui/Tabs';
import { PrimaryButton, SelectInput } from '../../components/ui/FormFields';
import { ActivityTimeline } from '../../components/ui/ActivityTimeline';

export const EmployeeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    settings,
    employees,
    routes,
    trips,
    batches,
    rules,
    activities,
    updateEmployee,
  } = useVantage();

  const [tab, setTab] = useState('overview');

  const employee = employees.find((e) => e.id === id);

  const route = useMemo(
    () => routes.find((r) => r.id === employee?.assignedRouteId),
    [routes, employee]
  );

  const employeeTrips = useMemo(
    () => trips.filter((t) => t.employeeId === employee?.id),
    [trips, employee]
  );

  const historicalPayouts = useMemo(() => {
    if (!employee) return [];
    return batches
      .map((b) => {
        const item = b.items.find((i) => i.employeeId === employee.id);
        return item ? { batch: b, item } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [batches, employee]);

  const matchingRule = useMemo(
    () => rules.find((r) => r.compensationType === employee?.compensationType),
    [rules, employee]
  );

  const relatedActivities = useMemo(
    () =>
      activities.filter(
        (a) =>
          a.referenceId === employee?.id ||
          (employee && a.description.includes(employee.fullName))
      ),
    [activities, employee]
  );

  if (!employee) {
    return (
      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-10 text-center">
        <p className="text-[16px] font-semibold text-[#29343A]">Employee record not found</p>
        <div className="mt-4">
          <PrimaryButton onClick={() => navigate('/app/compensation/employees')}>
            Return to Employee Directory
          </PrimaryButton>
        </div>
      </div>
    );
  }

  const totalTripKm = employeeTrips.reduce((s, t) => s + t.distanceKm, 0);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/app/compensation/employees')}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Employee Directory
      </button>

      {/* Profile Hero Header */}
      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-[#3E515B] text-[18px] font-semibold text-[#FCFBF8]">
              {employee.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-semibold text-[#29343A]">
                  {employee.fullName}
                </h1>
                <StatusBadge status={employee.status} size="md" />
                <span className="font-ui text-[12px] text-[#929995]">
                  {employee.id} · {employee.employeeCode}
                </span>
              </div>
              <p className="mt-1 text-[14px] text-[#667F8A]">
                {employee.position} · {employee.department}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[12px] text-[#667F8A]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#929995]" />
                  {employee.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#929995]" />
                  {employee.phone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#929995]" />
                  {employee.location}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SelectInput
              value={employee.status}
              onChange={(e) =>
                updateEmployee(employee.id, {
                  status: e.target.value as EmploymentStatus,
                })
              }
              className="w-36"
              aria-label="Update employee status"
            >
              {['Active', 'On Leave', 'Probation', 'Inactive'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <PrimaryButton
              variant="terracotta"
              onClick={() => navigate('/app/compensation/calculate')}
            >
              <Calculator className="h-4 w-4" />
              Include in Batch
            </PrimaryButton>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        activeTab={tab}
        onChange={setTab}
        layoutId="employee-detail-tabs"
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'compensation', label: 'Compensation', count: historicalPayouts.length },
          { id: 'trips', label: 'Trips', count: employeeTrips.length },
          { id: 'history', label: 'History', count: relatedActivities.length },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Employment &amp; Identification
              </h2>
              <dl className="mt-4 grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2">
                {[
                  ['Employee ID', employee.id],
                  ['Internal Code', employee.employeeCode],
                  ['Department', employee.department],
                  ['Category', employee.category],
                  ['Position', employee.position],
                  ['Joining Date', formatDate(employee.joiningDate)],
                  ['Base Location', employee.location],
                  ['Employment Status', employee.status],
                ].map(([label, val]) => (
                  <div key={label} className="border-b border-[#E4E2DC]/60 pb-2.5">
                    <dt className="font-ui text-[11px] uppercase tracking-wider text-[#929995]">
                      {label}
                    </dt>
                    <dd className="mt-1 font-medium text-[#29343A]">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#29343A]">
                  Assigned Operational Route
                </h2>
                <RouteIcon className="h-4 w-4 text-[#B77D69]" />
              </div>
              {route ? (
                <div className="mt-4 rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] font-semibold text-[#29343A]">
                      {route.name} ({route.id})
                    </p>
                    <StatusBadge status={route.status} />
                  </div>
                  <p className="mt-1 text-[13px] text-[#667F8A]">
                    {route.origin} → {route.destination} · {route.distanceKm} km per trip
                  </p>
                  <p className="mt-2 text-[12px] text-[#3E515B]">{route.notes}</p>
                </div>
              ) : (
                <p className="mt-3 text-[13px] text-[#929995]">No primary corridor assigned.</p>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-[#3E515B] bg-[#3E515B] p-6 text-[#FCFBF8]">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9CBB8]">
                Compensation Configuration
              </span>
              <p className="mt-2 text-[28px] font-semibold tabular-nums">
                {formatCurrency(employee.lastCalculatedAmount, settings.currency)}
              </p>
              <p className="text-[12px] text-[#E7ECEB]/80">
                Last calculated gross ({formatDate(employee.lastCalculationDate)})
              </p>

              <div className="mt-5 space-y-2.5 border-t border-[#FCFBF8]/15 pt-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#D9CBB8]">Structure</span>
                  <span className="font-semibold">{employee.compensationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D9CBB8]">Base Retainer</span>
                  <span className="tabular-nums font-semibold">
                    {formatCurrency(employee.baseCompensation, settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D9CBB8]">Logged Trips (Current)</span>
                  <span className="tabular-nums font-semibold">
                    {employeeTrips.length} trips ({totalTripKm.toLocaleString()} km)
                  </span>
                </div>
              </div>
            </div>

            {matchingRule && (
              <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
                <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                  Matched Active Rule
                </p>
                <p className="mt-1.5 text-[15px] font-semibold text-[#29343A]">
                  {matchingRule.name}
                </p>
                <p className="mt-1 text-[12px] text-[#667F8A]">
                  {matchingRule.calculationMethod}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/app/compensation/rules')}
                  className="mt-3 text-[12px] font-semibold text-[#B77D69] hover:underline"
                >
                  Inspect rule configuration →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'compensation' && (
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
          <div className="border-b border-[#E4E2DC] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#29343A]">
              Historical Compensation Breakdown
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                  <th className="px-5 py-2.5">Batch Reference</th>
                  <th className="px-5 py-2.5">Period</th>
                  <th className="px-5 py-2.5">Rule Applied</th>
                  <th className="px-5 py-2.5 text-right">Base</th>
                  <th className="px-5 py-2.5 text-right">Variable</th>
                  <th className="px-5 py-2.5 text-right">Allowances</th>
                  <th className="px-5 py-2.5 text-right">Gross Total</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {historicalPayouts.map(({ batch, item }) => (
                  <tr key={batch.id} className="hover:bg-[#F5F3EE]/50">
                    <td className="px-5 py-3 font-ui text-[12px] font-semibold text-[#3E515B]">
                      {batch.id}
                    </td>
                    <td className="px-5 py-3 text-[#667F8A]">
                      {formatDate(batch.periodStart)} – {formatDate(batch.periodEnd)}
                    </td>
                    <td className="px-5 py-3 text-[#29343A]">{item.ruleName}</td>
                    <td className="px-5 py-3 text-right tabular-nums">
                      {formatCurrency(item.baseAmount, settings.currency)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-[#667F8A]">
                      {formatCurrency(item.variableAmount, settings.currency)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-[#667F8A]">
                      {formatCurrency(item.allowances + item.adjustments, settings.currency)}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#29343A]">
                      {formatCurrency(item.grossTotal, settings.currency)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={batch.status} />
                    </td>
                  </tr>
                ))}
                {historicalPayouts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-[#929995]">
                      No saved calculation batches include this employee yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'trips' && (
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Operational Trips Log
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Manually recorded route trips feeding compensation calculations
              </p>
            </div>
            <PrimaryButton
              size="sm"
              variant="secondary"
              onClick={() => navigate('/app/compensation/routes')}
            >
              Manage Routes &amp; Trips
            </PrimaryButton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                  <th className="px-5 py-2.5">Trip Ref</th>
                  <th className="px-5 py-2.5">Date</th>
                  <th className="px-5 py-2.5">Route</th>
                  <th className="px-5 py-2.5">Category</th>
                  <th className="px-5 py-2.5 text-right">Distance</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {employeeTrips.map((t) => {
                  const rt = routes.find((r) => r.id === t.routeId);
                  return (
                    <tr key={t.id} className="hover:bg-[#F5F3EE]/50">
                      <td className="px-5 py-3 font-ui text-[12px] font-semibold text-[#3E515B]">
                        {t.id}
                      </td>
                      <td className="px-5 py-3 text-[#667F8A]">{formatDate(t.date)}</td>
                      <td className="px-5 py-3 font-medium text-[#29343A]">
                        {rt?.name || t.routeId}
                      </td>
                      <td className="px-5 py-3 text-[#667F8A]">{t.category}</td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {t.distanceKm.toLocaleString()} {settings.distanceUnit}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  );
                })}
                {employeeTrips.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-[#929995]">
                      No trips recorded for this employee yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
          <h2 className="text-[15px] font-semibold text-[#29343A]">
            Profile &amp; Activity History
          </h2>
          <div className="mt-3">
            <ActivityTimeline
              events={
                relatedActivities.length > 0
                  ? relatedActivities
                  : [
                      {
                        id: 'emp-joined',
                        module: 'Compensation',
                        type: 'Employee',
                        title: `Employee onboarded as ${employee.position}`,
                        description: `Assigned to ${employee.department} under ${employee.compensationType} structure.`,
                        actor: 'System Record',
                        timestamp: formatDate(employee.joiningDate),
                        date: employee.joiningDate,
                        targetPath: `/app/compensation/employees/${employee.id}`,
                      },
                    ]
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};
