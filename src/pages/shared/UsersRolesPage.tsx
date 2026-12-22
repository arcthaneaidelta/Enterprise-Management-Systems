import React from 'react';
import { Check, Shield } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { DemoRole } from '../../types';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PrimaryButton } from '../../components/ui/FormFields';

const PERMISSIONS_MATRIX: { capability: string; admin: boolean; comp: boolean; fleet: boolean }[] = [
  { capability: 'Executive Overview & Cross-Platform Metrics', admin: true, comp: true, fleet: true },
  { capability: 'Employee Directory, Routes & Trips', admin: true, comp: true, fleet: false },
  { capability: 'Compensation Rules & Calculation Engine', admin: true, comp: true, fleet: false },
  { capability: 'Batch Approval & Executive Sign-Off', admin: true, comp: true, fleet: false },
  { capability: 'Vehicle Directory & Inspections', admin: true, comp: false, fleet: true },
  { capability: 'Preventive Schedules, Work Orders & Tires', admin: true, comp: false, fleet: true },
  { capability: 'Shared Catalog Governance', admin: true, comp: true, fleet: true },
  { capability: 'Users, Roles & Workspace Administration', admin: true, comp: false, fleet: false },
];

export const UsersRolesPage: React.FC = () => {
  const { users, currentRole, switchRole } = useVantage();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration · Role-Based Experience"
        title="Users & Roles"
        description="Explore VANTAGE's frontend role-based navigation and action demonstration across Administrator, Compensation Manager, and Fleet Manager personas."
      />

      {/* Active Role Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {(
          [
            {
              role: 'Administrator' as DemoRole,
              desc: 'Full operational oversight across both modules, shared catalogs, unified reporting, and settings.',
            },
            {
              role: 'Compensation Manager' as DemoRole,
              desc: 'Dedicated access to employee records, routes, compensation rules, batch calculations, and approvals.',
            },
            {
              role: 'Fleet Manager' as DemoRole,
              desc: 'Operational control of vehicles, checklists, preventive calendars, corrective work orders, tires, and workshops.',
            },
          ]
        ).map((item) => {
          const active = currentRole === item.role;
          return (
            <div
              key={item.role}
              className={`flex flex-col justify-between rounded-lg border p-5 transition-colors ${
                active
                  ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                  : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#29343A]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <Shield className={`h-4 w-4 ${active ? 'text-[#D9CBB8]' : 'text-[#667F8A]'}`} />
                  {active && (
                    <span className="rounded bg-[#B77D69] px-2 py-0.5 font-ui text-[10px] font-semibold uppercase tracking-wider text-[#FCFBF8]">
                      Active Session
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-[16px] font-semibold">{item.role}</h3>
                <p
                  className={`mt-1.5 text-[12px] leading-relaxed ${
                    active ? 'text-[#E7ECEB]/80' : 'text-[#667F8A]'
                  }`}
                >
                  {item.desc}
                </p>
              </div>
              <div className="mt-5">
                <PrimaryButton
                  variant={active ? 'secondary' : 'primary'}
                  size="sm"
                  disabled={active}
                  onClick={() => switchRole(item.role)}
                  className="w-full"
                >
                  {active ? 'Current Demo Role' : `Switch to ${item.role}`}
                </PrimaryButton>
              </div>
            </div>
          );
        })}
      </div>

      {/* Directory */}
      <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        <div className="border-b border-[#E4E2DC] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#29343A]">Workspace Demo Accounts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                <th className="px-5 py-2.5">User</th>
                <th className="px-5 py-2.5">Assigned Role</th>
                <th className="px-5 py-2.5">Department</th>
                <th className="px-5 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DC]/80">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F5F3EE]/50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded bg-[#E7ECEB] text-[11px] font-bold text-[#3E515B]">
                        {u.initials}
                      </span>
                      <div>
                        <p className="font-semibold text-[#29343A]">{u.name}</p>
                        <p className="text-[11px] text-[#667F8A]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-medium text-[#3E515B]">{u.role}</td>
                  <td className="px-5 py-3 text-[#667F8A]">{u.department}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-ui text-[12px] text-[#929995]">
                    {u.lastActive}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Matrix */}
      <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        <div className="border-b border-[#E4E2DC] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#29343A]">
            Demonstration Access Matrix
          </h2>
          <p className="text-[12px] text-[#667F8A]">
            Frontend persona simulation only — not production authentication enforcement.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                <th className="px-5 py-2.5">Platform Capability</th>
                <th className="px-5 py-2.5 text-center">Administrator</th>
                <th className="px-5 py-2.5 text-center">Compensation Mgr</th>
                <th className="px-5 py-2.5 text-center">Fleet Manager</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DC]/80">
              {PERMISSIONS_MATRIX.map((row) => (
                <tr key={row.capability}>
                  <td className="px-5 py-3 text-[#29343A]">{row.capability}</td>
                  {[row.admin, row.comp, row.fleet].map((allowed, i) => (
                    <td key={i} className="px-5 py-3 text-center">
                      {allowed ? (
                        <Check className="mx-auto h-4 w-4 text-[#4D7872]" />
                      ) : (
                        <span className="text-[#C7C4BC]">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
