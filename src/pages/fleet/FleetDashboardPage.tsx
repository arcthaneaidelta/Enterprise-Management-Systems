import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  ClipboardCheck,
  Plus,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVantage } from '../../store/VantageContext';
import { MONTHLY_TREND_SERIES } from '../../data/seedData';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PrimaryButton } from '../../components/ui/FormFields';
import { ActivityTimeline } from '../../components/ui/ActivityTimeline';

export const FleetDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    vehicles,
    inspections,
    schedules,
    workOrders,
    activities,
  } = useVantage();

  const operationalCount = vehicles.filter((v) => v.status === 'Operational').length;
  const underMaintCount = vehicles.filter(
    (v) => v.status === 'Scheduled Maintenance' || v.status === 'Under Repair'
  ).length;
  const upcomingInspections = vehicles.filter((v) => v.status !== 'Out of Service').length;
  const openOrders = workOrders.filter(
    (w) => w.status !== 'Completed' && w.status !== 'Closed'
  );
  const monthlySpend = MONTHLY_TREND_SERIES[MONTHLY_TREND_SERIES.length - 1].fleetTotal;

  const statusGroups = useMemo(() => {
    const list = [
      { label: 'Operational', color: 'bg-[#4D7872]' },
      { label: 'Scheduled Maintenance', color: 'bg-[#667F8A]' },
      { label: 'Under Repair', color: 'bg-[#B77D69]' },
      { label: 'Out of Service', color: 'bg-[#8F3E36]' },
    ] as const;
    return list.map((s) => {
      const count = vehicles.filter((v) => v.status === s.label).length;
      return {
        ...s,
        count,
        pct: Math.round((count / Math.max(1, vehicles.length)) * 100),
      };
    });
  }, [vehicles]);

  const fleetActivities = useMemo(
    () => activities.filter((a) => a.module === 'Fleet').slice(0, 6),
    [activities]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Module · Asset & Maintenance Control"
        title="Fleet Management"
        description="Monitor vehicle availability, maintenance activity, inspections, and operational costs."
        actions={
          <>
            <PrimaryButton
              variant="secondary"
              onClick={() => navigate('/app/fleet/inspections')}
            >
              <ClipboardCheck className="h-4 w-4" />
              Start Inspection
            </PrimaryButton>
            <PrimaryButton
              variant="terracotta"
              onClick={() => navigate('/app/fleet/work-orders')}
            >
              <Plus className="h-4 w-4" />
              Create Work Order
            </PrimaryButton>
          </>
        }
      />

      {/* 6 Fleet KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            label: 'Total Vehicles',
            value: String(vehicles.length),
            sub: 'Across 5 commercial asset categories',
            to: '/app/fleet/vehicles',
          },
          {
            label: 'Operational Vehicles',
            value: String(operationalCount),
            sub: `${Math.round((operationalCount / Math.max(1, vehicles.length)) * 100)}% fleet availability`,
            to: '/app/fleet/vehicles',
          },
          {
            label: 'Vehicles Under Maintenance',
            value: String(underMaintCount),
            sub: `${vehicles.filter((v) => v.status === 'Out of Service').length} out of service`,
            accent: true,
            to: '/app/fleet/work-orders',
          },
          {
            label: 'Upcoming Inspections',
            value: String(upcomingInspections),
            sub: `${inspections.filter((i) => i.result !== 'Passed').length} flagged in recent cycle`,
            to: '/app/fleet/inspections',
          },
          {
            label: 'Open Work Orders',
            value: String(openOrders.length),
            sub: `${openOrders.filter((w) => w.priority === 'Critical').length} critical bay priorities`,
            to: '/app/fleet/work-orders',
          },
          {
            label: 'Monthly Maintenance Costs',
            value: formatCurrency(monthlySpend, settings.currency),
            sub: 'Preventive + corrective workshop spend',
            dark: true,
            to: '/app/fleet/costs',
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => navigate(kpi.to)}
            className={`rounded-lg border p-5 text-left transition-all ${
              kpi.dark
                ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8] hover:bg-[#32434C]'
                : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#29343A] hover:border-[#667F8A]'
            }`}
          >
            <span
              className={`font-ui text-[11px] font-semibold uppercase tracking-[0.12em] ${
                kpi.dark ? 'text-[#D9CBB8]' : 'text-[#667F8A]'
              }`}
            >
              {kpi.label}
            </span>
            <p
              className={`mt-2 text-[28px] font-semibold tabular-nums ${
                kpi.accent ? 'text-[#B77D69]' : ''
              }`}
            >
              {kpi.value}
            </p>
            <p className={`mt-1 text-[12px] ${kpi.dark ? 'text-[#E7ECEB]/80' : 'text-[#929995]'}`}>
              {kpi.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Visual Fleet Status Overview Bar + Spending Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Fleet Readiness Distribution
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Live status composition across depots
              </p>
            </div>
            <Truck className="h-4 w-4 text-[#667F8A]" />
          </div>

          {/* Segmented proportional bar */}
          <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            {statusGroups.map((g) => (
              <div
                key={g.label}
                className={`${g.color} transition-all`}
                style={{ width: `${g.pct}%` }}
                title={`${g.label}: ${g.count}`}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {statusGroups.map((g) => (
              <div
                key={g.label}
                className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${g.color}`} />
                  <span className="text-[12px] font-medium text-[#3E515B]">{g.label}</span>
                </div>
                <p className="mt-2 text-[22px] font-semibold tabular-nums text-[#29343A]">
                  {g.count}{' '}
                  <span className="text-[12px] font-normal text-[#929995]">({g.pct}%)</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Maintenance Spending Trend
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Preventive schedules vs. corrective repair expenditure
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/fleet/costs')}
              className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
            >
              Cost Analytics →
            </button>
          </div>
          <div className="mt-5 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                <XAxis dataKey="month" stroke="#929995" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#929995"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                  formatter={(v: number) => [formatCurrency(v, settings.currency), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="preventive" name="Preventive" fill="#667F8A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="corrective" name="Corrective" fill="#B77D69" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Operational Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Open Corrective Work Orders */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#29343A]">
              <Wrench className="h-4 w-4 text-[#B77D69]" />
              Open Work Orders
            </h3>
            <button
              type="button"
              onClick={() => navigate('/app/fleet/work-orders')}
              className="text-[12px] text-[#667F8A] hover:text-[#29343A]"
            >
              All →
            </button>
          </div>
          <div className="mt-2 divide-y divide-[#E4E2DC]">
            {openOrders.slice(0, 5).map((wo) => {
              const veh = vehicles.find((v) => v.id === wo.vehicleId);
              return (
                <div
                  key={wo.id}
                  onClick={() => navigate('/app/fleet/work-orders')}
                  className="cursor-pointer py-3 hover:bg-[#F5F3EE]/50 -mx-2 px-2 rounded"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ui text-[11px] font-semibold text-[#3E515B]">
                      {wo.id} · {veh?.registrationNumber}
                    </span>
                    <StatusBadge status={wo.status} />
                  </div>
                  <p className="mt-1 text-[12px] font-medium text-[#29343A] line-clamp-1">
                    {wo.issueSummary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#929995]">
                    Priority: {wo.priority} · Est. {formatCurrency(wo.estimatedCost, settings.currency)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Preventive + Recent Inspections */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#29343A]">
              <CalendarClock className="h-4 w-4 text-[#667F8A]" />
              Upcoming Maintenance
            </h3>
            <button
              type="button"
              onClick={() => navigate('/app/fleet/preventive')}
              className="text-[12px] text-[#667F8A] hover:text-[#29343A]"
            >
              Schedule →
            </button>
          </div>
          <div className="mt-2 divide-y divide-[#E4E2DC]">
            {schedules
              .filter((s) => s.status !== 'Completed')
              .slice(0, 5)
              .map((s) => {
                const veh = vehicles.find((v) => v.id === s.vehicleId);
                return (
                  <div
                    key={s.id}
                    onClick={() => navigate('/app/fleet/preventive')}
                    className="cursor-pointer py-3 hover:bg-[#F5F3EE]/50 -mx-2 px-2 rounded"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-[#29343A]">
                        {veh?.registrationNumber || s.vehicleId}
                      </span>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-[#667F8A]">{s.maintenanceType}</p>
                    <p className="mt-0.5 font-ui text-[11px] text-[#929995]">
                      Due {formatDate(s.dueDate)} · {s.dueMileage.toLocaleString()} km
                    </p>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Fleet Activity History */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3">
            <h3 className="text-[14px] font-semibold text-[#29343A]">
              Vehicle Activity History
            </h3>
            <button
              type="button"
              onClick={() => navigate('/app/activity')}
              className="text-[12px] text-[#667F8A] hover:text-[#29343A]"
            >
              Feed →
            </button>
          </div>
          <div className="mt-1">
            <ActivityTimeline
              events={fleetActivities}
              compact
              onSelect={(ev) => navigate(ev.targetPath)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
