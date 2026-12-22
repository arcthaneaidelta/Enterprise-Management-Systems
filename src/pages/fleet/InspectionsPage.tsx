import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Plus,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import {
  ChecklistStatus,
  InspectionChecklistItem,
  InspectionRecord,
  InspectionType,
} from '../../types';
import { DEFAULT_CHECKLIST_TEMPLATE } from '../../data/seedData';
import { formatDate } from '../../services/exportUtils';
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

const CATEGORIES = ['Exterior', 'Mechanical', 'Safety', 'Tires'] as const;
const STATUS_OPTIONS: ChecklistStatus[] = [
  'Pass',
  'Attention Required',
  'Failed',
  'Not Applicable',
];

export const InspectionsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    currentUser,
    vehicles,
    inspections,
    addInspection,
    getCatalogOptions,
  } = useVantage();

  const inspectionTypes = getCatalogOptions('inspectionCategories');
  const [typeFilter, setTypeFilter] = useState('All');
  const [resultFilter, setResultFilter] = useState('All');
  const [viewRecord, setViewRecord] = useState<InspectionRecord | null>(null);

  // Interactive Inspection Checklist Modal
  const initialVehId = searchParams.get('vehicle') || vehicles[0]?.id || '';
  const [wizardOpen, setWizardOpen] = useState(!!searchParams.get('vehicle'));

  const [vehicleId, setVehicleId] = useState(initialVehId);
  const [inspectionType, setInspectionType] = useState<InspectionType>('Routine Inspection');
  const [inspector, setInspector] = useState(currentUser.name);
  const [mileage, setMileage] = useState<number>(
    vehicles.find((v) => v.id === initialVehId)?.currentMileage || 100000
  );
  const [notes, setNotes] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>();
  const [photoPreviewName, setPhotoPreviewName] = useState<string | undefined>();

  const [checklist, setChecklist] = useState<InspectionChecklistItem[]>(() =>
    DEFAULT_CHECKLIST_TEMPLATE.map((item) => ({ ...item, status: 'Pass', note: '' }))
  );

  const openNewInspection = () => {
    const v = vehicles[0];
    setVehicleId(v?.id || '');
    setMileage(v?.currentMileage || 0);
    setInspectionType('Routine Inspection');
    setInspector(currentUser.name);
    setNotes('');
    setPhotoPreviewUrl(undefined);
    setPhotoPreviewName(undefined);
    setChecklist(
      DEFAULT_CHECKLIST_TEMPLATE.map((item) => ({ ...item, status: 'Pass', note: '' }))
    );
    setWizardOpen(true);
  };

  const setItemStatus = (id: string, status: ChecklistStatus) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const setItemNote = (id: string, note: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note } : item))
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoPreviewName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const summary = useMemo(() => {
    const failed = checklist.filter((c) => c.status === 'Failed');
    const attention = checklist.filter((c) => c.status === 'Attention Required');
    const passed = checklist.filter((c) => c.status === 'Pass');
    const outcome: InspectionRecord['result'] =
      failed.length > 0
        ? 'Failed'
        : attention.length > 0
          ? 'Attention Required'
          : 'Passed';
    return { failed, attention, passed, outcome };
  }, [checklist]);

  const handleSubmitInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId) return;
    const today = new Date().toISOString().slice(0, 10);
    const nextDate = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);

    addInspection({
      vehicleId,
      type: inspectionType,
      date: today,
      inspector: inspector.trim() || currentUser.name,
      result: summary.outcome,
      nextInspectionDate: nextDate,
      mileageAtInspection: Number(mileage) || 0,
      checklist,
      notes:
        notes.trim() ||
        (summary.outcome === 'Passed'
          ? 'All multi-point inspection items verified.'
          : `${summary.failed.length} failed, ${summary.attention.length} requiring attention.`),
      photoPreviewName,
      photoPreviewUrl,
    });
    setWizardOpen(false);
  };

  const filtered = useMemo(
    () =>
      inspections.filter((i) => {
        if (typeFilter !== 'All' && i.type !== typeFilter) return false;
        if (resultFilter !== 'All' && i.result !== resultFilter) return false;
        return true;
      }),
    [inspections, typeFilter, resultFilter]
  );

  const columns: ColumnDef<InspectionRecord>[] = [
    {
      key: 'id',
      header: 'Reference',
      sortable: true,
      render: (i) => <span className="font-ui text-[12px] font-semibold text-[#3E515B]">{i.id}</span>,
    },
    {
      key: 'vehicleId',
      header: 'Vehicle',
      sortable: true,
      render: (i) => {
        const veh = vehicles.find((v) => v.id === i.vehicleId);
        return (
          <div>
            <p className="font-semibold text-[#29343A]">{veh?.registrationNumber || i.vehicleId}</p>
            <p className="text-[11px] text-[#667F8A]">
              {veh ? `${veh.make} ${veh.model}` : ''}
            </p>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Inspection Type',
      sortable: true,
      render: (i) => <span className="text-[#3E515B]">{i.type}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (i) => <span className="text-[#667F8A]">{formatDate(i.date)}</span>,
    },
    {
      key: 'inspector',
      header: 'Inspector',
      hideOnMobile: true,
      render: (i) => <span className="text-[#3E515B]">{i.inspector}</span>,
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (i) => <StatusBadge status={i.result} />,
    },
    {
      key: 'nextInspectionDate',
      header: 'Next Inspection',
      hideOnMobile: true,
      render: (i) => <span className="text-[12px] text-[#667F8A]">{formatDate(i.nextInspectionDate)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet Management · Compliance & Safety"
        title="Inspection Management"
        description="Conduct structured 14-point Exterior, Mechanical, Safety, and Tire inspections with automatic defect summaries."
        actions={
          <PrimaryButton variant="terracotta" onClick={openNewInspection}>
            <Plus className="h-4 w-4" />
            Start New Inspection
          </PrimaryButton>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(i) => i.id}
        onRowClick={(i) => setViewRecord(i)}
        searchPlaceholder="Search inspections by reference, vehicle, or inspector..."
        searchFilter={(i, q) => {
          const veh = vehicles.find((v) => v.id === i.vehicleId);
          return (
            i.id.toLowerCase().includes(q) ||
            i.inspector.toLowerCase().includes(q) ||
            i.type.toLowerCase().includes(q) ||
            (veh?.registrationNumber.toLowerCase().includes(q) ?? false)
          );
        }}
        toolbarExtra={
          <>
            <SelectInput
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-48 py-1.5 text-[12px]"
            >
              <option value="All">All Inspection Types</option>
              {inspectionTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="w-40 py-1.5 text-[12px]"
            >
              <option value="All">All Results</option>
              <option value="Passed">Passed</option>
              <option value="Attention Required">Attention Required</option>
              <option value="Failed">Failed</option>
            </SelectInput>
          </>
        }
      />

      {/* Interactive 14-Point Inspection Checklist Modal */}
      <Modal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Interactive Vehicle Inspection Checklist"
        subtitle="Evaluate Exterior, Mechanical, Safety, and Tire items. Outcome scores update automatically."
        size="xl"
      >
        <form onSubmit={handleSubmitInspection} className="space-y-6">
          {/* Header fields */}
          <div className="grid grid-cols-1 gap-4 rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <FieldWrapper label="Vehicle" required>
              <SelectInput
                value={vehicleId}
                onChange={(e) => {
                  const vid = e.target.value;
                  setVehicleId(vid);
                  const found = vehicles.find((v) => v.id === vid);
                  if (found) setMileage(found.currentMileage);
                }}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} ({v.make} {v.model})
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Inspection Type" required>
              <SelectInput
                value={inspectionType}
                onChange={(e) => setInspectionType(e.target.value as InspectionType)}
              >
                {inspectionTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </SelectInput>
            </FieldWrapper>
            <FieldWrapper label="Assigned Inspector" required>
              <TextInput
                value={inspector}
                onChange={(e) => setInspector(e.target.value)}
              />
            </FieldWrapper>
            <FieldWrapper label="Odometer Reading (km)" required>
              <TextInput
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
              />
            </FieldWrapper>
          </div>

          {/* Structured Categories Checklist */}
          <div className="space-y-5">
            {CATEGORIES.map((cat) => {
              const items = checklist.filter((c) => c.category === cat);
              return (
                <div key={cat} className="overflow-hidden rounded-md border border-[#E4E2DC]">
                  <div className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 px-4 py-2.5">
                    <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3E515B]">
                      {cat} ({items.length} checkpoints)
                    </span>
                  </div>
                  <div className="divide-y divide-[#E4E2DC]/70 bg-[#FCFBF8]">
                    {items.map((item) => (
                      <div key={item.id} className="p-3.5">
                        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                          <span className="text-[13px] font-medium text-[#29343A]">
                            {item.label}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {STATUS_OPTIONS.map((st) => {
                              const active = item.status === st;
                              const activeTone =
                                st === 'Pass'
                                  ? 'bg-[#4D7872] text-[#FCFBF8] border-[#4D7872]'
                                  : st === 'Attention Required'
                                    ? 'bg-[#B77D69] text-[#FCFBF8] border-[#B77D69]'
                                    : st === 'Failed'
                                      ? 'bg-[#94423A] text-[#FCFBF8] border-[#94423A]'
                                      : 'bg-[#667F8A] text-[#FCFBF8] border-[#667F8A]';
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setItemStatus(item.id, st)}
                                  className={`rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    active
                                      ? activeTone
                                      : 'border-[#E4E2DC] bg-[#FCFBF8] text-[#667F8A] hover:bg-[#F5F3EE]'
                                  }`}
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        {(item.status === 'Attention Required' || item.status === 'Failed') && (
                          <input
                            type="text"
                            value={item.note || ''}
                            onChange={(e) => setItemNote(item.id, e.target.value)}
                            placeholder="Add finding note for workshop / follow-up..."
                            className="mt-2.5 w-full rounded border border-[#DFC4BA] bg-[#F4EAE6]/40 px-3 py-1.5 text-[12px] text-[#29343A] placeholder:text-[#945B47]/70 focus:outline-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Photo Attachment + Notes + Live Generated Summary */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <FieldWrapper label="General Inspection Notes">
                <TextAreaInput
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Summary observations, driver sign-off notes, or follow-up instructions..."
                />
              </FieldWrapper>

              <FieldWrapper label="Attach Photo Evidence (Local Preview)">
                <label className="flex cursor-pointer items-center justify-center gap-2.5 rounded-md border border-dashed border-[#667F8A]/50 bg-[#F5F3EE]/60 px-4 py-4 text-[12px] text-[#3E515B] hover:bg-[#E7ECEB]/50">
                  <Camera className="h-4 w-4 text-[#667F8A]" />
                  <span>
                    {photoPreviewName
                      ? `Attached: ${photoPreviewName}`
                      : 'Click to attach an inspection photograph preview'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photoPreviewUrl && (
                  <img
                    src={photoPreviewUrl}
                    alt="Inspection preview"
                    className="mt-2 h-28 w-44 rounded border border-[#E4E2DC] object-cover"
                  />
                )}
              </FieldWrapper>
            </div>

            {/* Auto-Generated Summary Card */}
            <div className="rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                  Generated Inspection Summary
                </span>
                <StatusBadge status={summary.outcome} size="md" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-2.5">
                  <p className="text-[18px] font-semibold tabular-nums text-[#2D4745]">
                    {summary.passed.length}
                  </p>
                  <p className="text-[10px] uppercase text-[#667F8A]">Pass</p>
                </div>
                <div className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-2.5">
                  <p className="text-[18px] font-semibold tabular-nums text-[#B77D69]">
                    {summary.attention.length}
                  </p>
                  <p className="text-[10px] uppercase text-[#667F8A]">Attention</p>
                </div>
                <div className="rounded border border-[#E4E2DC] bg-[#FCFBF8] p-2.5">
                  <p className="text-[18px] font-semibold tabular-nums text-[#94423A]">
                    {summary.failed.length}
                  </p>
                  <p className="text-[10px] uppercase text-[#667F8A]">Failed</p>
                </div>
              </div>

              {(summary.failed.length > 0 || summary.attention.length > 0) ? (
                <div className="mt-4 space-y-1.5 rounded-md border border-[#DFC4BA] bg-[#F4EAE6] p-3 text-[12px] text-[#945B47]">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Highlighted Findings ({summary.failed.length + summary.attention.length})
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    {[...summary.failed, ...summary.attention].map((f) => (
                      <li key={f.id}>
                        <strong>{f.status}:</strong> {f.label}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2 rounded-md border border-[#C9D8D5] bg-[#E7ECEB] p-3 text-[12px] text-[#2D4745]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>All inspected checkpoints cleared for active dispatch.</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E4E2DC] pt-4">
            <PrimaryButton type="button" variant="secondary" onClick={() => setWizardOpen(false)}>
              Cancel
            </PrimaryButton>
            <PrimaryButton type="submit" variant="terracotta">
              <ClipboardCheck className="h-4 w-4" />
              Submit Inspection Record
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Inspection Record Detail Drawer */}
      <Drawer
        open={!!viewRecord}
        onClose={() => setViewRecord(null)}
        title={viewRecord ? `${viewRecord.id} · ${viewRecord.type}` : ''}
        subtitle={
          viewRecord
            ? `Vehicle ${vehicles.find((v) => v.id === viewRecord.vehicleId)?.registrationNumber || viewRecord.vehicleId} · ${formatDate(viewRecord.date)}`
            : ''
        }
      >
        {viewRecord && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 p-4">
              <div>
                <p className="text-[12px] text-[#667F8A]">Inspector: {viewRecord.inspector}</p>
                <p className="text-[12px] text-[#667F8A]">
                  Odometer: {viewRecord.mileageAtInspection.toLocaleString()} km
                </p>
              </div>
              <StatusBadge status={viewRecord.result} size="md" />
            </div>

            {viewRecord.notes && (
              <div>
                <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                  Inspector Notes
                </p>
                <p className="mt-1 text-[13px] text-[#29343A]">{viewRecord.notes}</p>
              </div>
            )}

            {viewRecord.photoPreviewUrl && (
              <div>
                <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                  Attached Evidence
                </p>
                <img
                  src={viewRecord.photoPreviewUrl}
                  alt={viewRecord.photoPreviewName || 'Inspection attachment'}
                  className="mt-2 max-h-48 rounded-md border border-[#E4E2DC] object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#667F8A]">
                Checklist Results ({viewRecord.checklist.length})
              </p>
              <div className="divide-y divide-[#E4E2DC] rounded-md border border-[#E4E2DC]">
                {viewRecord.checklist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
                    <div>
                      <span className="font-ui text-[10px] uppercase text-[#929995] mr-1.5">
                        {item.category}
                      </span>
                      <span className="text-[#29343A]">{item.label}</span>
                      {item.note && (
                        <p className="mt-0.5 text-[11px] text-[#B77D69]">{item.note}</p>
                      )}
                    </div>
                    <StatusBadge status={item.status} />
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
