import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Plus } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { Vehicle, VehicleCategory, VehicleOperationalStatus } from '../../types';
import { exportToCsv, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { ColumnDef, DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextInput,
} from '../../components/ui/FormFields';

const IMAGE_BY_CATEGORY: Record<string, string> = {
  'Heavy Freight Tractor': '/images/vehicle-freight.jpg',
  'Box Truck': '/images/vehicle-box.jpg',
  'Refrigerated Carrier': '/images/vehicle-box.jpg',
  'Cargo Delivery Van': '/images/vehicle-van.jpg',
  'Utility Service Van': '/images/vehicle-service.jpg',
};

export const VehiclesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    vehicles,
    employees,
    addVehicle,
    updateVehicle,
    getCatalogOptions,
    pushToast,
  } = useVantage();

  const categoryOptions = getCatalogOptions('vehicleCategories');
  const departmentOptions = getCatalogOptions('departments');
  const statusOptions = getCatalogOptions('operationalStatuses');

  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    registrationNumber: '',
    make: '',
    model: '',
    year: 2025,
    vin: '',
    category: (categoryOptions[0] || 'Heavy Freight Tractor') as VehicleCategory,
    assignedDepartment: departmentOptions[0] || 'Long-Haul Freight',
    assignedDriverId: '',
    currentMileage: 12000,
    fuelType: 'Diesel' as Vehicle['fuelType'],
    lastInspectionDate: new Date().toISOString().slice(0, 10),
    nextMaintenanceDate: '2027-02-15',
    status: 'Operational' as VehicleOperationalStatus,
    depotLocation: 'Chicago Central Hub',
    purchaseDate: '2025-01-15',
  });

  const filtered = useMemo(
    () =>
      vehicles.filter((v) => {
        if (statusFilter !== 'All' && v.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && v.category !== categoryFilter) return false;
        return true;
      }),
    [vehicles, statusFilter, categoryFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      registrationNumber: `VTG-${4401 + vehicles.length}-IL`,
      make: 'Volvo',
      model: '',
      year: 2025,
      vin: `YV2RT40A0SA81${4401 + vehicles.length}`,
      category: (categoryOptions[0] || 'Heavy Freight Tractor') as VehicleCategory,
      assignedDepartment: departmentOptions[0] || 'Long-Haul Freight',
      assignedDriverId: '',
      currentMileage: 1000,
      fuelType: 'Diesel',
      lastInspectionDate: new Date().toISOString().slice(0, 10),
      nextMaintenanceDate: '2027-02-15',
      status: 'Operational',
      depotLocation: 'Chicago Central Hub',
      purchaseDate: new Date().toISOString().slice(0, 10),
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(v);
    setForm({
      registrationNumber: v.registrationNumber,
      make: v.make,
      model: v.model,
      year: v.year,
      vin: v.vin,
      category: v.category,
      assignedDepartment: v.assignedDepartment,
      assignedDriverId: v.assignedDriverId || '',
      currentMileage: v.currentMileage,
      fuelType: v.fuelType,
      lastInspectionDate: v.lastInspectionDate,
      nextMaintenanceDate: v.nextMaintenanceDate,
      status: v.status,
      depotLocation: v.depotLocation,
      purchaseDate: v.purchaseDate,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.registrationNumber.trim()) errs.registrationNumber = 'Registration is required';
    if (!form.make.trim()) errs.make = 'Make is required';
    if (!form.model.trim()) errs.model = 'Model is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const imgUrl = IMAGE_BY_CATEGORY[form.category] || '/images/vehicle-freight.jpg';
    if (editing) {
      updateVehicle(editing.id, {
        ...form,
        year: Number(form.year),
        currentMileage: Number(form.currentMileage),
        assignedDriverId: form.assignedDriverId || undefined,
        imageUrl: imgUrl,
      });
    } else {
      addVehicle({
        ...form,
        year: Number(form.year),
        currentMileage: Number(form.currentMileage),
        assignedDriverId: form.assignedDriverId || undefined,
        imageUrl: imgUrl,
      });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<Vehicle>[] = [
    {
      key: 'id',
      header: 'Vehicle ID',
      sortable: true,
      render: (v) => (
        <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{v.id}</span>
      ),
    },
    {
      key: 'registrationNumber',
      header: 'Registration',
      sortable: true,
      render: (v) => (
        <div className="flex items-center gap-3">
          <img
            src={v.imageUrl}
            alt={`${v.make} ${v.model}`}
            className="hidden h-9 w-14 rounded border border-[#E4E2DC] object-cover sm:block"
          />
          <div>
            <p className="font-semibold text-[#29343A]">{v.registrationNumber}</p>
            <p className="text-[11px] text-[#667F8A]">
              {v.year} {v.make} {v.model}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      hideOnMobile: true,
      render: (v) => <span className="text-[12px] text-[#3E515B]">{v.category}</span>,
    },
    {
      key: 'assignedDepartment',
      header: 'Department',
      sortable: true,
      hideOnMobile: true,
      render: (v) => <span className="text-[12px] text-[#667F8A]">{v.assignedDepartment}</span>,
    },
    {
      key: 'currentMileage',
      header: 'Current Mileage',
      align: 'right',
      sortable: true,
      render: (v) => (
        <span className="font-semibold tabular-nums text-[#29343A]">
          {v.currentMileage.toLocaleString()} {settings.distanceUnit}
        </span>
      ),
    },
    {
      key: 'lastInspectionDate',
      header: 'Last Inspection',
      sortable: true,
      hideOnMobile: true,
      render: (v) => <span className="text-[12px] text-[#667F8A]">{formatDate(v.lastInspectionDate)}</span>,
    },
    {
      key: 'nextMaintenanceDate',
      header: 'Next Maintenance',
      sortable: true,
      hideOnMobile: true,
      render: (v) => <span className="text-[12px] text-[#3E515B]">{formatDate(v.nextMaintenanceDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (v) => <StatusBadge status={v.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (v) => (
        <button
          type="button"
          onClick={(e) => openEdit(v, e)}
          className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
          title="Edit vehicle"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  const handleExport = () => {
    exportToCsv(
      'vantage-fleet-vehicles.csv',
      filtered.map((v) => ({
        id: v.id,
        registration: v.registrationNumber,
        makeModel: `${v.year} ${v.make} ${v.model}`,
        category: v.category,
        department: v.assignedDepartment,
        mileage: v.currentMileage,
        lastInspection: v.lastInspectionDate,
        nextMaintenance: v.nextMaintenanceDate,
        status: v.status,
      }))
    );
    pushToast({ type: 'success', title: 'Vehicle directory exported to CSV' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Asset Directory"
        title="Vehicle Directory"
        description="Inspect commercial vehicles, odometer mileage, operational status, and maintenance readiness."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Vehicle
          </PrimaryButton>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(v) => v.id}
        onRowClick={(v) => navigate(`/app/fleet/vehicles/${v.id}`)}
        searchPlaceholder="Search by ID, registration, make, model, or depot..."
        searchFilter={(v, q) =>
          v.id.toLowerCase().includes(q) ||
          v.registrationNumber.toLowerCase().includes(q) ||
          `${v.make} ${v.model}`.toLowerCase().includes(q) ||
          v.assignedDepartment.toLowerCase().includes(q) ||
          v.depotLocation.toLowerCase().includes(q)
        }
        onExportCsv={handleExport}
        toolbarExtra={
          <>
            <SelectInput
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-44 py-1.5 text-[12px]"
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-48 py-1.5 text-[12px]"
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectInput>
          </>
        }
      />

      {/* Add / Edit Vehicle Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Vehicle · ${editing.id}` : 'Register Fleet Vehicle'}
        subtitle="Categories, departments, and statuses pull dynamically from Shared Catalogs."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Registration Number" required error={errors.registrationNumber}>
              <TextInput
                value={form.registrationNumber}
                hasError={!!errors.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="VIN">
              <TextInput
                value={form.vin}
                onChange={(e) => setForm({ ...form, vin: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Make" required error={errors.make}>
              <TextInput
                value={form.make}
                hasError={!!errors.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                placeholder="Volvo, Mercedes-Benz, Isuzu..."
              />
            </FieldWrapper>
            <FieldWrapper label="Model" required error={errors.model}>
              <TextInput
                value={form.model}
                hasError={!!errors.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="FH16 540 Tractor"
              />
            </FieldWrapper>
            <FieldWrapper label="Model Year">
              <TextInput
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              />
            </FieldWrapper>
            <FieldWrapper label="Vehicle Category (Shared Catalog)">
              <SelectInput
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as VehicleCategory })
                }
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Assigned Department (Shared Catalog)">
              <SelectInput
                value={form.assignedDepartment}
                onChange={(e) => setForm({ ...form, assignedDepartment: e.target.value })}
              >
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Primary Driver (Workforce Link)">
              <SelectInput
                value={form.assignedDriverId}
                onChange={(e) => setForm({ ...form, assignedDriverId: e.target.value })}
              >
                <option value="">Unassigned / Pool Unit</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} ({e.id})
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Current Mileage (km)">
              <TextInput
                type="number"
                value={form.currentMileage}
                onChange={(e) =>
                  setForm({ ...form, currentMileage: Number(e.target.value) })
                }
              />
            </FieldWrapper>
            <FieldWrapper label="Operational Status">
              <SelectInput
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as VehicleOperationalStatus })
                }
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Next Scheduled Maintenance">
              <TextInput
                type="date"
                value={form.nextMaintenanceDate}
                onChange={(e) => setForm({ ...form, nextMaintenanceDate: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Home Depot Location">
              <TextInput
                value={form.depotLocation}
                onChange={(e) => setForm({ ...form, depotLocation: e.target.value })}
              />
            </FieldWrapper>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E4E2DC] pt-4">
            <PrimaryButton type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editing ? 'Save Vehicle' : 'Register Vehicle'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
