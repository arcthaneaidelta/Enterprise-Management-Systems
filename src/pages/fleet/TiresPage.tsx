import React, { useMemo, useState } from 'react';
import { CircleDot, Plus } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { TireCondition, TireRecord } from '../../types';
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
  TextInput,
} from '../../components/ui/FormFields';

export const TiresPage: React.FC = () => {
  const { settings, tires, vehicles, addTire, updateTire } = useVantage();

  const [statusFilter, setStatusFilter] = useState('All');
  const [condFilter, setCondFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    serialNumber: `MIC-29580-${9410 + tires.length}`,
    brand: 'Michelin',
    model: 'X Line Energy Z',
    size: '295/80R22.5',
    status: 'In Stock' as TireRecord['status'],
    assignedVehicleId: '',
    position: '',
    condition: 'Optimal' as TireCondition,
    treadDepthMm: 15.5,
    mileageUsed: 0,
    purchaseCost: 645,
  });

  // Detail & lifecycle drawer
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeTire = useMemo(
    () => tires.find((t) => t.id === activeId) || null,
    [tires, activeId]
  );

  const [assignVehId, setAssignVehId] = useState('');
  const [assignPos, setAssignPos] = useState('Steer Left');
  const [newTread, setNewTread] = useState(10);
  const [newMileage, setNewMileage] = useState(0);
  const [newCondition, setNewCondition] = useState<TireCondition>('Good');

  const openTireDetail = (t: TireRecord) => {
    setActiveId(t.id);
    setAssignVehId(t.assignedVehicleId || vehicles[0]?.id || '');
    setAssignPos(t.position || 'Steer Left');
    setNewTread(t.treadDepthMm);
    setNewMileage(t.mileageUsed);
    setNewCondition(t.condition);
  };

  const filtered = useMemo(
    () =>
      tires.filter((t) => {
        if (statusFilter !== 'All' && t.status !== statusFilter) return false;
        if (condFilter !== 'All' && t.condition !== condFilter) return false;
        return true;
      }),
    [tires, statusFilter, condFilter]
  );

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.serialNumber.trim() || !form.brand.trim()) return;
    addTire({
      serialNumber: form.serialNumber.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      size: form.size.trim(),
      status: form.assignedVehicleId ? 'Installed' : 'In Stock',
      assignedVehicleId: form.assignedVehicleId || undefined,
      position: form.assignedVehicleId ? form.position || 'Steer Left' : undefined,
      installedDate: form.assignedVehicleId ? new Date().toISOString().slice(0, 10) : undefined,
      condition: form.condition,
      treadDepthMm: Number(form.treadDepthMm),
      mileageUsed: Number(form.mileageUsed),
      purchaseCost: Number(form.purchaseCost),
    });
    setCreateOpen(false);
  };

  const columns: ColumnDef<TireRecord>[] = [
    {
      key: 'id',
      header: 'Tire ID / Serial',
      sortable: true,
      render: (t) => (
        <div>
          <p className="font-ui text-[12px] font-semibold text-[#3E515B]">{t.id}</p>
          <p className="text-[11px] text-[#929995]">{t.serialNumber}</p>
        </div>
      ),
    },
    {
      key: 'brand',
      header: 'Brand & Spec',
      sortable: true,
      render: (t) => (
        <div>
          <p className="font-semibold text-[#29343A]">
            {t.brand} {t.model}
          </p>
          <p className="text-[11px] text-[#667F8A]">{t.size}</p>
        </div>
      ),
    },
    {
      key: 'assignedVehicleId',
      header: 'Assignment',
      render: (t) => {
        if (!t.assignedVehicleId) {
          return <span className="text-[12px] text-[#929995]">Central Depot Stock</span>;
        }
        const veh = vehicles.find((v) => v.id === t.assignedVehicleId);
        return (
          <div>
            <p className="font-medium text-[#29343A]">
              {veh?.registrationNumber || t.assignedVehicleId}
            </p>
            <p className="text-[11px] text-[#667F8A]">{t.position}</p>
          </div>
        );
      },
    },
    {
      key: 'treadDepthMm',
      header: 'Tread Depth',
      align: 'right',
      sortable: true,
      render: (t) => (
        <span
          className={`font-semibold tabular-nums ${
            t.treadDepthMm <= 4.5 ? 'text-[#94423A]' : 'text-[#29343A]'
          }`}
        >
          {t.treadDepthMm.toFixed(1)} mm
        </span>
      ),
    },
    {
      key: 'mileageUsed',
      header: 'Mileage Used',
      align: 'right',
      sortable: true,
      render: (t) => (
        <span className="tabular-nums text-[#3E515B]">
          {t.mileageUsed.toLocaleString()} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'condition',
      header: 'Condition',
      sortable: true,
      render: (t) => <StatusBadge status={t.condition} />,
    },
    {
      key: 'status',
      header: 'Lifecycle State',
      sortable: true,
      render: (t) => <StatusBadge status={t.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Tire Lifecycle Control"
        title="Tire Management"
        description="Track serialized tire inventory, axle installations, tread depth inspections, mileage usage, and full replacement timelines."
        actions={
          <PrimaryButton onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Register Tire
          </PrimaryButton>
        }
      />

      {/* Inventory summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Tracked Tires', val: tires.length },
          { label: 'Installed on Fleet', val: tires.filter((t) => t.status === 'Installed').length },
          { label: 'Depot Inventory', val: tires.filter((t) => t.status === 'In Stock').length },
          {
            label: 'Monitor / Replace Soon',
            val: tires.filter((t) => t.condition === 'Monitor' || t.condition === 'Replace Soon').length,
            accent: true,
          },
        ].map((k) => (
          <div key={k.label} className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-4">
            <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">{k.label}</p>
            <p className={`mt-1 text-[24px] font-semibold tabular-nums ${k.accent ? 'text-[#B77D69]' : 'text-[#29343A]'}`}>
              {k.val}
            </p>
          </div>
        ))}
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(t) => t.id}
        onRowClick={openTireDetail}
        searchPlaceholder="Search by ID, serial, brand, model, or vehicle..."
        searchFilter={(t, q) => {
          const veh = vehicles.find((v) => v.id === t.assignedVehicleId);
          return (
            t.id.toLowerCase().includes(q) ||
            t.serialNumber.toLowerCase().includes(q) ||
            `${t.brand} ${t.model}`.toLowerCase().includes(q) ||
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
              <option value="All">All States</option>
              <option value="Installed">Installed</option>
              <option value="In Stock">In Stock</option>
              <option value="In Repair">In Repair</option>
              <option value="Retired">Retired</option>
            </SelectInput>
            <SelectInput
              value={condFilter}
              onChange={(e) => setCondFilter(e.target.value)}
              className="w-40 py-1.5 text-[12px]"
            >
              <option value="All">All Conditions</option>
              <option value="Optimal">Optimal</option>
              <option value="Good">Good</option>
              <option value="Monitor">Monitor</option>
              <option value="Replace Soon">Replace Soon</option>
              <option value="Retired">Retired</option>
            </SelectInput>
          </>
        }
      />

      {/* Register Tire Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register New Tire Asset"
        size="md"
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Serial Number" required>
              <TextInput
                required
                value={form.serialNumber}
                onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Brand" required>
              <TextInput
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Model" required>
              <TextInput
                required
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Tire Size">
              <TextInput
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Initial Tread Depth (mm)">
              <TextInput
                type="number"
                step="0.1"
                value={form.treadDepthMm}
                onChange={(e) => setForm({ ...form, treadDepthMm: Number(e.target.value) })}
              />
            </FieldWrapper>
            <FieldWrapper label="Unit Purchase Cost ($)">
              <TextInput
                type="number"
                value={form.purchaseCost}
                onChange={(e) => setForm({ ...form, purchaseCost: Number(e.target.value) })}
              />
            </FieldWrapper>
            <FieldWrapper label="Immediate Vehicle Assignment (Optional)">
              <SelectInput
                value={form.assignedVehicleId}
                onChange={(e) => setForm({ ...form, assignedVehicleId: e.target.value })}
              >
                <option value="">Keep in Central Depot Stock</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} — {v.make} {v.model}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            {form.assignedVehicleId && (
              <FieldWrapper label="Axle Position">
                <SelectInput
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                >
                  {['Steer Left', 'Steer Right', 'Drive Axle L1', 'Drive Axle R1', 'Rear Left Outer', 'Rear Right Outer'].map(
                    (p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    )
                  )}
                </SelectInput>
              </FieldWrapper>
            )}
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <PrimaryButton type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">Register Tire</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Tire Lifecycle & Assignment Drawer */}
      <Drawer
        open={!!activeTire}
        onClose={() => setActiveId(null)}
        title={activeTire ? `${activeTire.id} · ${activeTire.brand} ${activeTire.model}` : ''}
        subtitle={activeTire ? `${activeTire.serialNumber} · ${activeTire.size}` : ''}
      >
        {activeTire && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase text-[#929995]">State</p>
                <div className="mt-1.5">
                  <StatusBadge status={activeTire.status} />
                </div>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase text-[#929995]">Tread</p>
                <p className="mt-1 text-[17px] font-semibold tabular-nums text-[#29343A]">
                  {activeTire.treadDepthMm.toFixed(1)} mm
                </p>
              </div>
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-3">
                <p className="font-ui text-[10px] uppercase text-[#929995]">Unit Cost</p>
                <p className="mt-1 text-[17px] font-semibold tabular-nums text-[#29343A]">
                  {formatCurrency(activeTire.purchaseCost, settings.currency)}
                </p>
              </div>
            </div>

            {/* Assign or Remove Tire */}
            <div className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-4 space-y-3">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3E515B]">
                Vehicle Assignment
              </p>
              {activeTire.status === 'Installed' ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] text-[#29343A]">
                    Installed on{' '}
                    <strong>
                      {vehicles.find((v) => v.id === activeTire.assignedVehicleId)?.registrationNumber ||
                        activeTire.assignedVehicleId}
                    </strong>{' '}
                    ({activeTire.position})
                  </p>
                  <PrimaryButton
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      updateTire(
                        activeTire.id,
                        {
                          status: 'In Stock',
                          assignedVehicleId: undefined,
                          position: undefined,
                          removedDate: new Date().toISOString().slice(0, 10),
                        },
                        {
                          event: 'Removed',
                          vehicleId: activeTire.assignedVehicleId,
                          note: `Removed from ${activeTire.assignedVehicleId} (${activeTire.position}) and returned to stock`,
                        }
                      )
                    }
                  >
                    Remove to Stock
                  </PrimaryButton>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectInput value={assignVehId} onChange={(e) => setAssignVehId(e.target.value)}>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registrationNumber}
                      </option>
                    ))}
                  </SelectInput>
                  <SelectInput value={assignPos} onChange={(e) => setAssignPos(e.target.value)}>
                    {['Steer Left', 'Steer Right', 'Drive Axle L1', 'Drive Axle R1', 'Rear Left Outer', 'Rear Right Outer'].map(
                      (p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      )
                    )}
                  </SelectInput>
                  <div className="sm:col-span-2">
                    <PrimaryButton
                      size="sm"
                      onClick={() =>
                        updateTire(
                          activeTire.id,
                          {
                            status: 'Installed',
                            assignedVehicleId: assignVehId,
                            position: assignPos,
                            installedDate: new Date().toISOString().slice(0, 10),
                          },
                          {
                            event: 'Installed',
                            vehicleId: assignVehId,
                            position: assignPos,
                            note: `Installed on ${assignVehId} at ${assignPos}`,
                          }
                        )
                      }
                    >
                      Assign &amp; Install on Vehicle
                    </PrimaryButton>
                  </div>
                </div>
              )}
            </div>

            {/* Record Condition & Mileage */}
            <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 space-y-3">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3E515B]">
                Update Inspection Condition &amp; Mileage
              </p>
              <div className="grid grid-cols-3 gap-3">
                <FieldWrapper label="Condition">
                  <SelectInput
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as TireCondition)}
                  >
                    {['Optimal', 'Good', 'Monitor', 'Replace Soon', 'Retired'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </SelectInput>
                </FieldWrapper>
                <FieldWrapper label="Tread (mm)">
                  <TextInput
                    type="number"
                    step="0.1"
                    value={newTread}
                    onChange={(e) => setNewTread(Number(e.target.value))}
                  />
                </FieldWrapper>
                <FieldWrapper label="Mileage (km)">
                  <TextInput
                    type="number"
                    value={newMileage}
                    onChange={(e) => setNewMileage(Number(e.target.value))}
                  />
                </FieldWrapper>
              </div>
              <PrimaryButton
                size="sm"
                variant="terracotta"
                onClick={() =>
                  updateTire(
                    activeTire.id,
                    {
                      condition: newCondition,
                      treadDepthMm: newTread,
                      mileageUsed: newMileage,
                      status: newCondition === 'Retired' ? 'Retired' : activeTire.status,
                    },
                    {
                      event: newCondition === 'Retired' ? 'Replaced' : 'Inspected',
                      vehicleId: activeTire.assignedVehicleId,
                      note: `Updated condition to ${newCondition} (${newTread.toFixed(1)}mm, ${newMileage.toLocaleString()} km)`,
                    }
                  )
                }
              >
                Save Condition Update
              </PrimaryButton>
            </div>

            {/* Clean Tire Lifecycle Timeline */}
            <div className="border-t border-[#E4E2DC] pt-5">
              <div className="flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-[#B77D69]" />
                <h3 className="text-[14px] font-semibold text-[#29343A]">
                  Tire Lifecycle History ({activeTire.history.length})
                </h3>
              </div>
              <div className="mt-4 space-y-0">
                {activeTire.history.map((h, idx) => (
                  <div key={h.id} className="flex gap-3.5 pb-4">
                    <div className="flex flex-col items-center">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#3E515B]" />
                      {idx < activeTire.history.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-[#E4E2DC]" />
                      )}
                    </div>
                    <div className="flex-1 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#29343A]">{h.event}</span>
                        <span className="font-ui text-[11px] text-[#929995]">
                          {formatDate(h.date)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#667F8A]">{h.note}</p>
                      {h.mileage !== undefined && (
                        <p className="mt-0.5 font-ui text-[11px] text-[#929995]">
                          Odometer: {h.mileage.toLocaleString()} km
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
