import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  FileCheck2,
  Sliders,
  Users,
} from 'lucide-react';
import {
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
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PrimaryButton } from '../../components/ui/FormFields';

const STATUS_COLORS: Record<string, string> = {
  Approved: '#4D7872',
  'Pending Review': '#B77D69',
  Draft: '#667F8A',
  Returned: '#9A433A',
};

export const CompensationDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, employees, batches, rules } = useVantage();

  const activeEmployees = employees.filter((e) => e.status === 'Active').length;
  const draftBatches = batches.filter((b) => b.status === 'Draft').length;
  const underReviewBatches = batches.filter((b) => b.status === 'Pending Review').length;
  const approvedTotal = batches
    .filter((b) => b.status === 'Approved')
    .reduce((s, b) => s + b.totalGross, 0);
  const monthlyCompTotal = employees.reduce((s, e) => s + e.lastCalculatedAmount, 0);

  const statusDistribution = useMemo(() => {
    const statuses = ['Approved', 'Pending Review', 'Draft', 'Returned'] as const;
    return statuses.map((status) => ({
      name: status,
      count: batches.filter((b) => b.status === status).length,
      total: batches
        .filter((b) => b.status === status)
        .reduce((s, b) => s + b.totalGross, 0),
    }));
  }, [batches]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workforce Module · Payroll & Incentives"
        title="Employee Compensation"
        description="Manage employee records, operational activity, compensation rules, and payment calculations."
        actions={
          <>
            <PrimaryButton
              variant="secondary"
              onClick={() => navigate('/app/compensation/rules')}
            >
              <Sliders className="h-4 w-4" />
              Configure Rules ({rules.filter((r) => r.status === 'Active').length})
            </PrimaryButton>
            <PrimaryButton
              variant="terracotta"
              onClick={() => navigate('/app/compensation/calculate')}
            >
              <Calculator className="h-4 w-4" />
              Create Calculation Batch
            </PrimaryButton>
          </>
        }
      />

      {/* 6 Required Module Metrics in Architectural 3+3 Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            label: 'Total Employees',
            value: String(employees.length),
            sub: `${employees.length - activeEmployees} non-active or probation`,
            onClick: () => navigate('/app/compensation/employees'),
          },
          {
            label: 'Active Employees',
            value: String(activeEmployees),
            sub: `${Math.round((activeEmployees / Math.max(1, employees.length)) * 100)}% active roster`,
            onClick: () => navigate('/app/compensation/employees'),
          },
          {
            label: 'Pending Calculations',
            value: String(draftBatches),
            sub: 'Draft runs ready for submission',
            onClick: () => navigate('/app/compensation/approvals'),
          },
          {
            label: 'Under Review',
            value: String(underReviewBatches),
            sub: 'Batches queued for executive approval',
            accent: true,
            onClick: () => navigate('/app/compensation/approvals'),
          },
          {
            label: 'Approved Compensation',
            value: formatCurrency(approvedTotal, settings.currency, true),
            sub: `${batches.filter((b) => b.status === 'Approved').length} approved settlement batches`,
            onClick: () => navigate('/app/compensation/approvals'),
          },
          {
            label: 'Total Compensation This Month',
            value: formatCurrency(monthlyCompTotal, settings.currency),
            sub: 'Current monthly employee run-rate',
            dark: true,
            onClick: () => navigate('/app/compensation/reports'),
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.onClick}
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
            <p
              className={`mt-1 text-[12px] ${
                kpi.dark ? 'text-[#E7ECEB]/80' : 'text-[#929995]'
              }`}
            >
              {kpi.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Monthly Compensation Processing
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Gross processed disbursement across recent settlement cycles
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/compensation/reports')}
              className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
            >
              Reports →
            </button>
          </div>
          <div className="mt-5 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TREND_SERIES} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                  formatter={(v: number) => [formatCurrency(v, settings.currency), 'Gross Compensation']}
                />
                <Bar dataKey="compensation" fill="#3E515B" radius={[3, 3, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-5">
          <h2 className="text-[15px] font-semibold text-[#29343A]">
            Batch Status Distribution
          </h2>
          <p className="text-[12px] text-[#667F8A]">
            Governance state across {batches.length} calculation batches
          </p>
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution.filter((d) => d.count > 0)}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {statusDistribution
                      .filter((d) => d.count > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#667F8A'} />
                      ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FCFBF8',
                      borderColor: '#E4E2DC',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full flex-1 space-y-2.5">
              {statusDistribution.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2 text-[#29343A]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[s.name] }}
                    />
                    {s.name}
                  </span>
                  <div className="text-right tabular-nums">
                    <span className="font-semibold text-[#29343A]">{s.count}</span>
                    <span className="ml-2 text-[11px] text-[#929995]">
                      ({formatCurrency(s.total, settings.currency, true)})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Calculation Batches + Quick Links */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#29343A]">
                Recent Calculation Batches
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Click any batch to open review details and approval controls
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/compensation/approvals')}
              className="text-[12px] font-medium text-[#667F8A] hover:text-[#29343A]"
            >
              Manage Approvals →
            </button>
          </div>
          <div className="divide-y divide-[#E4E2DC]">
            {batches.slice(0, 5).map((batch) => (
              <div
                key={batch.id}
                onClick={() => navigate('/app/compensation/approvals')}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F5F3EE]/60"
              >
                <div>
                  <p className="text-[13px] font-semibold text-[#29343A]">{batch.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#667F8A]">
                    {batch.id} · {batch.items.length} employees · Created {formatDate(batch.createdAt)} by{' '}
                    {batch.createdBy}
                  </p>
                </div>
                <div className="flex items-center gap-3.5">
                  <span className="font-ui text-[13px] font-semibold tabular-nums text-[#29343A]">
                    {formatCurrency(batch.totalGross, settings.currency)}
                  </span>
                  <StatusBadge status={batch.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-4">
          {[
            {
              icon: Users,
              title: 'Employee Directory',
              desc: 'Search, filter, add, edit, and export employee compensation profiles.',
              to: '/app/compensation/employees',
            },
            {
              icon: Calculator,
              title: 'Run Calculation Engine',
              desc: 'Launch the 7-step batch calculation workflow with live exception checks.',
              to: '/app/compensation/calculate',
            },
            {
              icon: FileCheck2,
              title: 'Reviews & Approvals',
              desc: 'Submit drafts, approve batches, or return calculations with comments.',
              to: '/app/compensation/approvals',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => navigate(card.to)}
                className="group flex w-full items-start gap-3.5 rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4 text-left transition-colors hover:border-[#667F8A]"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#E7ECEB] text-[#3E515B] group-hover:bg-[#3E515B] group-hover:text-[#FCFBF8] transition-colors">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-[#29343A]">{card.title}</p>
                  <p className="mt-0.5 text-[12px] text-[#667F8A]">{card.desc}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#929995] group-hover:text-[#B77D69]" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
