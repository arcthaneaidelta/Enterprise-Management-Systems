import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CalendarClock,
  DollarSign,
  FileCheck2,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVantage } from '../../store/VantageContext';
import { MONTHLY_TREND_SERIES } from '../../data/seedData';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ActivityTimeline } from '../../components/ui/ActivityTimeline';

type DateWindow = '30d' | '90d' | '6m';

const PIE_COLORS = ['#3E515B', '#667F8A', '#B77D69', '#D9CBB8', '#929995'];

export const ExecutiveOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    settings,
    employees,
    batches,
    vehicles,
    workOrders,
    schedules,
    activities,
  } = useVantage();

  const [dateWindow, setDateWindow] = useState<DateWindow>('6m');

  const firstName = currentUser.name.split(' ')[0];

  const activeEmployees = employees.filter((e) => e.status === 'Active').length;
  const pendingBatches = batches.filter((b) => b.status === 'Pending Review');
  const pendingCompAmount = pendingBatches.reduce((sum, b) => sum + b.totalGross, 0);
  const operationalVehicles = vehicles.filter((v) => v.status === 'Operational').length;
  const openWorkOrders = workOrders.filter(
    (w) => w.status !== 'Completed' && w.status !== 'Closed'
  );

  const windowSeries = useMemo(() => {
    if (dateWindow === '30d') return MONTHLY_TREND_SERIES.slice(-2);
    if (dateWindow === '90d') return MONTHLY_TREND_SERIES.slice(-3);
    return MONTHLY_TREND_SERIES;
  }, [dateWindow]);

  const latestMonth = windowSeries[windowSeries.length - 1];
  const monthlyOpsCost = latestMonth.compensation + latestMonth.fleetTotal;

  // Compensation distribution by type
  const compByType = useMemo(() => {
    const map = new Map<string, number>();
    employees.forEach((e) => {
      map.set(e.compensationType, (map.get(e.compensationType) || 0) + e.lastCalculatedAmount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value) }));
  }, [employees]);

  // Fleet availability breakdown
  const fleetStatusBreakdown = useMemo(() => {
    const statuses = [
      'Operational',
      'Scheduled Maintenance',
      'Under Repair',
      'Out of Service',
    ] as const;
    return statuses.map((status) => ({
      status,
      count: vehicles.filter((v) => v.status === status).length,
      pct: Math.round(
        (vehicles.filter((v) => v.status === status).length / Math.max(1, vehicles.length)) * 100
      ),
    }));
  }, [vehicles]);

  // Maintenance categories spend
  const maintenanceByCategory = useMemo(() => {
    const map = new Map<string, number>();
    workOrders.forEach((w) => {
      const amt = w.actualCost ?? w.estimatedCost;
      map.set(w.issueCategory, (map.get(w.issueCategory) || 0) + amt);
    });
    return Array.from(map.entries())
      .map(([category, spend]) => ({
        category: category.split(' ')[0],
        fullCategory: category,
        spend,
      }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 6);
  }, [workOrders]);

  const upcomingSchedules = useMemo(
    () =>
      schedules
        .filter((s) => s.status !== 'Completed')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 4),
    [schedules]
  );

  return (
    <div className="space-y-6">
      {/* Editorial Header + Date Selector */}
      <div className="flex flex-col gap-4 border-b border-[#E4E2DC] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B77D69]">
            Executive Overview · Shared Operations
          </span>
          <h1 className="font-editorial mt-1 text-[34px] leading-tight text-[#29343A] sm:text-[40px]">
            Good afternoon, {firstName}.
          </h1>
          <p className="mt-1 text-[14px] text-[#667F8A]">
            Here&apos;s what&apos;s happening across your operations.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-1 md:self-auto">
          <Calendar className="ml-2 h-3.5 w-3.5 text-[#667F8A]" />
          {(
            [
              { id: '30d', label: 'Last 30 Days' },
              { id: '90d', label: 'Quarter (90d)' },
              { id: '6m', label: '6 Months' },
            ] as { id: DateWindow; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateWindow(opt.id)}
              className={`rounded px-3 py-1.5 text-[12px] font-medium transition-colors ${
                dateWindow === opt.id
                  ? 'bg-[#3E515B] text-[#FCFBF8]'
                  : 'text-[#667F8A] hover:text-[#29343A]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Asymmetrical Editorial Metric Strip (All Clickable) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Featured Primary Cost Block */}
        <button
          type="button"
          onClick={() => navigate('/app/reports')}
          className="group flex flex-col justify-between rounded-lg border border-[#3E515B] bg-[#3E515B] p-5 text-left text-[#FCFBF8] transition-all hover:bg-[#35464F] lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9CBB8]">
              Monthly Operational Costs
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#D9CBB8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-4">
            <p className="text-[34px] font-semibold tracking-tight tabular-nums">
              {formatCurrency(monthlyOpsCost, settings.currency)}
            </p>
            <p className="mt-1.5 text-[12px] text-[#E7ECEB]/80">
              +3.9% vs previous period · {formatCurrency(latestMonth.compensation, settings.currency, true)} workforce +{' '}
              {formatCurrency(latestMonth.fleetTotal, settings.currency, true)} fleet
            </p>
          </div>
        </button>

        {/* Four Structured Secondary KPIs in 2x2 Architectural Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
          <button
            type="button"
            onClick={() => navigate('/app/compensation/employees')}
            className="group flex items-start justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4.5 text-left transition-colors hover:border-[#667F8A]"
          >
            <div>
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667F8A]">
                Total Employees
              </span>
              <p className="mt-2 text-[28px] font-semibold text-[#29343A] tabular-nums">
                {employees.length}
              </p>
              <p className="mt-1 text-[12px] text-[#667F8A]">
                <span className="font-medium text-[#2D4745]">{activeEmployees} active</span> · +2 vs last quarter
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E7ECEB] text-[#3E515B] group-hover:bg-[#3E515B] group-hover:text-[#FCFBF8] transition-colors">
              <Users className="h-4 w-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/compensation/approvals')}
            className="group flex items-start justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4.5 text-left transition-colors hover:border-[#B77D69]"
          >
            <div>
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667F8A]">
                Compensation Pending Review
              </span>
              <p className="mt-2 text-[28px] font-semibold text-[#29343A] tabular-nums">
                {formatCurrency(pendingCompAmount, settings.currency, true)}
              </p>
              <p className="mt-1 text-[12px] text-[#B77D69] font-medium">
                {pendingBatches.length} {pendingBatches.length === 1 ? 'batch' : 'batches'} awaiting sign-off
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F4EAE6] text-[#B77D69] group-hover:bg-[#B77D69] group-hover:text-[#FCFBF8] transition-colors">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/fleet/vehicles')}
            className="group flex items-start justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4.5 text-left transition-colors hover:border-[#667F8A]"
          >
            <div>
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667F8A]">
                Active Vehicles
              </span>
              <p className="mt-2 text-[28px] font-semibold text-[#29343A] tabular-nums">
                {operationalVehicles}
                <span className="ml-1 text-[16px] font-normal text-[#929995]">/ {vehicles.length}</span>
              </p>
              <p className="mt-1 text-[12px] text-[#667F8A]">
                {Math.round((operationalVehicles / Math.max(1, vehicles.length)) * 100)}% fleet availability
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E7ECEB] text-[#3E515B] group-hover:bg-[#3E515B] group-hover:text-[#FCFBF8] transition-colors">
              <Truck className="h-4 w-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/fleet/work-orders')}
            className="group flex items-start justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4.5 text-left transition-colors hover:border-[#B77D69]"
          >
            <div>
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667F8A]">
                Open Maintenance Orders
              </span>
              <p className="mt-2 text-[28px] font-semibold text-[#29343A] tabular-nums">
                {openWorkOrders.length}
              </p>
              <p className="mt-1 text-[12px] text-[#667F8A]">
                {openWorkOrders.filter((w) => w.priority === 'Critical').length} critical priority in queue
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F3ECE2] text-[#7D5E36] group-hover:bg-[#3E515B] group-hover:text-[#FCFBF8] transition-colors">
              <Wrench className="h-4 w-4" />
            </div>
          </button>
        </div>
      </div>

      {/* Main Asymmetrical Analytical Composition */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Compensation Processing Trend */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#29343A]">
                Compensation &amp; Maintenance Cost Trend
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Monthly gross compensation compared with total fleet maintenance expenditure
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/compensation/reports')}
              className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
            >
              View full report →
            </button>
          </div>
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={windowSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ovCompFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#667F8A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#667F8A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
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
                  contentStyle={{
                    backgroundColor: '#FCFBF8',
                    borderColor: '#E4E2DC',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(val: number) => [formatCurrency(val, settings.currency), '']}
                />
                <Area
                  type="monotone"
                  dataKey="compensation"
                  name="Gross Compensation"
                  stroke="#3E515B"
                  strokeWidth={2}
                  fill="url(#ovCompFill)"
                />
                <Area
                  type="monotone"
                  dataKey="fleetTotal"
                  name="Fleet Maintenance"
                  stroke="#B77D69"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Operational Status + Compensation Distribution */}
        <div className="flex flex-col justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#29343A]">
                Fleet Operational Status
              </h2>
              <button
                type="button"
                onClick={() => navigate('/app/fleet')}
                className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
              >
                Fleet Hub →
              </button>
            </div>
            <p className="text-[12px] text-[#667F8A]">
              Live availability across {vehicles.length} commercial assets
            </p>

            <div className="mt-5 space-y-3.5">
              {fleetStatusBreakdown.map((item) => {
                const barColor =
                  item.status === 'Operational'
                    ? 'bg-[#4D7872]'
                    : item.status === 'Scheduled Maintenance'
                      ? 'bg-[#667F8A]'
                      : item.status === 'Under Repair'
                        ? 'bg-[#B77D69]'
                        : 'bg-[#8F3E36]';
                return (
                  <div key={item.status}>
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="font-medium text-[#29343A]">{item.status}</span>
                      <span className="font-ui text-[#667F8A] tabular-nums">
                        {item.count} units ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mini Compensation Distribution */}
          <div className="mt-6 border-t border-[#E4E2DC] pt-5">
            <div className="flex items-center justify-between">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[#667F8A]">
                Compensation Mix by Structure
              </span>
              <DollarSign className="h-3.5 w-3.5 text-[#929995]" />
            </div>
            <div className="mt-3 flex items-center gap-4">
              <div className="h-[110px] w-[110px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={compByType}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={30}
                      outerRadius={48}
                      paddingAngle={2}
                    >
                      {compByType.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FCFBF8',
                        borderColor: '#E4E2DC',
                        borderRadius: '6px',
                        fontSize: '11px',
                      }}
                      formatter={(val: number) => [formatCurrency(val, settings.currency), '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5 text-[11px]">
                {compByType.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#3E515B]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold tabular-nums text-[#29343A]">
                      {formatCurrency(item.value, settings.currency, true)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-Part Operational Grid: Pending Approvals + Upcoming Maintenance + Maintenance Categories & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Pending Approvals + Maintenance Spend by Category */}
        <div className="space-y-6 lg:col-span-7">
          {/* Pending Approvals */}
          <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#29343A]">
                  Compensation Batches Requiring Action
                </h2>
                <p className="text-[12px] text-[#667F8A]">
                  Draft, pending review, and returned calculation batches
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/compensation/approvals')}
                className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
              >
                Open Approvals →
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#E4E2DC]">
              {batches
                .filter((b) => b.status !== 'Approved')
                .slice(0, 4)
                .map((b) => (
                  <div
                    key={b.id}
                    onClick={() => navigate('/app/compensation/approvals')}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-[#F5F3EE]/60 px-2 -mx-2 rounded"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#29343A]">{b.title}</p>
                      <p className="text-[11px] text-[#667F8A]">
                        {b.id} · {b.items.length} employees · Period {formatDate(b.periodStart)} –{' '}
                        {formatDate(b.periodEnd)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-ui text-[13px] font-semibold tabular-nums text-[#29343A]">
                        {formatCurrency(b.totalGross, settings.currency)}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Maintenance Categories Chart + Upcoming Maintenance */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <h3 className="text-[14px] font-semibold text-[#29343A]">
                Maintenance Categories
              </h3>
              <p className="text-[11px] text-[#667F8A]">Cumulative work order expenditure</p>
              <div className="mt-4 h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={maintenanceByCategory}
                    layout="vertical"
                    margin={{ top: 0, right: 12, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" horizontal={false} />
                    <XAxis
                      type="number"
                      stroke="#929995"
                      fontSize={10}
                      tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      stroke="#3E515B"
                      fontSize={11}
                      width={68}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FCFBF8',
                        borderColor: '#E4E2DC',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                      formatter={(val: number) => [formatCurrency(val, settings.currency), 'Spend']}
                    />
                    <Bar dataKey="spend" fill="#667F8A" radius={[0, 3, 3, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[#29343A]">
                  Upcoming Maintenance
                </h3>
                <CalendarClock className="h-4 w-4 text-[#B77D69]" />
              </div>
              <p className="text-[11px] text-[#667F8A]">Next due &amp; overdue service intervals</p>
              <div className="mt-3.5 divide-y divide-[#E4E2DC]">
                {upcomingSchedules.map((sch) => {
                  const veh = vehicles.find((v) => v.id === sch.vehicleId);
                  return (
                    <div
                      key={sch.id}
                      onClick={() => navigate('/app/fleet/preventive')}
                      className="cursor-pointer py-2.5 transition-colors hover:bg-[#F5F3EE]/60 -mx-2 px-2 rounded"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12px] font-semibold text-[#29343A]">
                          {veh?.registrationNumber || sch.vehicleId}
                        </span>
                        <StatusBadge status={sch.status} />
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#667F8A]">
                        {sch.maintenanceType}
                      </p>
                      <p className="mt-0.5 font-ui text-[10px] text-[#929995]">
                        Due {formatDate(sch.dueDate)} · {sch.dueMileage.toLocaleString()} km
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Unified Activity Feed */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3.5">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Recent Cross-Platform Activity
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Click any event to inspect the underlying record
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/activity')}
              className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
            >
              All events →
            </button>
          </div>
          <div className="mt-2">
            <ActivityTimeline
              events={activities.slice(0, 7)}
              compact
              onSelect={(ev) => navigate(ev.targetPath)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
