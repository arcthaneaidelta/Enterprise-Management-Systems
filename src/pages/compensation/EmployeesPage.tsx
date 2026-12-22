import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Plus } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { CompensationType, Employee, EmploymentStatus } from '../../types';
import { exportToCsv, formatCurrency, formatDate } from '../../services/exportUtils';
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

export const EmployeesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    employees,
    routes,
    addEmployee,
    updateEmployee,
    getCatalogOptions,
    pushToast,
  } = useVantage();

  const departmentOptions = getCatalogOptions('departments');
  const categoryOptions = getCatalogOptions('employeeCategories');
  const compTypeOptions = getCatalogOptions('compensationTypes');

  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [compFilter, setCompFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    id: '',
    fullName: '',
    email: '',
    phone: '',
    department: departmentOptions[0] || 'Long-Haul Freight',
    category: categoryOptions[0] || 'Commercial Driver',
    position: '',
    status: 'Active' as EmploymentStatus,
    joiningDate: '2026-12-01',
    compensationType: (compTypeOptions[0] || 'Distance-Based') as CompensationType,
    assignedRouteId: routes[0]?.id || 'RT-01',
    baseCompensation: 3200,
    location: 'Chicago Hub',
  });

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (compFilter !== 'All' && e.compensationType !== compFilter) return false;
      return true;
    });
  }, [employees, deptFilter, statusFilter, compFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      id: `EMP-${1001 + employees.length}`,
      fullName: '',
      email: '',
      phone: '+1 (312) 555-0199',
      department: departmentOptions[0] || 'Long-Haul Freight',
      category: categoryOptions[0] || 'Commercial Driver',
      position: '',
      status: 'Active',
      joiningDate: new Date().toISOString().slice(0, 10),
      compensationType: (compTypeOptions[0] || 'Distance-Based') as CompensationType,
      assignedRouteId: routes[0]?.id || 'RT-01',
      baseCompensation: 3200,
      location: 'Chicago Hub',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(emp);
    setForm({
      id: emp.id,
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone,
      department: emp.department,
      category: emp.category,
      position: emp.position,
      status: emp.status,
      joiningDate: emp.joiningDate,
      compensationType: emp.compensationType,
      assignedRouteId: emp.assignedRouteId,
      baseCompensation: emp.baseCompensation,
      location: emp.location,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.id.trim()) errs.id = 'Employee ID is required';
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!form.email.trim() || !form.email.includes('@')) errs.email = 'Valid email is required';
    if (!form.position.trim()) errs.position = 'Position is required';
    if (!form.baseCompensation || form.baseCompensation <= 0)
      errs.baseCompensation = 'Base compensation must be positive';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editing) {
      updateEmployee(editing.id, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        department: form.department,
        category: form.category,
        position: form.position.trim(),
        status: form.status,
        joiningDate: form.joiningDate,
        compensationType: form.compensationType,
        assignedRouteId: form.assignedRouteId,
        baseCompensation: Number(form.baseCompensation),
        location: form.location,
      });
    } else {
      addEmployee({
        id: form.id.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        department: form.department,
        category: form.category,
        position: form.position.trim(),
        status: form.status,
        joiningDate: form.joiningDate,
        compensationType: form.compensationType,
        assignedRouteId: form.assignedRouteId,
        baseCompensation: Number(form.baseCompensation),
        location: form.location,
      });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<Employee>[] = [
    {
      key: 'id',
      header: 'Employee ID',
      sortable: true,
      render: (e) => (
        <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{e.id}</span>
      ),
    },
    {
      key: 'fullName',
      header: 'Employee Name',
      sortable: true,
      render: (e) => (
        <div>
          <p className="font-semibold text-[#29343A]">{e.fullName}</p>
          <p className="text-[11px] text-[#929995]">{e.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      hideOnMobile: true,
      render: (e) => <span className="text-[#3E515B]">{e.department}</span>,
    },
    {
      key: 'position',
      header: 'Position',
      sortable: true,
      hideOnMobile: true,
      render: (e) => <span className="text-[#667F8A]">{e.position}</span>,
    },
    {
      key: 'assignedRouteId',
      header: 'Assigned Route',
      sortable: true,
      hideOnMobile: true,
      render: (e) => {
        const rt = routes.find((r) => r.id === e.assignedRouteId);
        return (
          <span className="text-[12px] text-[#3E515B]">
            {rt ? rt.name : e.assignedRouteId}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (e) => <StatusBadge status={e.status} />,
    },
    {
      key: 'compensationType',
      header: 'Compensation Type',
      sortable: true,
      render: (e) => (
        <span className="rounded bg-[#EFECE6] px-2 py-0.5 font-ui text-[11px] font-medium text-[#3E515B]">
          {e.compensationType}
        </span>
      ),
    },
    {
      key: 'lastCalculatedAmount',
      header: 'Last Calculation',
      align: 'right',
      sortable: true,
      sortValue: (e) => e.lastCalculatedAmount,
      render: (e) => (
        <div className="text-right">
          <p className="font-semibold text-[#29343A] tabular-nums">
            {formatCurrency(e.lastCalculatedAmount, settings.currency)}
          </p>
          <p className="text-[10px] text-[#929995]">{formatDate(e.lastCalculationDate)}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (e) => (
        <button
          type="button"
          onClick={(ev) => openEdit(e, ev)}
          className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-1.5 text-[#3E515B] hover:bg-[#E7ECEB]"
          title="Edit employee"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  const handleExport = () => {
    exportToCsv(
      'vantage-employees.csv',
      filtered.map((e) => ({
        id: e.id,
        fullName: e.fullName,
        email: e.email,
        department: e.department,
        position: e.position,
        route: routes.find((r) => r.id === e.assignedRouteId)?.name || e.assignedRouteId,
        status: e.status,
        compensationType: e.compensationType,
        baseCompensation: e.baseCompensation,
        lastCalculatedAmount: e.lastCalculatedAmount,
      }))
    );
    pushToast({ type: 'success', title: 'Employee directory exported to CSV' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Directory"
        title="Employee Directory"
        description="Manage workforce profiles, assigned operational corridors, compensation structures, and employment status."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Employee
          </PrimaryButton>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(e) => e.id}
        onRowClick={(e) => navigate(`/app/compensation/employees/${e.id}`)}
        searchPlaceholder="Search by name, ID, email, or position..."
        searchFilter={(e, q) =>
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q)
        }
        onExportCsv={handleExport}
        toolbarExtra={
          <>
            <SelectInput
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-44 py-1.5 text-[12px]"
              aria-label="Filter by department"
            >
              <option value="All">All Departments</option>
              {departmentOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-36 py-1.5 text-[12px]"
              aria-label="Filter by employment status"
            >
              <option value="All">All Statuses</option>
              {['Active', 'On Leave', 'Probation', 'Inactive'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={compFilter}
              onChange={(e) => setCompFilter(e.target.value)}
              className="w-44 py-1.5 text-[12px]"
              aria-label="Filter by compensation type"
            >
              <option value="All">All Comp Types</option>
              {compTypeOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectInput>
          </>
        }
      />

      {/* Create / Edit Employee Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Employee · ${editing.id}` : 'Add Employee Record'}
        subtitle="Departments and compensation types synchronize dynamically with Shared Catalogs."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrapper label="Employee ID" required error={errors.id}>
              <TextInput
                value={form.id}
                disabled={!!editing}
                hasError={!!errors.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Full Name" required error={errors.fullName}>
              <TextInput
                value={form.fullName}
                hasError={!!errors.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Jordan Alvarez"
              />
            </FieldWrapper>
            <FieldWrapper label="Work Email" required error={errors.email}>
              <TextInput
                type="email"
                value={form.email}
                hasError={!!errors.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="j.alvarez@vantage-demo.io"
              />
            </FieldWrapper>
            <FieldWrapper label="Position / Title" required error={errors.position}>
              <TextInput
                value={form.position}
                hasError={!!errors.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                placeholder="e.g. Interstate Freight Operator"
              />
            </FieldWrapper>
            <FieldWrapper label="Department (Shared Catalog)" required>
              <SelectInput
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              >
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Employee Category">
              <SelectInput
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Employment Status" required>
              <SelectInput
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as EmploymentStatus })
                }
              >
                {['Active', 'On Leave', 'Probation', 'Inactive'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Joining Date" required>
              <TextInput
                type="date"
                value={form.joiningDate}
                onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              />
            </FieldWrapper>
            <FieldWrapper label="Compensation Type" required>
              <SelectInput
                value={form.compensationType}
                onChange={(e) =>
                  setForm({ ...form, compensationType: e.target.value as CompensationType })
                }
              >
                {compTypeOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Assigned Route" required>
              <SelectInput
                value={form.assignedRouteId}
                onChange={(e) => setForm({ ...form, assignedRouteId: e.target.value })}
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — {r.name}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Base Compensation ($)" required error={errors.baseCompensation}>
              <TextInput
                type="number"
                value={form.baseCompensation}
                hasError={!!errors.baseCompensation}
                onChange={(e) =>
                  setForm({ ...form, baseCompensation: Number(e.target.value) })
                }
              />
            </FieldWrapper>
            <FieldWrapper label="Base Location / Hub">
              <TextInput
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </FieldWrapper>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E4E2DC] pt-4">
            <PrimaryButton type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit">
              {editing ? 'Save Employee Changes' : 'Create Employee'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
