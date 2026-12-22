import React, { useMemo, useState } from 'react';
import { BarChart3, Download, Table as TableIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVantage } from '../../store/VantageContext';
import { MONTHLY_TREND_SERIES } from '../../data/seedData';
import { exportToCsv, formatCurrency } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PrimaryButton, SelectInput } from '../../components/ui/FormFields';

type ReportType =
  | 'monthly'
  | 'employee'
  | 'route'
  | 'rule'
  | 'historical'
  | 'exceptions';

const COLORS = ['#3E515B', '#667F8A', '#B77D69', '#D9CBB8', '#929995'];

export const CompensationReportsPage: React.FC = () => {
  const { settings, employees, routes, batches, pushToast } = useVantage();

  const [reportType, setReportType] = useState<ReportType>('monthly');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [deptFilter, setDeptFilter] = useState('All');

  const routeCompData = useMemo(() => {
    return routes.map((r) => {
      const emps = employees.filter((e) => e.assignedRouteId === r.id);
      return {
        routeId: r.id,
        name: r.name,
        shortName: r.id,
        employees: emps.length,
        trips: r.tripCount,
        totalCompensation: emps.reduce((s, e) => s + e.lastCalculatedAmount, 0),
      };
    });
  }, [routes, employees]);

  const ruleDistData = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    employees.forEach((e) => {
      const cur = map.get(e.compensationType) || { count: 0, total: 0 };
      map.set(e.compensationType, {
        count: cur.count + 1,
        total: cur.total + e.lastCalculatedAmount,
      });
    });
    return Array.from(map.entries()).map(([type, v]) => ({
      type,
      count: v.count,
      total: v.total,
    }));
  }, [employees]);

  const exceptionItems = useMemo(() => {
    return batches.flatMap((b) =>
      b.items
        .filter((i) => i.requiresReview)
        .map((i) => ({
          batchId: b.id,
          batchStatus: b.status,
          employeeId: i.employeeId,
          employeeName: i.employeeName,
          department: i.department,
          grossTotal: i.grossTotal,
          reason: i.exceptionReason || 'Manual review required',
        }))
    );
  }, [batches]);

  const filteredEmployees = useMemo(
    () =>
      deptFilter === 'All'
        ? employees
        : employees.filter((e) => e.department === deptFilter),
    [employees, deptFilter]
  );

  const handleExport = () => {
    if (reportType === 'employee') {
      exportToCsv(
        'compensation-by-employee.csv',
        filteredEmployees.map((e) => ({
          id: e.id,
          name: e.fullName,
          department: e.department,
          type: e.compensationType,
          base: e.baseCompensation,
          lastGross: e.lastCalculatedAmount,
        }))
      );
    } else if (reportType === 'route') {
      exportToCsv('compensation-by-route.csv', routeCompData);
    } else if (reportType === 'exceptions') {
      exportToCsv('compensation-exceptions.csv', exceptionItems);
    } else {
      exportToCsv('compensation-monthly-trend.csv', MONTHLY_TREND_SERIES);
    }
    pushToast({ type: 'success', title: 'Compensation report exported to CSV' });
  };

  const reportTabs: { id: ReportType; label: string }[] = [
    { id: 'monthly', label: 'Monthly Report' },
    { id: 'employee', label: 'Employee Report' },
    { id: 'route', label: 'Route-Based' },
    { id: 'rule', label: 'Rule Distribution' },
    { id: 'historical', label: 'Historical Comparison' },
    { id: 'exceptions', label: 'Exception Report' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Reporting Center"
        title="Compensation Reports"
        description="Analyze monthly compensation totals, route-linked payouts, rule distributions, and calculation exceptions."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('chart')}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium ${
                  viewMode === 'chart'
                    ? 'bg-[#3E515B] text-[#FCFBF8]'
                    : 'text-[#667F8A] hover:text-[#29343A]'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Charts
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium ${
                  viewMode === 'table'
                    ? 'bg-[#3E515B] text-[#FCFBF8]'
                    : 'text-[#667F8A] hover:text-[#29343A]'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" />
                Detailed Table
              </button>
            </div>
            <PrimaryButton variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export CSV
            </PrimaryButton>
          </div>
        }
      />

      {/* Report Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {reportTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setReportType(t.id)}
              className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                reportType === t.id
                  ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                  : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#3E515B] hover:bg-[#E7ECEB]/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {reportType === 'employee' && (
          <SelectInput
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-48 py-1.5 text-[12px]"
          >
            <option value="All">All Departments</option>
            {Array.from(new Set(employees.map((e) => e.department))).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </SelectInput>
        )}
      </div>

      {/* Report Canvas */}
      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
        {(reportType === 'monthly' || reportType === 'historical') && viewMode === 'chart' && (
          <>
            <h2 className="text-[16px] font-semibold text-[#29343A]">
              {reportType === 'monthly'
                ? 'Monthly Gross Compensation (Jul – Dec 2026)'
                : 'Historical Six-Month Compensation Comparison'}
            </h2>
            <div className="mt-5 h-[300px] w-full">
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
                    formatter={(v: number) => [formatCurrency(v, settings.currency), 'Gross Total']}
                  />
                  <Bar dataKey="compensation" fill="#3E515B" radius={[3, 3, 0, 0]} barSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {reportType === 'route' && viewMode === 'chart' && (
          <>
            <h2 className="text-[16px] font-semibold text-[#29343A]">
              Route-Based Compensation Distribution
            </h2>
            <div className="mt-5 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routeCompData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                  <XAxis dataKey="shortName" stroke="#929995" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#929995"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                    formatter={(v: number) => [formatCurrency(v, settings.currency), 'Corridor Total']}
                  />
                  <Bar dataKey="totalCompensation" fill="#667F8A" radius={[3, 3, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {reportType === 'rule' && viewMode === 'chart' && (
          <>
            <h2 className="text-[16px] font-semibold text-[#29343A]">
              Compensation Distribution by Rule Category
            </h2>
            <div className="mt-5 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ruleDistData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                  <XAxis dataKey="type" stroke="#929995" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#929995"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                    formatter={(v: number) => [formatCurrency(v, settings.currency), 'Total']}
                  />
                  <Bar dataKey="total" radius={[3, 3, 0, 0]} barSize={42}>
                    {ruleDistData.map((entry, idx) => (
                      <Cell key={entry.type} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {((reportType === 'employee') ||
          (reportType === 'exceptions') ||
          viewMode === 'table') && (
          <div className="overflow-x-auto">
            {reportType === 'exceptions' ? (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                    <th className="px-4 py-2.5">Batch</th>
                    <th className="px-4 py-2.5">Employee</th>
                    <th className="px-4 py-2.5">Exception Reason</th>
                    <th className="px-4 py-2.5 text-right">Gross</th>
                    <th className="px-4 py-2.5">Batch Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC]/80">
                  {exceptionItems.map((ex, i) => (
                    <tr key={`${ex.batchId}-${ex.employeeId}-${i}`}>
                      <td className="px-4 py-3 font-ui text-[12px] font-semibold text-[#3E515B]">
                        {ex.batchId}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#29343A]">{ex.employeeName}</td>
                      <td className="px-4 py-3 text-[#B77D69]">{ex.reason}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold">
                        {formatCurrency(ex.grossTotal, settings.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={ex.batchStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : reportType === 'route' ? (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                    <th className="px-4 py-2.5">Route</th>
                    <th className="px-4 py-2.5 text-right">Assigned Staff</th>
                    <th className="px-4 py-2.5 text-right">Logged Trips</th>
                    <th className="px-4 py-2.5 text-right">Monthly Compensation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC]/80">
                  {routeCompData.map((r) => (
                    <tr key={r.routeId}>
                      <td className="px-4 py-3 font-semibold text-[#29343A]">
                        {r.name} ({r.routeId})
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{r.employees}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{r.trips}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatCurrency(r.totalCompensation, settings.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                    <th className="px-4 py-2.5">Employee</th>
                    <th className="px-4 py-2.5">Department</th>
                    <th className="px-4 py-2.5">Structure</th>
                    <th className="px-4 py-2.5 text-right">Base</th>
                    <th className="px-4 py-2.5 text-right">Latest Gross</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC]/80">
                  {filteredEmployees.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3 font-semibold text-[#29343A]">
                        {e.fullName} <span className="font-normal text-[#929995]">({e.id})</span>
                      </td>
                      <td className="px-4 py-3 text-[#667F8A]">{e.department}</td>
                      <td className="px-4 py-3 text-[#3E515B]">{e.compensationType}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatCurrency(e.baseCompensation, settings.currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatCurrency(e.lastCalculatedAmount, settings.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={e.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
