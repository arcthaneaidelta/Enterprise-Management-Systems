import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Plus, Wrench } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { WorkOrder, WorkOrderStatus } from '../../types';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { ColumnDef, DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Drawer } from '../../components/ui/Drawer';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/ui/FormFields';

const WO_STATUSES: WorkOrderStatus[] = [
  'Reported',
  'Diagnosed',
  'Awaiting Parts',
  'In Progress',
  'Completed',
  'Closed',
];

export const WorkOrdersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    settings,
    vehicles,
    suppliers,
    workOrders,
    addWorkOrder,
    updateWorkOrderStatus,
    addWorkOrderComment,
    updateWorkOrderParts,
    getCatalogOptions,
  } = useVantage();

  const maintCategories = getCatalogOptions('maintenanceCategories');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Create modal
  const prefillVehicle = searchParams.get('vehicle') || vehicles[0]?.id || '';
  const [createOpen, setCreateOpen] = useState(!!searchParams.get('vehicle'));
  const [form, setForm] = useState({
    vehicleId: prefillVehicle,
    issueCategory: maintCategories[0] || 'Brakes & Suspension',
    issueSummary: '',
    problemDescription: '',
    diagnosis: 'Pending workshop intake diagnosis',
    priority: 'High' as WorkOrder['priority'],
    createdDate: new Date().toISOString().slice(0, 10),
    workshopId: suppliers[0]?.id || '',
    estimatedCost: 1200,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Detail drawer state
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeWO = useMemo(
    () => workOrders.find((w) => w.id === activeId) || null,
    [workOrders, activeId]
  );
  const [nextStatus, setNextStatus] = useState<WorkOrderStatus>('In Progress');
  const [actualCostInput, setActualCostInput] = useState<string>('');
  const [statusNote, setStatusNote] = useState('');
  const [commentText, setCommentText] = useState('');
  const [partForm, setPartForm] = useState({ name: '', quantity: 1, unitCost: 120 });

  const openDetail = (wo: WorkOrder) => {
    setActiveId(wo.id);
    setNextStatus(wo.status);
    setActualCostInput(wo.actualCost !== undefined ? String(wo.actualCost) : String(wo.estimatedCost));
    setStatusNote('');
    setCommentText('');
  };

  const filtered = useMemo(
    () =>
      workOrders.filter((w) => {
        if (statusFilter !== 'All' && w.status !== statusFilter) return false;
        if (priorityFilter !== 'All' && w.priority !== priorityFilter) return false;
        return true;
      }),
    [workOrders, statusFilter, priorityFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.issueSummary.trim()) errs.issueSummary = 'Issue summary is required';
    if (!form.problemDescription.trim()) errs.problemDescription = 'Problem description is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const created = addWorkOrder({
      vehicleId: form.vehicleId,
      issueCategory: form.issueCategory,
      issueSummary: form.issueSummary.trim(),
      problemDescription: form.problemDescription.trim(),
      diagnosis: form.diagnosis.trim(),
      workshopId: form.workshopId,
      priority: form.priority,
      status: 'Reported',
      estimatedCost: Number(form.estimatedCost) || 0,
      createdDate: form.createdDate,
      notes: form.notes.trim(),
    });
    setCreateOpen(false);
    setForm({ ...form, issueSummary: '', problemDescription: '', notes: '' });
    openDetail(created);
  };

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWO) return;
    const parsedActual =
      nextStatus === 'Completed' || nextStatus === 'Closed'
        ? Number(actualCostInput) || activeWO.estimatedCost
        : undefined;
    updateWorkOrderStatus(activeWO.id, nextStatus, statusNote, parsedActual);
    setStatusNote('');
  };

  const handleAddPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWO || !partForm.name.trim()) return;
    updateWorkOrderParts(activeWO.id, {
      name: partForm.name.trim(),
      quantity: Math.max(1, Number(partForm.quantity) || 1),
      unitCost: Number(partForm.unitCost) || 0,
    });
    setPartForm({ name: '', quantity: 1, unitCost: 120 });
  };

  const columns: ColumnDef<WorkOrder>[] = [
    {
      key: 'id',
      header: 'Work Order ID',
      sortable: true,
      render: (w) => <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{w.id}</span>,
    },
    {
      key: 'vehicleId',
      header: 'Vehicle',
      sortable: true,
      render: (w) => {
        const veh = vehicles.find((v) => v.id === w.vehicleId);
        return (
          <div>
            <p className="font-semibold text-[#29343A]">{veh?.registrationNumber || w.vehicleId}</p>
            <p className="text-[11px] text-[#667F8A]">{w.issueCategory}</p>
          </div>
        );
      },
    },
    {
      key: 'issueSummary',
      header: 'Issue',
      render: (w) => <p className="max-w-xs truncate font-medium text-[#29343A]">{w.issueSummary}</p>,
    },
    {
      key: 'workshopId',
      header: 'Workshop',
      hideOnMobile: true,
      render: (w) => {
        const sup = suppliers.find((s) => s.id === w.workshopId);
        return <span className="text-[12px] text-[#667F8A]">{sup?.name || w.workshopId}</span>;
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (w) => <StatusBadge status={w.priority} />,
    },
    {
      key: 'estimatedCost',
      header: 'Est. / Actual Cost',
      align: 'right',
      sortable: true,
      render: (w) => (
        <div className="text-right tabular-nums">
          <p className="font-semibold text-[#29343A]">
            {formatCurrency(w.actualCost ?? w.estimatedCost, settings.currency)}
          </p>
          <p className="text-[10px] text-[#929995]">
            {w.actualCost !== undefined ? 'Actual' : 'Estimated'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (w) => <StatusBadge status={w.status} />,
    },
    {
      key: 'createdDate',
      header: 'Created',
      hideOnMobile: true,
      sortable: true,
      render: (w) => <span className="text-[12px] text-[#667F8A]">{formatDate(w.createdDate)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Corrective Repairs"
        title="Corrective Maintenance & Work Orders"
        description="Log mechanical issues, assign partner workshops, manage status transitions, track parts, and record actual repair costs."
        actions={
          <PrimaryButton variant="terracotta" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Work Order
          </PrimaryButton>
        }
      />

      {/* Lifecycle Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {WO_STATUSES.map((st) => {
          const count = workOrders.filter((w) => w.status === st).length;
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(active ? 'All' : st)}
              className={`rounded-md border p-3 text-left transition-colors ${
                active
                  ? 'border-[#3E515B] bg-[#3E515B] text-[#FCFBF8]'
                  : 'border-[#E4E2DC] bg-[#FCFBF8] hover:border-[#667F8A]'
              }`}
            >
              <p className={`font-ui text-[10px] uppercase tracking-wider ${active ? 'text-[#D9CBB8]' : 'text-[#667F8A]'}`}>
                {st}
              </p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums">{count}</p>
            </button>
          );
        })}
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(w) => w.id}
        onRowClick={openDetail}
        searchPlaceholder="Search work orders by ID, vehicle, issue, or workshop..."
        searchFilter={(w, q) => {
          const veh = vehicles.find((v) => v.id === w.vehicleId);
          const sup = suppliers.find((s) => s.id === w.workshopId);
          return (
            w.id.toLowerCase().includes(q) ||
            w.issueSummary.toLowerCase().includes(q) ||
            w.issueCategory.toLowerCase().includes(q) ||
            (veh?.registrationNumber.toLowerCase().includes(q) ?? false) ||
            (sup?.name.toLowerCase().includes(q) ?? false)
          );
        }}
        toolbarExtra={
          <>
            <SelectInput
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-40 py-1.5 text-[12px]"
            >
              <option value="All">All Statuses</option>
              {WO_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-36 py-1.5 text-[12px]"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </SelectInput>
          </>
        }
      />

      {/* Create Work Order Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Corrective Maintenance Work Order"
        subtitle="Creates a tracked workshop ticket and updates vehicle operational status."
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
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
            <FieldWrapper label="Issue Category (Shared Catalog)" required>
              <SelectInput
                value={form.issueCategory}
                onChange={(e) => setForm({ ...form, issueCategory: e.target.value })}
              >
                {maintCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Issue Headline" required error={errors.issueSummary}>
              <TextInput
                value={form.issueSummary}
                hasError={!!errors.issueSummary}
                onChange={(e) => setForm({ ...form, issueSummary: e.target.value })}
                placeholder="e.g. Air compressor pressure drop on rear axle"
              />
            </FieldWrapper>
            <FieldWrapper label="Assigned Workshop" required>
              <SelectInput
                value={form.workshopId}
                onChange={(e) => setForm({ ...form, workshopId: e.target.value })}
              >
                {suppliers
                  .filter((s) => s.status === 'Active')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.serviceCategory})
                    </option>
                  ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Priority" required>
              <SelectInput
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as WorkOrder['priority'] })
                }
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Estimated Cost ($)" required>
              <TextInput
                type="number"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
              />
            </FieldWrapper>
            <FieldWrapper label="Reported Date">
              <TextInput
                type="date"
                value={form.createdDate}
                onChange={(e) => setForm({ ...form, createdDate: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Initial Diagnosis">
              <TextInput
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              />
            </FieldWrapper>
          </div>
          <FieldWrapper label="Problem Description" required error={errors.problemDescription}>
            <TextAreaInput
              value={form.problemDescription}
              hasError={!!errors.problemDescription}
              onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
              placeholder="Detail symptoms, driver notes, or inspection reference..."
            />
          </FieldWrapper>
          <FieldWrapper label="Workshop Notes">
            <TextInput
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Dispatch urgency, towing info, warranty coverage..."
            />
          </FieldWrapper>
          <div className="flex justify-end gap-2.5 border-t border-[#E4E2DC] pt-4">
            <PrimaryButton type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit" variant="terracotta">
              <Wrench className="h-4 w-4" />
              Create Work Order
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Work Order Detail Drawer */}
      <Drawer
        open={!!activeWO}
        onClose={() => setActiveId(null)}
        title={activeWO ? `${activeWO.id} · ${activeWO.issueSummary}` : ''}
        subtitle={
          activeWO
            ? `${vehicles.find((v) => v.id === activeWO.vehicleId)?.registrationNumber || activeWO.vehicleId} · ${suppliers.find((s) => s.id === activeWO.workshopId)?.name || activeWO.workshopId}`
            : ''
        }
        widthClass="max-w-2xl"
      >
        {activeWO && (
          <div className="space-y-6">
            {/* Status & Costs Summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Status</p>
                <div className="mt-1.5">
                  <StatusBadge status={activeWO.status} />
                </div>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Estimated</p>
                <p className="mt-1 text-[17px] font-semibold tabular-nums text-[#29343A]">
                  {formatCurrency(activeWO.estimatedCost, settings.currency)}
                </p>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Actual Cost</p>
                <p className="mt-1 text-[17px] font-semibold tabular-nums text-[#B77D69]">
                  {activeWO.actualCost !== undefined
                    ? formatCurrency(activeWO.actualCost, settings.currency)
                    : 'Pending'}
                </p>
              </div>
            </div>

            {/* Problem & Diagnosis */}
            <div className="space-y-3 rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-4 text-[13px]">
              <div>
                <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#929995]">
                  Reported Issue
                </p>
                <p className="mt-1 text-[#29343A]">{activeWO.problemDescription}</p>
              </div>
              <div className="border-t border-[#E4E2DC]/70 pt-2.5">
                <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#929995]">
                  Technical Diagnosis
                </p>
                <p className="mt-1 text-[#3E515B]">{activeWO.diagnosis}</p>
              </div>
            </div>

            {/* Update Status & Record Actual Cost */}
            <form
              onSubmit={handleUpdateStatus}
              className="space-y-3 rounded-md border border-[#3E515B]/25 bg-[#E7ECEB]/40 p-4"
            >
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3E515B]">
                Update Work Order Status
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldWrapper label="New Status">
                  <SelectInput
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as WorkOrderStatus)}
                  >
                    {WO_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </SelectInput>
                </FieldWrapper>
                {(nextStatus === 'Completed' || nextStatus === 'Closed') && (
                  <FieldWrapper label="Record Actual Cost ($)" required>
                    <TextInput
                      type="number"
                      required
                      value={actualCostInput}
                      onChange={(e) => setActualCostInput(e.target.value)}
                    />
                  </FieldWrapper>
                )}
              </div>
              <FieldWrapper label="Transition Note">
                <TextInput
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Describe repair step, parts receipt, or final QA check..."
                />
              </FieldWrapper>
              <div className="flex justify-end">
                <PrimaryButton type="submit" size="sm" variant="terracotta">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Apply Status Update
                </PrimaryButton>
              </div>
            </form>

            {/* Parts Used */}
            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                Parts Used ({activeWO.partsUsed.length})
              </p>
              <div className="mt-2 divide-y divide-[#E4E2DC] rounded-md border border-[#E4E2DC]">
                {activeWO.partsUsed.map((p, i) => (
                  <div key={i} className="flex items-center justify-between px-3.5 py-2 text-[12px]">
                    <span className="font-medium text-[#29343A]">
                      {p.name} <span className="text-[#929995]">×{p.quantity}</span>
                    </span>
                    <span className="tabular-nums font-semibold text-[#3E515B]">
                      {formatCurrency(p.quantity * p.unitCost, settings.currency)}
                    </span>
                  </div>
                ))}
                {activeWO.partsUsed.length === 0 && (
                  <p className="px-3.5 py-3 text-[12px] text-[#929995]">No parts billed yet.</p>
                )}
              </div>
              <form onSubmit={handleAddPart} className="mt-2.5 flex flex-wrap gap-2">
                <TextInput
                  value={partForm.name}
                  onChange={(e) => setPartForm({ ...partForm, name: e.target.value })}
                  placeholder="Add part name..."
                  className="flex-1 min-w-[160px] py-1.5 text-[12px]"
                />
                <TextInput
                  type="number"
                  min={1}
                  value={partForm.quantity}
                  onChange={(e) => setPartForm({ ...partForm, quantity: Number(e.target.value) })}
                  className="w-16 py-1.5 text-[12px]"
                  aria-label="Part quantity"
                />
                <TextInput
                  type="number"
                  value={partForm.unitCost}
                  onChange={(e) => setPartForm({ ...partForm, unitCost: Number(e.target.value) })}
                  className="w-24 py-1.5 text-[12px]"
                  aria-label="Unit cost"
                />
                <PrimaryButton type="submit" size="sm" variant="secondary">
                  Add Part
                </PrimaryButton>
              </form>
            </div>

            {/* Activity Timeline + Comment */}
            <div className="border-t border-[#E4E2DC] pt-5">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                Work Order Activity Timeline ({activeWO.timeline.length})
              </p>
              <div className="mt-3 space-y-3">
                {activeWO.timeline.map((entry) => (
                  <div key={entry.id} className="flex gap-3 text-[12px]">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#B77D69]" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#29343A]">{entry.action}</span>
                        <span className="font-ui text-[11px] text-[#929995]">{entry.date}</span>
                      </div>
                      {entry.note && <p className="mt-0.5 text-[#667F8A]">{entry.note}</p>}
                      <p className="mt-0.5 text-[11px] text-[#929995]">Actor: {entry.actor}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <TextInput
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add technician or coordinator comment..."
                  className="flex-1"
                />
                <PrimaryButton
                  size="sm"
                  variant="secondary"
                  disabled={!commentText.trim()}
                  onClick={() => {
                    addWorkOrderComment(activeWO.id, commentText);
                    setCommentText('');
                  }}
                >
                  Log Note
                </PrimaryButton>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
