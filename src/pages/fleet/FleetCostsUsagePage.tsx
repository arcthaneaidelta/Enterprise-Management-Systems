import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVantage } from '../../store/VantageContext';
import { MONTHLY_TREND_SERIES } from '../../data/seedData';
import { VehicleUsageLog } from '../../types';
import { exportToCsv, formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { ColumnDef, DataTable } from '../../components/ui/DataTable';
import { PrimaryButton, SelectInput } from '../../components/ui/FormFields';

const COLORS = ['#3E515B', '#667F8A', '#B77D69', '#D9CBB8', '#929995', '#4D7872'];

export const FleetCostsUsagePage: React.FC = () => {
  const { settings, vehicles, workOrders, schedules, usageLogs, pushToast } = useVantage();

  const [usageCatFilter, setUsageCatFilter] = useState('All');
  const [vehicleFilter, setVehicleFilter] = useState('All');

  const metrics = useMemo(() => {
    const correctiveSpend = workOrders.reduce((s, w) => s + (w.actualCost ?? w.estimatedCost), 0);
    const preventiveSpend = schedules.reduce((s, sc) => s + sc.estimatedCost, 0);
    const partsSpend = workOrders.reduce(
      (s, w) => s + w.partsUsed.reduce((ps, p) => ps + p.quantity * p.unitCost, 0),
      0
    );
    const total = correctiveSpend + preventiveSpend;
    const workshopSpend = Math.max(0, total - partsSpend);
    const avgPerVehicle = total / Math.max(1, vehicles.length);
    return { total, avgPerVehicle, preventiveSpend, correctiveSpend, partsSpend, workshopSpend };
  }, [workOrders, schedules, vehicles.length]);

  const costByVehicle = useMemo(() => {
    return vehicles
      .map((v) => {
        const woCost = workOrders
          .filter((w) => w.vehicleId === v.id)
          .reduce((s, w) => s + (w.actualCost ?? w.estimatedCost), 0);
        const pmCost = schedules
          .filter((sc) => sc.vehicleId === v.id)
          .reduce((s, sc) => s + sc.estimatedCost, 0);
        return {
          name: v.id,
          reg: v.registrationNumber,
          cost: woCost + pmCost,
        };
      })
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 8);
  }, [vehicles, workOrders, schedules]);

  const costByCategory = useMemo(() => {
    const map = new Map<string, number>();
    workOrders.forEach((w) => {
      map.set(w.issueCategory, (map.get(w.issueCategory) || 0) + (w.actualCost ?? w.estimatedCost));
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [workOrders]);

  const prevVsCorr = [
    { name: 'Preventive', value: metrics.preventiveSpend },
    { name: 'Corrective', value: metrics.correctiveSpend },
  ];

  const filteredUsage = useMemo(
    () =>
      usageLogs.filter((u) => {
        if (usageCatFilter !== 'All' && u.usageCategory !== usageCatFilter) return false;
        if (vehicleFilter !== 'All' && u.vehicleId !== vehicleFilter) return false;
        return true;
      }),
    [usageLogs, usageCatFilter, vehicleFilter]
  );

  const usageColumns: ColumnDef<VehicleUsageLog>[] = [
    {
      key: 'vehicleId',
      header: 'Vehicle',
      sortable: true,
      render: (u) => {
        const veh = vehicles.find((v) => v.id === u.vehicleId);
        return (
          <div>
            <p className="font-semibold text-[#29343A]">{veh?.registrationNumber || u.vehicleId}</p>
            <p className="text-[11px] text-[#667F8A]">{u.driverName}</p>
          </div>
        );
      },
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (u) => <span className="text-[#667F8A]">{formatDate(u.date)}</span>,
    },
    {
      key: 'startMileage',
      header: 'Start Mileage',
      align: 'right',
      sortable: true,
      render: (u) => <span className="tabular-nums">{u.startMileage.toLocaleString()}</span>,
    },
    {
      key: 'endMileage',
      header: 'End Mileage',
      align: 'right',
      sortable: true,
      render: (u) => <span className="tabular-nums">{u.endMileage.toLocaleString()}</span>,
    },
    {
      key: 'distanceKm',
      header: 'Distance Covered',
      align: 'right',
      sortable: true,
      render: (u) => (
        <span className="font-semibold tabular-nums text-[#3E515B]">
          {u.distanceKm.toLocaleString()} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'usageCategory',
      header: 'Usage Category',
      sortable: true,
      render: (u) => (
        <span className="rounded bg-[#EFECE6] px-2 py-0.5 font-ui text-[11px] font-medium text-[#3E515B]">
          {u.usageCategory}
        </span>
      ),
    },
  ];

  const handleExport = () => {
    exportToCsv('vantage-fleet-usage-history.csv', filteredUsage);
    pushToast({ type: 'success', title: 'Fleet usage & cost data exported to CSV' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Financial & Utilization Analytics"
        title="Maintenance Costs & Usage History"
        description="Evaluate preventive vs. corrective expenditure, workshop and parts allocation, and verified vehicle odometer utilization."
        actions={
          <PrimaryButton variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export Usage CSV
          </PrimaryButton>
        }
      />

      {/* 6 Analytical Cost KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Total Maintenance Expenditure', val: metrics.total, dark: true },
          { label: 'Average Cost / Vehicle', val: metrics.avgPerVehicle },
          { label: 'Preventive Spending', val: metrics.preventiveSpend },
          { label: 'Corrective Spending', val: metrics.correctiveSpend, accent: true },
          { label: 'Parts Expenditure', val: metrics.partsSpend },
          { label: 'Workshop & Labor Spend', val: metrics.workshopSpend },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-lg border p-5 ${
              item.dark
                ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#29343A]'
            }`}
          >
            <p className={`font-ui text-[11px] uppercase tracking-wider ${item.dark ? 'text-[#D9CBB8]' : 'text-[#667F8A]'}`}>
              {item.label}
            </p>
            <p className={`mt-2 text-[26px] font-semibold tabular-nums ${item.accent ? 'text-[#B77D69]' : ''}`}>
              {formatCurrency(item.val, settings.currency)}
            </p>
          </div>
        ))}
      </div>

      {/* 4 Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Maintenance Expenditure */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
          <h2 className="text-[15px] font-semibold text-[#29343A]">
            Monthly Maintenance Expenditure
          </h2>
          <p className="text-[12px] text-[#667F8A]">Preventive vs. corrective rolling monthly spend</p>
          <div className="mt-4 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                <XAxis dataKey="month" stroke="#929995" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#929995" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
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

        {/* Preventive vs Corrective Share */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
          <h2 className="text-[15px] font-semibold text-[#29343A]">
            Preventive vs. Corrective Share
          </h2>
          <p className="text-[12px] text-[#667F8A]">Active fleet expenditure balance</p>
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-[190px] w-[190px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={prevVsCorr} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    <Cell fill="#667F8A" />
                    <Cell fill="#B77D69" />
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                    formatter={(v: number) => [formatCurrency(v, settings.currency), '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 text-[13px]">
              <div>
                <p className="font-ui text-[11px] uppercase text-[#667F8A]">Preventive</p>
                <p className="text-[18px] font-semibold tabular-nums text-[#3E515B]">
                  {formatCurrency(metrics.preventiveSpend, settings.currency)}
                </p>
              </div>
              <div>
                <p className="font-ui text-[11px] uppercase text-[#667F8A]">Corrective</p>
                <p className="text-[18px] font-semibold tabular-nums text-[#B77D69]">
                  {formatCurrency(metrics.correctiveSpend, settings.currency)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cost by Vehicle */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-6">
          <h2 className="text-[15px] font-semibold text-[#29343A]">Top Maintenance Cost by Vehicle</h2>
          <div className="mt-4 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costByVehicle}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" vertical={false} />
                <XAxis dataKey="name" stroke="#929995" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#929995" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                  formatter={(v: number) => [formatCurrency(v, settings.currency), 'Total Spend']}
                />
                <Bar dataKey="cost" fill="#3E515B" radius={[3, 3, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost by Category */}
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-6">
          <h2 className="text-[15px] font-semibold text-[#29343A]">Corrective Cost by Category</h2>
          <div className="mt-4 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costByCategory} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" horizontal={false} />
                <XAxis type="number" stroke="#929995" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="name" stroke="#3E515B" fontSize={11} width={115} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FCFBF8', borderColor: '#E4E2DC', borderRadius: '6px' }}
                  formatter={(v: number) => [formatCurrency(v, settings.currency), 'Spend']}
                />
                <Bar dataKey="value" radius={[0, 3, 3, 0]} barSize={16}>
                  {costByCategory.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Vehicle Usage History Table */}
      <DataTable
        data={filteredUsage}
        columns={usageColumns}
        rowKey={(u) => u.id}
        searchPlaceholder="Search usage history by driver, vehicle, or category..."
        searchFilter={(u, q) => {
          const veh = vehicles.find((v) => v.id === u.vehicleId);
          return (
            u.driverName.toLowerCase().includes(q) ||
            u.usageCategory.toLowerCase().includes(q) ||
            (veh?.registrationNumber.toLowerCase().includes(q) ?? false)
          );
        }}
        onExportCsv={handleExport}
        toolbarExtra={
          <>
            <SelectInput
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
              className="w-44 py-1.5 text-[12px]"
            >
              <option value="All">All Vehicles</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={usageCatFilter}
              onChange={(e) => setUsageCatFilter(e.target.value)}
              className="w-44 py-1.5 text-[12px]"
            >
              <option value="All">All Categories</option>
              {['Commercial Route', 'Urban Delivery', 'Port Transfer', 'Depot Shuttle', 'Maintenance Test'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </SelectInput>
          </>
        }
      />
    </div>
  );
};
