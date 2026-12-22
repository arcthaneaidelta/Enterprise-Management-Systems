import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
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
import { exportToCsv, formatCurrency } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs } from '../../components/ui/Tabs';
import { PrimaryButton, SelectInput } from '../../components/ui/FormFields';

export const SharedReportsPage: React.FC = () => {
  const {
    settings,
    employees,
    batches,
    vehicles,
    workOrders,
    inspections,
    getCatalogOptions,
    pushToast,
  } = useVantage();

  const [section, setSection] = useState('overview');
  const [department, setDepartment] = useState('All');
  const [period, setPeriod] = useState<'6m' | '3m'>('6m');

  const departments = getCatalogOptions('departments');

  const filteredEmployees = useMemo(
    () =>
      department === 'All'
        ? employees
        : employees.filter((e) => e.department === department),
    [employees, department]
  );

  const filteredVehicles = useMemo(
    () =>
      department === 'All'
        ? vehicles
        : vehicles.filter((v) => v.assignedDepartment === department),
    [vehicles, department]
  );

  const departmentCostMatrix = useMemo(() => {
    const depts = department === 'All' ? departments : [department];
    return depts.map((d) => {
      const deptEmps = employees.filter((e) => e.department === d);
      const deptVehs = vehicles.filter((v) => v.assignedDepartment === d);
      const vehIds = new Set(deptVehs.map((v) => v.id));
      const compCost = deptEmps.reduce((s, e) => s + e.lastCalculatedAmount, 0);
      const fleetCost = workOrders
        .filter((w) => vehIds.has(w.vehicleId))
        .reduce((s, w) => s + (w.actualCost ?? w.estimatedCost), 0);
      return {
        department: d,
        headcount: deptEmps.length,
        vehicles: deptVehs.length,
        compCost,
        fleetCost,
        combinedCost: compCost + fleetCost,
      };
    });
  }, [department, departments, employees, vehicles, workOrders]);

  const series = period === '3m' ? MONTHLY_TREND_SERIES.slice(-3) : MONTHLY_TREND_SERIES;

  const handleExport = () => {
    exportToCsv('vantage-unified-operational-report.csv', departmentCostMatrix, [
      { key: 'department', label: 'Department' },
      { key: 'headcount', label: 'Employees' },
      { key: 'vehicles', label: 'Assigned Vehicles' },
      { key: 'compCost', label: 'Monthly Compensation ($)' },
      { key: 'fleetCost', label: 'Maintenance Spend ($)' },
      { key: 'combinedCost', label: 'Combined Operational Cost ($)' },
    ]);
    pushToast({
      type: 'success',
      title: 'Unified report exported',
      description: 'Downloaded vantage-unified-operational-report.csv',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared Platform · Centralized Analytics"
        title="Unified Reporting Center"
        description="Combine workforce compensation and fleet maintenance data across shared departments and periods."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <SelectInput
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-48"
              aria-label="Filter by department"
            >
              <option value="All">All Shared Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={period}
              onChange={(e) => setPeriod(e.target.value as '6m' | '3m')}
              className="w-36"
              aria-label="Filter by period"
            >
              <option value="6m">Last 6 Months</option>
              <option value="3m">Last 3 Months</option>
            </SelectInput>
            <PrimaryButton variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export CSV
            </PrimaryButton>
          </div>
        }
      />

      <Tabs
        activeTab={section}
        onChange={setSection}
        layoutId="shared-reports-tabs"
        tabs={[
          { id: 'overview', label: 'Operational Costs' },
          { id: 'workforce', label: 'Workforce' },
          { id: 'compensation', label: 'Compensation' },
          { id: 'fleet', label: 'Fleet' },
          { id: 'maintenance', label: 'Maintenance' },
        ]}
      />

      {/* Top Cross-Platform Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
          <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
            Scoped Workforce
          </p>
          <p className="mt-2 text-[26px] font-semibold text-[#29343A] tabular-nums">
            {filteredEmployees.length}
          </p>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            {filteredEmployees.filter((e) => e.status === 'Active').length} active employees
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
          <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
            Monthly Compensation Run-Rate
          </p>
          <p className="mt-2 text-[26px] font-semibold text-[#29343A] tabular-nums">
            {formatCurrency(
              filteredEmployees.reduce((s, e) => s + e.lastCalculatedAmount, 0),
              settings.currency
            )}
          </p>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            {batches.filter((b) => b.status === 'Approved').length} approved historical batches
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
          <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
            Scoped Fleet Units
          </p>
          <p className="mt-2 text-[26px] font-semibold text-[#29343A] tabular-nums">
            {filteredVehicles.length}
          </p>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            {filteredVehicles.filter((v) => v.status === 'Operational').length} ready for dispatch
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
          <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
            Inspection Compliance
          </p>
          <p className="mt-2 text-[26px] font-semibold text-[#29343A] tabular-nums">
            {Math.round(
              (inspections.filter((i) => i.result === 'Passed').length /
                Math.max(1, inspections.length)) *
                100
            )}
            %
          </p>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            {inspections.length} logged inspections
          </p>
        </div>
      </div>

      {/* Interactive Chart Section */}
      <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
        <h2 className="text-[16px] font-semibold text-[#29343A]">
          {section === 'overview'
            ? 'Combined Monthly Operational Cost Ledger'
            : section === 'workforce' || section === 'compensation'
              ? 'Compensation Expenditure Progression'
              : 'Preventive vs. Corrective Fleet Maintenance Spend'}
        </h2>
        <p className="text-[12px] text-[#667F8A]">
          Filtered view ({period === '6m' ? 'Jul – Dec 2026' : 'Oct – Dec 2026'})
        </p>

        <div className="mt-5 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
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
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {(section === 'overview' || section === 'workforce' || section === 'compensation') && (
                <Bar dataKey="compensation" name="Workforce Compensation" fill="#3E515B" radius={[3, 3, 0, 0]} />
              )}
              {(section === 'overview' || section === 'fleet' || section === 'maintenance') && (
                <>
                  <Bar dataKey="preventive" name="Preventive Maintenance" fill="#667F8A" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="corrective" name="Corrective Repairs" fill="#B77D69" radius={[3, 3, 0, 0]} />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unified Department Matrix Table */}
      <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        <div className="border-b border-[#E4E2DC] px-5 py-4">
          <h3 className="text-[15px] font-semibold text-[#29343A]">
            Departmental Cost Allocation (Shared Catalog Rollup)
          </h3>
          <p className="text-[12px] text-[#667F8A]">
            Cross-referencing workforce compensation and vehicle work orders by shared department
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                <th className="px-5 py-2.5">Shared Department</th>
                <th className="px-5 py-2.5 text-right">Employees</th>
                <th className="px-5 py-2.5 text-right">Assigned Vehicles</th>
                <th className="px-5 py-2.5 text-right">Monthly Compensation</th>
                <th className="px-5 py-2.5 text-right">Maintenance Spend</th>
                <th className="px-5 py-2.5 text-right">Combined Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DC]/80">
              {departmentCostMatrix.map((row) => (
                <tr key={row.department} className="hover:bg-[#F5F3EE]/50">
                  <td className="px-5 py-3 font-semibold text-[#29343A]">{row.department}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-[#667F8A]">{row.headcount}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-[#667F8A]">{row.vehicles}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-[#29343A]">
                    {formatCurrency(row.compCost, settings.currency)}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-[#B77D69]">
                    {formatCurrency(row.fleetCost, settings.currency)}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#3E515B]">
                    {formatCurrency(row.combinedCost, settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
