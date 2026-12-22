import React, { useMemo, useState } from 'react';
import { Edit2, Mail, MapPin, Phone, Plus } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { Supplier } from '../../types';
import { formatCurrency } from '../../services/exportUtils';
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

const SERVICE_CATEGORIES: Supplier['serviceCategory'][] = [
  'Authorized Heavy Workshop',
  'Tire & Alignment Specialist',
  'Diagnostics & Electrical',
  'Refrigeration & Bodywork',
  'OEM Parts Distributor',
  'Preventive Service Center',
];

export const SuppliersPage: React.FC = () => {
  const { settings, suppliers, workOrders, vehicles, addSupplier, updateSupplier } = useVantage();

  const [catFilter, setCatFilter] = useState('All');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);

  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    serviceCategory: SERVICE_CATEGORIES[0],
    phone: '',
    email: '',
    location: '',
    status: 'Active' as Supplier['status'],
    rating: 4.7,
    hourlyRate: 130,
  });

  const filtered = useMemo(
    () =>
      catFilter === 'All'
        ? suppliers
        : suppliers.filter((s) => s.serviceCategory === catFilter),
    [suppliers, catFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      contactPerson: '',
      serviceCategory: SERVICE_CATEGORIES[0],
      phone: '+1 (312) 555-0299',
      email: '',
      location: '',
      status: 'Active',
      rating: 4.7,
      hourlyRate: 130,
    });
    setModalOpen(true);
  };

  const openEdit = (s: Supplier, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(s);
    setForm({
      name: s.name,
      contactPerson: s.contactPerson,
      serviceCategory: s.serviceCategory,
      phone: s.phone,
      email: s.email,
      location: s.location,
      status: s.status,
      rating: s.rating,
      hourlyRate: s.hourlyRate,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactPerson.trim()) return;
    if (editing) {
      updateSupplier(editing.id, {
        ...form,
        rating: Number(form.rating),
        hourlyRate: Number(form.hourlyRate),
      });
    } else {
      addSupplier({
        ...form,
        rating: Number(form.rating),
        hourlyRate: Number(form.hourlyRate),
      });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<Supplier>[] = [
    {
      key: 'name',
      header: 'Supplier / Workshop',
      sortable: true,
      render: (s) => (
        <div>
          <p className="font-semibold text-[#29343A]">{s.name}</p>
          <p className="text-[11px] text-[#667F8A]">{s.id} · {s.location}</p>
        </div>
      ),
    },
    {
      key: 'serviceCategory',
      header: 'Service Category',
      sortable: true,
      render: (s) => <span className="text-[12px] text-[#3E515B]">{s.serviceCategory}</span>,
    },
    {
      key: 'contactPerson',
      header: 'Contact Person',
      hideOnMobile: true,
      render: (s) => (
        <div>
          <p className="font-medium text-[#29343A]">{s.contactPerson}</p>
          <p className="text-[11px] text-[#929995]">{s.phone}</p>
        </div>
      ),
    },
    {
      key: 'orders',
      header: 'Work Orders',
      align: 'center',
      sortable: true,
      sortValue: (s) => workOrders.filter((w) => w.workshopId === s.id).length,
      render: (s) => (
        <span className="font-ui font-semibold tabular-nums text-[#29343A]">
          {workOrders.filter((w) => w.workshopId === s.id).length}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'edit',
      header: '',
      align: 'right',
      render: (s) => (
        <button
          type="button"
          onClick={(e) => openEdit(s, e)}
          className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
          title="Edit supplier"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  const associatedOrders = useMemo(
    () =>
      selectedSupplier
        ? workOrders.filter((w) => w.workshopId === selectedSupplier.id)
        : [],
    [selectedSupplier, workOrders]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet & Shared Directory · Vendor Network"
        title="Workshops & Suppliers"
        description="Maintain authorized repair centers, tire specialists, and OEM parts suppliers linked directly to corrective work orders."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Supplier / Workshop
          </PrimaryButton>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(s) => s.id}
        onRowClick={(s) => setSelectedSupplier(s)}
        searchPlaceholder="Search workshops by name, contact, location, or specialty..."
        searchFilter={(s, q) =>
          s.name.toLowerCase().includes(q) ||
          s.contactPerson.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.serviceCategory.toLowerCase().includes(q)
        }
        toolbarExtra={
          <SelectInput
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-56 py-1.5 text-[12px]"
          >
            <option value="All">All Service Categories</option>
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectInput>
        }
      />

      {/* Supplier Detail Drawer with Associated Work Orders */}
      <Drawer
        open={!!selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        title={selectedSupplier?.name || ''}
        subtitle={selectedSupplier?.serviceCategory || ''}
      >
        {selectedSupplier && (
          <div className="space-y-5">
            <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 space-y-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#29343A]">{selectedSupplier.contactPerson}</span>
                <StatusBadge status={selectedSupplier.status} />
              </div>
              <p className="flex items-center gap-2 text-[#667F8A]">
                <Phone className="h-3.5 w-3.5" />
                {selectedSupplier.phone}
              </p>
              <p className="flex items-center gap-2 text-[#667F8A]">
                <Mail className="h-3.5 w-3.5" />
                {selectedSupplier.email}
              </p>
              <p className="flex items-center gap-2 text-[#667F8A]">
                <MapPin className="h-3.5 w-3.5" />
                {selectedSupplier.location}
              </p>
            </div>

            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                Associated Work Orders ({associatedOrders.length})
              </p>
              <div className="mt-2.5 space-y-2.5">
                {associatedOrders.map((wo) => {
                  const veh = vehicles.find((v) => v.id === wo.vehicleId);
                  return (
                    <div
                      key={wo.id}
                      className="rounded-md border border-[#E4E2DC] bg-[#FCFBF8] p-3.5 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#29343A]">
                          {wo.id} · {veh?.registrationNumber || wo.vehicleId}
                        </span>
                        <StatusBadge status={wo.status} />
                      </div>
                      <p className="mt-1 text-[#3E515B]">{wo.issueSummary}</p>
                      <p className="mt-1 font-ui text-[11px] text-[#929995]">
                        Cost: {formatCurrency(wo.actualCost ?? wo.estimatedCost, settings.currency)}
                      </p>
                    </div>
                  );
                })}
                {associatedOrders.length === 0 && (
                  <p className="py-6 text-center text-[12px] text-[#929995]">
                    No work orders currently assigned to this supplier.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add / Edit Supplier Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Supplier · ${editing.id}` : 'Add Workshop / Supplier'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Supplier / Workshop Name" required>
              <TextInput
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Service Category" required>
              <SelectInput
                value={form.serviceCategory}
                onChange={(e) =>
                  setForm({
                    ...form,
                    serviceCategory: e.target.value as Supplier['serviceCategory'],
                  })
                }
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Contact Person" required>
              <TextInput
                required
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Phone">
              <TextInput
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Email">
              <TextInput
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Location">
              <TextInput
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Status">
              <SelectInput
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Supplier['status'] })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Workshop Labor Rate ($ / hr)">
              <TextInput
                type="number"
                value={form.hourlyRate}
                onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })}
              />
            </FieldWrapper>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <PrimaryButton type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editing ? 'Save Supplier' : 'Add Supplier'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
