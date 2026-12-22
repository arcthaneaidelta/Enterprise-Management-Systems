import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Edit2, List, Plus } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { MaintenanceSchedule } from '../../types';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { ColumnDef, DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/ui/FormFields';

export const PreventiveMaintenancePage: React.FC = () => {
  const {
    settings,
    vehicles,
    schedules,
    addSchedule,
    updateSchedule,
    completeSchedule,
    getCatalogOptions,
  } = useVantage();

  const maintCategories = getCatalogOptions('maintenanceCategories');

  const [layout, setLayout] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState('All');
  const [triggerFilter, setTriggerFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceSchedule | null>(null);

  const [form, setForm] = useState({
    vehicleId: vehicles[0]?.id || '',
    maintenanceType: '',
    category: maintCategories[0] || 'Powertrain & Fluids',
    triggerType: 'Combined' as MaintenanceSchedule['triggerType'],
    dueDate: '2027-01-20',
    dueMileage: 150000,
    lastServiceDate: '2026-09-15',
    priority: 'Medium' as MaintenanceSchedule['priority'],
    status: 'Scheduled' as MaintenanceSchedule['status'],
    estimatedCost: 950,
    notes: '',
  });

  const filtered = useMemo(
    () =>
      schedules.filter((s) => {
        if (statusFilter !== 'All' && s.status !== statusFilter) return false;
        if (triggerFilter !== 'All' && s.triggerType !== triggerFilter) return false;
        return true;
      }),
    [schedules, statusFilter, triggerFilter]
  );

  // Calendar grouping by month/date
  const calendarGroups = useMemo(() => {
    const map = new Map<string, MaintenanceSchedule[]>();
    [...filtered]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .forEach((s) => {
        const key = s.dueDate.slice(0, 7); // YYYY-MM
        const list = map.get(key) || [];
        list.push(s);
        map.set(key, list);
      });
    return Array.from(map.entries());
  }, [filtered]);

  const openCreate = () => {
    setEditing(null);
    const v = vehicles[0];
    setForm({
      vehicleId: v?.id || '',
      maintenanceType: '',
      category: maintCategories[0] || 'Powertrain & Fluids',
      triggerType: 'Combined',
      dueDate: '2027-01-25',
      dueMileage: (v?.currentMileage || 100000) + 10000,
      lastServiceDate: new Date().toISOString().slice(0, 10),
      priority: 'Medium',
      status: 'Scheduled',
      estimatedCost: 950,
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (s: MaintenanceSchedule, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditing(s);
    setForm({
      vehicleId: s.vehicleId,
      maintenanceType: s.maintenanceType,
      category: s.category,
      triggerType: s.triggerType,
      dueDate: s.dueDate,
      dueMileage: s.dueMileage,
      lastServiceDate: s.lastServiceDate,
      priority: s.priority,
      status: s.status,
      estimatedCost: s.estimatedCost,
      notes: s.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.maintenanceType.trim() || !form.vehicleId) return;
    if (editing) {
      updateSchedule(editing.id, {
        ...form,
        dueMileage: Number(form.dueMileage),
        estimatedCost: Number(form.estimatedCost),
      });
    } else {
      addSchedule({
        ...form,
        dueMileage: Number(form.dueMileage),
        estimatedCost: Number(form.estimatedCost),
      });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<MaintenanceSchedule>[] = [
    {
      key: 'vehicleId',
      header: 'Vehicle',
      sortable: true,
      render: (s) => {
        const veh = vehicles.find((v) => v.id === s.vehicleId);
        return (
          <div>
            <p className="font-semibold text-[#29343A]">{veh?.registrationNumber || s.vehicleId}</p>
            <p className="text-[11px] text-[#667F8A]">{s.id} · {s.triggerType}</p>
          </div>
        );
      },
    },
    {
      key: 'maintenanceType',
      header: 'Maintenance Type',
      sortable: true,
      render: (s) => (
        <div>
          <p className="font-medium text-[#29343A]">{s.maintenanceType}</p>
          <p className="text-[11px] text-[#929995]">{s.category}</p>
        </div>
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      render: (s) => <span className="text-[#3E515B]">{formatDate(s.dueDate)}</span>,
    },
    {
      key: 'dueMileage',
      header: 'Due Mileage',
      align: 'right',
      sortable: true,
      render: (s) => (
        <span className="tabular-nums text-[#3E515B]">
          {s.dueMileage.toLocaleString()} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'lastServiceDate',
      header: 'Last Service',
      hideOnMobile: true,
      render: (s) => <span className="text-[12px] text-[#667F8A]">{formatDate(s.lastServiceDate)}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (s) => <StatusBadge status={s.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (s) => (
        <div className="inline-flex items-center gap-1.5">
          {s.status !== 'Completed' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                completeSchedule(s.id);
              }}
              className="inline-flex items-center gap-1 rounded border border-[#C9D8D5] bg-[#E7ECEB] px-2 py-1 text-[11px] font-medium text-[#2D4745] hover:bg-[#D7E4E1]"
              title="Mark maintenance completed"
            >
              <CheckCircle2 className="h-3 w-3" />
              Complete
            </button>
          )}
          <button
            type="button"
            onClick={(e) => openEdit(s, e)}
            className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
            title="Edit schedule"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Scheduled Service Intervals"
        title="Preventive Maintenance"
        description="Track mileage-based and time-based preventive schedules across list and calendar layouts."
        actions={
          <>
            <div className="flex rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-0.5">
              <button
                type="button"
                onClick={() => setLayout('list')}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium ${
                  layout === 'list'
                    ? 'bg-[#3E515B] text-[#FCFBF8]'
                    : 'text-[#667F8A] hover:text-[#29343A]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setLayout('calendar')}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium ${
                  layout === 'calendar'
                    ? 'bg-[#3E515B] text-[#FCFBF8]'
                    : 'text-[#667F8A] hover:text-[#29343A]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Calendar
              </button>
            </div>
            <PrimaryButton onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create Schedule
            </PrimaryButton>
          </>
        }
      />

      {/* Quick status KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Overdue', count: schedules.filter((s) => s.status === 'Overdue').length, tone: 'text-[#94423A]' },
          { label: 'Due Soon', count: schedules.filter((s) => s.status === 'Due Soon').length, tone: 'text-[#B77D69]' },
          { label: 'Scheduled', count: schedules.filter((s) => s.status === 'Scheduled').length, tone: 'text-[#3E515B]' },
          { label: 'Completed', count: schedules.filter((s) => s.status === 'Completed').length, tone: 'text-[#2D4745]' },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4">
            <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">{item.label}</p>
            <p className={`mt-1 text-[24px] font-semibold tabular-nums ${item.tone}`}>{item.count}</p>
          </div>
        ))}
      </div>

      {layout === 'list' ? (
        <DataTable
          data={filtered}
          columns={columns}
          rowKey={(s) => s.id}
          onRowClick={(s) => openEdit(s)}
          searchPlaceholder="Search schedules by vehicle, maintenance type, or category..."
          searchFilter={(s, q) => {
            const veh = vehicles.find((v) => v.id === s.vehicleId);
            return (
              s.id.toLowerCase().includes(q) ||
              s.maintenanceType.toLowerCase().includes(q) ||
              s.category.toLowerCase().includes(q) ||
              (veh?.registrationNumber.toLowerCase().includes(q) ?? false)
            );
          }}
          toolbarExtra={
            <>
              <SelectInput
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-36 py-1.5 text-[12px]"
              >
                <option value="All">All Statuses</option>
                <option value="Overdue">Overdue</option>
                <option value="Due Soon">Due Soon</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
              </SelectInput>
              <SelectInput
                value={triggerFilter}
                onChange={(e) => setTriggerFilter(e.target.value)}
                className="w-40 py-1.5 text-[12px]"
              >
                <option value="All">All Triggers</option>
                <option value="Mileage-Based">Mileage-Based</option>
                <option value="Time-Based">Time-Based</option>
                <option value="Combined">Combined</option>
              </SelectInput>
            </>
          }
        />
      ) : (
        /* Calendar-Style Schedule Layout */
        <div className="space-y-6">
          {calendarGroups.map(([monthKey, items]) => {
            const monthLabel = new Date(`${monthKey}-01T00:00:00`).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            });
            return (
              <div key={monthKey} className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
                <h2 className="border-b border-[#E4E2DC] pb-3 text-[15px] font-semibold text-[#29343A]">
                  {monthLabel} ({items.length} scheduled services)
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((s) => {
                    const veh = vehicles.find((v) => v.id === s.vehicleId);
                    const dayNum = s.dueDate.slice(8, 10);
                    return (
                      <div
                        key={s.id}
                        className="flex flex-col justify-between rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/55 p-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-10 w-10 flex-col items-center justify-center rounded border border-[#E4E2DC] bg-[#FCFBF8] font-ui">
                                <span className="text-[14px] font-bold leading-none text-[#29343A]">
                                  {dayNum}
                                </span>
                                <span className="text-[9px] uppercase text-[#929995]">
                                  {monthLabel.slice(0, 3)}
                                </span>
                              </span>
                              <div>
                                <p className="text-[13px] font-semibold text-[#29343A]">
                                  {veh?.registrationNumber || s.vehicleId}
                                </p>
                                <p className="text-[11px] text-[#667F8A]">{s.triggerType}</p>
                              </div>
                            </div>
                            <StatusBadge status={s.status} />
                          </div>
                          <p className="mt-3 text-[13px] font-medium text-[#29343A]">
                            {s.maintenanceType}
                          </p>
                          <p className="mt-1 text-[11px] text-[#667F8A]">
                            Threshold: {s.dueMileage.toLocaleString()} {settings.distanceUnit} · Est.{' '}
                            {formatCurrency(s.estimatedCost, settings.currency)}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#E4E2DC] pt-3">
                          <PrimaryButton size="sm" variant="secondary" onClick={() => openEdit(s)}>
                            Edit
                          </PrimaryButton>
                          {s.status !== 'Completed' && (
                            <PrimaryButton size="sm" onClick={() => completeSchedule(s.id)}>
                              Mark Completed
                            </PrimaryButton>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Schedule Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Schedule · ${editing.id}` : 'Create Preventive Maintenance Schedule'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Vehicle" required>
              <SelectInput
                value={form.vehicleId}
                onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} — {v.make} {v.model}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Maintenance Category (Shared Catalog)">
              <SelectInput
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {maintCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Maintenance Type / Service Name" required>
              <TextInput
                required
                value={form.maintenanceType}
                onChange={(e) => setForm({ ...form, maintenanceType: e.target.value })}
                placeholder="e.g. 160,000 km Axle & Brake Inspection"
              />
            </FieldWrapper>
            <FieldWrapper label="Trigger Basis">
              <SelectInput
                value={form.triggerType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    triggerType: e.target.value as MaintenanceSchedule['triggerType'],
                  })
                }
              >
                <option value="Mileage-Based">Mileage-Based</option>
                <option value="Time-Based">Time-Based</option>
                <option value="Combined">Combined (Time or Mileage)</option>
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Due Date" required>
              <TextInput
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Due Mileage Threshold (km)" required>
              <TextInput
                type="number"
                required
                value={form.dueMileage}
                onChange={(e) => setForm({ ...form, dueMileage: Number(e.target.value) })}
              />
            </FieldWrapper>
            <FieldWrapper label="Priority">
              <SelectInput
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as MaintenanceSchedule['priority'] })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Estimated Cost ($)">
              <TextInput
                type="number"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
              />
            </FieldWrapper>
          </div>
          <FieldWrapper label="Service Scope Notes">
            <TextAreaInput
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </FieldWrapper>
          <div className="flex justify-end gap-2.5 pt-2">
            <PrimaryButton type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editing ? 'Save Schedule' : 'Create Schedule'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
