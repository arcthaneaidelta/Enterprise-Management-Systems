import React, { useMemo, useState } from 'react';
import { Database, Edit2, Plus, Power, Search } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { CatalogItem, CatalogKey } from '../../types';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import {
  FieldWrapper,
  PrimaryButton,
  TextAreaInput,
  TextInput,
} from '../../components/ui/FormFields';

const CATALOG_META: { key: CatalogKey; label: string; scope: string }[] = [
  { key: 'departments', label: 'Departments', scope: 'Workforce & Fleet' },
  { key: 'employeeCategories', label: 'Employee Categories', scope: 'Compensation' },
  { key: 'compensationTypes', label: 'Compensation Types', scope: 'Compensation' },
  { key: 'vehicleCategories', label: 'Vehicle Categories', scope: 'Fleet' },
  { key: 'maintenanceCategories', label: 'Maintenance Categories', scope: 'Fleet' },
  { key: 'inspectionCategories', label: 'Inspection Categories', scope: 'Fleet' },
  { key: 'workshops', label: 'Workshops', scope: 'Shared Directory' },
  { key: 'suppliers', label: 'Suppliers', scope: 'Shared Directory' },
  { key: 'operationalStatuses', label: 'Operational Statuses', scope: 'Platform-Wide' },
];

export const SharedCatalogsPage: React.FC = () => {
  const { catalogs, addCatalogItem, updateCatalogItem, employees, vehicles, workOrders } =
    useVantage();

  const [selectedKey, setSelectedKey] = useState<CatalogKey>('departments');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [form, setForm] = useState({ code: '', name: '', description: '', enabled: true });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeMeta = CATALOG_META.find((m) => m.key === selectedKey)!;

  const activeItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogs
      .filter((c) => c.catalogKey === selectedKey)
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
  }, [catalogs, selectedKey, query]);

  const countUsage = (item: CatalogItem) => {
    if (item.catalogKey === 'departments') {
      return (
        employees.filter((e) => e.department === item.name).length +
        vehicles.filter((v) => v.assignedDepartment === item.name).length
      );
    }
    if (item.catalogKey === 'employeeCategories') {
      return employees.filter((e) => e.category === item.name).length;
    }
    if (item.catalogKey === 'compensationTypes') {
      return employees.filter((e) => e.compensationType === item.name).length;
    }
    if (item.catalogKey === 'vehicleCategories') {
      return vehicles.filter((v) => v.category === item.name).length;
    }
    if (item.catalogKey === 'maintenanceCategories') {
      return workOrders.filter((w) => w.issueCategory === item.name).length;
    }
    if (item.catalogKey === 'operationalStatuses') {
      return vehicles.filter((v) => v.status === item.name).length;
    }
    return 1;
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: `${selectedKey.slice(0, 3).toUpperCase()}-${String(activeItems.length + 1).padStart(2, '0')}`,
      name: '',
      description: '',
      enabled: true,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item: CatalogItem) => {
    setEditing(item);
    setForm({
      code: item.code,
      name: item.name,
      description: item.description,
      enabled: item.enabled,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.code.trim()) errs.code = 'Code is required';
    if (!form.name.trim()) errs.name = 'Name is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (editing) {
      updateCatalogItem(editing.id, {
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        enabled: form.enabled,
      });
    } else {
      addCatalogItem({
        catalogKey: selectedKey,
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        enabled: form.enabled,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared Platform · Master Reference Data"
        title="Shared Catalogs"
        description="Manage centralized lookup catalogs shared across Employee Compensation and Fleet Maintenance. Entries added or toggled here immediately update dependent dropdowns and filters."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add {activeMeta.label.replace(/s$/, '')}
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Catalog Directory Selector */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
            <div className="border-b border-[#E4E2DC] bg-[#F5F3EE]/70 px-4 py-3">
              <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                Catalog Domains (9)
              </span>
            </div>
            <div className="divide-y divide-[#E4E2DC]/60">
              {CATALOG_META.map((cat) => {
                const count = catalogs.filter((c) => c.catalogKey === cat.key).length;
                const active = cat.key === selectedKey;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setSelectedKey(cat.key);
                      setQuery('');
                    }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                      active
                        ? 'bg-[#3E515B] text-[#FCFBF8]'
                        : 'text-[#29343A] hover:bg-[#F5F3EE]'
                    }`}
                  >
                    <div>
                      <p className="text-[13px] font-semibold">{cat.label}</p>
                      <p
                        className={`text-[11px] ${
                          active ? 'text-[#D9CBB8]' : 'text-[#929995]'
                        }`}
                      >
                        {cat.scope}
                      </p>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 font-ui text-[11px] tabular-nums ${
                        active
                          ? 'bg-[#FCFBF8]/15 text-[#FCFBF8]'
                          : 'bg-[#EFECE6] text-[#667F8A]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Catalog Entries Table */}
        <div className="lg:col-span-8 xl:col-span-9">
          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
            <div className="flex flex-col gap-3 border-b border-[#E4E2DC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 text-[#B77D69]" />
                <div>
                  <h2 className="text-[16px] font-semibold text-[#29343A]">
                    {activeMeta.label}
                  </h2>
                  <p className="text-[12px] text-[#667F8A]">
                    Scope: {activeMeta.scope} ·{' '}
                    {activeItems.filter((i) => i.enabled).length} enabled of {activeItems.length}
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929995]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${activeMeta.label.toLowerCase()}...`}
                  className="w-full rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 py-1.5 pl-8.5 pr-3 text-[13px] text-[#29343A] focus:border-[#667F8A] focus:bg-[#FCFBF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                    <th className="px-4 py-2.5">Code</th>
                    <th className="px-4 py-2.5">Name &amp; Description</th>
                    <th className="px-4 py-2.5 text-center">Linked Records</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC]/80 text-[13px]">
                  {activeItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F3EE]/50">
                      <td className="px-4 py-3 font-ui text-[12px] font-semibold text-[#3E515B]">
                        {item.code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#29343A]">{item.name}</p>
                        <p className="text-[12px] text-[#667F8A]">{item.description}</p>
                      </td>
                      <td className="px-4 py-3 text-center font-ui text-[12px] tabular-nums text-[#3E515B]">
                        {countUsage(item)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.enabled ? 'Enabled' : 'Disabled'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
                            title="Edit entry"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCatalogItem(item.id, { enabled: !item.enabled })
                            }
                            className={`rounded border p-1.5 transition-colors ${
                              item.enabled
                                ? 'border-[#E4E2DC] bg-[#FCFBF8] text-[#B77D69] hover:bg-[#F4EAE6]'
                                : 'border-[#C9D8D5] bg-[#E7ECEB] text-[#2D4745]'
                            }`}
                            title={item.enabled ? 'Disable entry' : 'Enable entry'}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-[#929995]">
                        No catalog items match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Catalog Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${activeMeta.label.replace(/s$/, '')}` : `Add ${activeMeta.label.replace(/s$/, '')}`}
        subtitle="Changes propagate immediately to dropdowns and filters in both modules."
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldWrapper label="Catalog Code" required error={errors.code}>
            <TextInput
              value={form.code}
              hasError={!!errors.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="DEP-NEW"
            />
          </FieldWrapper>
          <FieldWrapper label="Entry Name" required error={errors.name}>
            <TextInput
              value={form.name}
              hasError={!!errors.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Intermodal Freight"
            />
          </FieldWrapper>
          <FieldWrapper label="Description">
            <TextAreaInput
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief operational description..."
            />
          </FieldWrapper>
          <label className="flex items-center gap-2.5 text-[13px] text-[#29343A]">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              className="h-4 w-4 accent-[#3E515B]"
            />
            Enabled for active selection across platform forms
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <PrimaryButton type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editing ? 'Save Changes' : 'Add Catalog Entry'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
