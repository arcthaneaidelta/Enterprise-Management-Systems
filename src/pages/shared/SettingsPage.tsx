import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextInput,
} from '../../components/ui/FormFields';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useVantage();
  const [form, setForm] = useState(settings);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration · Workspace Preferences"
        title="Platform Settings"
        description="Configure currency formatting, operational alert thresholds, and local browser persistence for this VANTAGE workspace."
      />

      <form
        onSubmit={handleSave}
        className="max-w-3xl space-y-6 rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FieldWrapper label="Organization Display Name">
            <TextInput
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
            />
          </FieldWrapper>

          <FieldWrapper label="Display Currency">
            <SelectInput
              value={form.currency}
              onChange={(e) =>
                setForm({ ...form, currency: e.target.value as 'USD' | 'EUR' | 'GBP' })
              }
            >
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
            </SelectInput>
          </FieldWrapper>

          <FieldWrapper label="Distance Measurement Unit">
            <SelectInput
              value={form.distanceUnit}
              onChange={(e) =>
                setForm({ ...form, distanceUnit: e.target.value as 'km' | 'mi' })
              }
            >
              <option value="km">Kilometers (km)</option>
              <option value="mi">Miles (mi)</option>
            </SelectInput>
          </FieldWrapper>

          <FieldWrapper
            label="Executive Batch Review Threshold"
            hint="Batches exceeding this gross amount require secondary review"
          >
            <TextInput
              type="number"
              value={form.approvalThreshold}
              onChange={(e) =>
                setForm({ ...form, approvalThreshold: Number(e.target.value) || 0 })
              }
            />
          </FieldWrapper>

          <FieldWrapper label="Inspection Reminder Lead Time (Days)">
            <TextInput
              type="number"
              value={form.inspectionReminderDays}
              onChange={(e) =>
                setForm({ ...form, inspectionReminderDays: Number(e.target.value) || 7 })
              }
            />
          </FieldWrapper>

          <FieldWrapper label="Preventive Maintenance Alert Buffer (km)">
            <TextInput
              type="number"
              value={form.maintenanceAlertKm}
              onChange={(e) =>
                setForm({ ...form, maintenanceAlertKm: Number(e.target.value) || 1000 })
              }
            />
          </FieldWrapper>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E2DC] pt-5">
          <PrimaryButton
            type="button"
            variant="secondary"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="h-4 w-4 text-[#B77D69]" />
            Reset Demo Dataset
          </PrimaryButton>
          <PrimaryButton type="submit">
            <Save className="h-4 w-4" />
            Save Preferences
          </PrimaryButton>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
        }}
        title="Restore initial demo dataset?"
        description="This clears local browser changes and restores all employees, calculation batches, vehicles, inspections, work orders, tires, and shared catalogs to their initial state."
        confirmLabel="Restore Defaults"
        tone="terracotta"
      />
    </div>
  );
};
