import React, { useMemo, useState } from 'react';
import { Calculator, Edit2, Plus, Sliders } from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { CompensationRule, CompensationType } from '../../types';
import { previewRuleCalculation } from '../../services/calculationEngine';
import { formatCurrency, formatDate } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/ui/FormFields';

const EMPTY_RULE: CompensationRule = {
  id: '',
  name: '',
  description: '',
  compensationType: 'Distance-Based',
  eligibility: 'Long-Haul Freight Operators',
  calculationMethod: '',
  baseAmount: 3200,
  perKmRate: 0.75,
  perTripRate: 0,
  eligibleDistanceMin: 150,
  eligibleTripsMin: 0,
  additionalAllowance: 350,
  effectiveDate: '2026-12-01',
  status: 'Active',
  applicableCount: 4,
};

export const CompensationRulesPage: React.FC = () => {
  const { settings, rules, employees, saveRule, getCatalogOptions } = useVantage();

  const compTypeOptions = getCatalogOptions('compensationTypes');
  const [selectedRuleId, setSelectedRuleId] = useState<string>(rules[0]?.id || '');
  const [editorMode, setEditorMode] = useState<'view' | 'edit'>('view');
  const [draft, setDraft] = useState<CompensationRule>(rules[0] || EMPTY_RULE);

  // Live preview sandbox inputs
  const [sampleDistance, setSampleDistance] = useState(2150);
  const [sampleTrips, setSampleTrips] = useState(14);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeRule = useMemo(
    () => (editorMode === 'edit' ? draft : rules.find((r) => r.id === selectedRuleId) || rules[0]),
    [editorMode, draft, rules, selectedRuleId]
  );

  const preview = useMemo(
    () => previewRuleCalculation(activeRule || EMPTY_RULE, sampleDistance, sampleTrips),
    [activeRule, sampleDistance, sampleTrips]
  );

  const startEdit = (rule: CompensationRule) => {
    setSelectedRuleId(rule.id);
    setDraft({ ...rule });
    setErrors({});
    setEditorMode('edit');
  };

  const startCreate = () => {
    const newId = `RULE-${String(rules.length + 1).padStart(2, '0')}`;
    setDraft({
      ...EMPTY_RULE,
      id: newId,
      effectiveDate: new Date().toISOString().slice(0, 10),
    });
    setSelectedRuleId(newId);
    setErrors({});
    setEditorMode('edit');
  };

  const buildMethodSummary = (r: CompensationRule) => {
    if (r.compensationType === 'Fixed Monthly') {
      return `Base ($${r.baseAmount}) + Allowance ($${r.additionalAllowance})`;
    }
    if (r.compensationType === 'Distance-Based') {
      return `Base + (Eligible km × $${r.perKmRate}) + Allowance ($${r.additionalAllowance})`;
    }
    if (r.compensationType === 'Per-Trip') {
      return `Base + (Eligible Trips × $${r.perTripRate}) + Allowance ($${r.additionalAllowance})`;
    }
    if (r.compensationType === 'Hybrid') {
      return `Base + (km × $${r.perKmRate}) + (Trips × $${r.perTripRate}) + Allowance`;
    }
    return `Base + (Dispatches × $${r.perTripRate}) + Standby ($${r.additionalAllowance})`;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!draft.name.trim()) errs.name = 'Rule name is required';
    if (draft.baseAmount < 0) errs.baseAmount = 'Base amount cannot be negative';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const applicableCount = employees.filter(
      (emp) => emp.compensationType === draft.compensationType
    ).length;

    const toSave: CompensationRule = {
      ...draft,
      name: draft.name.trim(),
      calculationMethod: buildMethodSummary(draft),
      applicableCount: Math.max(1, applicableCount),
    };
    saveRule(toSave);
    setSelectedRuleId(toSave.id);
    setEditorMode('view');
  };

  const showDistance =
    draft.compensationType === 'Distance-Based' || draft.compensationType === 'Hybrid';
  const showTrips =
    draft.compensationType === 'Per-Trip' ||
    draft.compensationType === 'Hybrid' ||
    draft.compensationType === 'Operational Allowance';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Configurable Rules Engine"
        title="Compensation Rules"
        description="Configure how compensation is calculated across different employee categories and operational activities."
        actions={
          <PrimaryButton onClick={startCreate}>
            <Plus className="h-4 w-4" />
            Create Rule
          </PrimaryButton>
        }
      />

      {/* Rules Directory Table */}
      <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
        <div className="border-b border-[#E4E2DC] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#29343A]">
            Configured Rules Directory ({rules.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                <th className="px-4 py-2.5">Rule Name</th>
                <th className="px-4 py-2.5">Compensation Type</th>
                <th className="px-4 py-2.5 text-center">Applicable Staff</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Calculation Method</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">Effective Date</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Configure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DC]/80">
              {rules.map((rule) => {
                const isSelected = rule.id === selectedRuleId;
                return (
                  <tr
                    key={rule.id}
                    onClick={() => {
                      setSelectedRuleId(rule.id);
                      setDraft({ ...rule });
                      setEditorMode('view');
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E7ECEB]/65' : 'hover:bg-[#F5F3EE]/60'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29343A]">{rule.name}</p>
                      <p className="text-[11px] text-[#667F8A]">{rule.id} · {rule.eligibility}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#EFECE6] px-2 py-0.5 font-ui text-[11px] font-medium text-[#3E515B]">
                        {rule.compensationType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-ui font-semibold tabular-nums text-[#29343A]">
                      {rule.applicableCount}
                    </td>
                    <td className="hidden px-4 py-3 text-[12px] text-[#667F8A] md:table-cell">
                      {rule.calculationMethod}
                    </td>
                    <td className="hidden px-4 py-3 text-[12px] text-[#667F8A] sm:table-cell">
                      {formatDate(rule.effectiveDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={rule.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(rule);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2.5 py-1 text-[12px] font-medium text-[#3E515B] hover:bg-[#E7ECEB]"
                      >
                        <Edit2 className="h-3 w-3" />
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dedicated Rule Configuration Editor + Live Calculation Preview */}
      {activeRule && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Rule Configuration Panel */}
          <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-4">
              <div className="flex items-center gap-2.5">
                <Sliders className="h-4 w-4 text-[#B77D69]" />
                <div>
                  <h3 className="text-[16px] font-semibold text-[#29343A]">
                    {editorMode === 'edit'
                      ? `Editing Rule · ${draft.id}`
                      : `Rule Configuration · ${activeRule.name}`}
                  </h3>
                  <p className="text-[12px] text-[#667F8A]">
                    Conditional parameters adapt automatically to the selected compensation type
                  </p>
                </div>
              </div>
              {editorMode === 'view' && (
                <PrimaryButton size="sm" variant="secondary" onClick={() => startEdit(activeRule)}>
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit Parameters
                </PrimaryButton>
              )}
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldWrapper label="Rule Name" required error={errors.name}>
                  <TextInput
                    disabled={editorMode === 'view'}
                    value={activeRule.name}
                    hasError={!!errors.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </FieldWrapper>
                <FieldWrapper label="Compensation Type" required>
                  <SelectInput
                    disabled={editorMode === 'view'}
                    value={activeRule.compensationType}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        compensationType: e.target.value as CompensationType,
                      })
                    }
                  >
                    {compTypeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </SelectInput>
                </FieldWrapper>
                <FieldWrapper label="Employee Eligibility">
                  <TextInput
                    disabled={editorMode === 'view'}
                    value={activeRule.eligibility}
                    onChange={(e) => setDraft({ ...draft, eligibility: e.target.value })}
                  />
                </FieldWrapper>
                <FieldWrapper label="Effective Date">
                  <TextInput
                    type="date"
                    disabled={editorMode === 'view'}
                    value={activeRule.effectiveDate}
                    onChange={(e) => setDraft({ ...draft, effectiveDate: e.target.value })}
                  />
                </FieldWrapper>
              </div>

              <FieldWrapper label="Description">
                <TextAreaInput
                  disabled={editorMode === 'view'}
                  value={activeRule.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </FieldWrapper>

              {/* Conditional Formula Parameters */}
              <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/65 p-4">
                <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667F8A]">
                  Formula Parameters ({activeRule.compensationType})
                </p>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper label="Base Amount ($)" error={errors.baseAmount}>
                    <TextInput
                      type="number"
                      step="10"
                      disabled={editorMode === 'view'}
                      value={activeRule.baseAmount}
                      onChange={(e) =>
                        setDraft({ ...draft, baseAmount: Number(e.target.value) || 0 })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper label="Additional Operational Allowance ($)">
                    <TextInput
                      type="number"
                      step="10"
                      disabled={editorMode === 'view'}
                      value={activeRule.additionalAllowance}
                      onChange={(e) =>
                        setDraft({ ...draft, additionalAllowance: Number(e.target.value) || 0 })
                      }
                    />
                  </FieldWrapper>

                  {(editorMode === 'edit' ? showDistance : activeRule.compensationType === 'Distance-Based' || activeRule.compensationType === 'Hybrid') && (
                    <>
                      <FieldWrapper label="Per-Kilometer Rate ($ / km)">
                        <TextInput
                          type="number"
                          step="0.01"
                          disabled={editorMode === 'view'}
                          value={activeRule.perKmRate}
                          onChange={(e) =>
                            setDraft({ ...draft, perKmRate: Number(e.target.value) || 0 })
                          }
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Minimum Eligible Distance Threshold (km)"
                        hint="Distance above this floor earns the per-km rate"
                      >
                        <TextInput
                          type="number"
                          disabled={editorMode === 'view'}
                          value={activeRule.eligibleDistanceMin}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              eligibleDistanceMin: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </FieldWrapper>
                    </>
                  )}

                  {(editorMode === 'edit' ? showTrips : activeRule.compensationType === 'Per-Trip' || activeRule.compensationType === 'Hybrid' || activeRule.compensationType === 'Operational Allowance') && (
                    <>
                      <FieldWrapper label="Amount Per Trip / Dispatch ($)">
                        <TextInput
                          type="number"
                          step="5"
                          disabled={editorMode === 'view'}
                          value={activeRule.perTripRate}
                          onChange={(e) =>
                            setDraft({ ...draft, perTripRate: Number(e.target.value) || 0 })
                          }
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Trip Eligibility Threshold"
                        hint="Minimum trips before variable trip pay accrues"
                      >
                        <TextInput
                          type="number"
                          disabled={editorMode === 'view'}
                          value={activeRule.eligibleTripsMin}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              eligibleTripsMin: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </FieldWrapper>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-3">
                  <span className="font-ui text-[12px] font-medium text-[#3E515B]">Rule Status:</span>
                  <SelectInput
                    disabled={editorMode === 'view'}
                    value={activeRule.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as 'Active' | 'Inactive',
                      })
                    }
                    className="w-32"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </SelectInput>
                </div>

                {editorMode === 'edit' && (
                  <div className="flex items-center gap-2.5">
                    <PrimaryButton
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditorMode('view');
                        const orig = rules.find((r) => r.id === selectedRuleId) || rules[0];
                        if (orig) setDraft({ ...orig });
                      }}
                    >
                      Cancel
                    </PrimaryButton>
                    <PrimaryButton type="submit">Save Rule</PrimaryButton>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Right: Live Calculation Preview */}
          <div className="flex flex-col justify-between rounded-lg border border-[#3E515B] bg-[#3E515B] p-6 text-[#FCFBF8] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[#FCFBF8]/15 pb-4">
                <div>
                  <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                    Live Formula Simulator
                  </span>
                  <h3 className="mt-1 text-[17px] font-semibold">
                    Real-Time Calculation Preview
                  </h3>
                </div>
                <Calculator className="h-5 w-5 text-[#D9CBB8]" />
              </div>

              <p className="mt-3 text-[12px] text-[#E7ECEB]/80">
                Adjust sample operational activity below or edit rule rates on the left to observe immediate recalculation.
              </p>

              {/* Sample Sliders */}
              <div className="mt-5 space-y-4 rounded-md bg-[#29343A]/45 p-4">
                <div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-[#D9CBB8]">Sample Period Distance</span>
                    <span className="font-semibold tabular-nums">
                      {sampleDistance.toLocaleString()} {settings.distanceUnit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4500}
                    step={50}
                    value={sampleDistance}
                    onChange={(e) => setSampleDistance(Number(e.target.value))}
                    className="mt-2 w-full accent-[#B77D69]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-[#D9CBB8]">Sample Verified Trips</span>
                    <span className="font-semibold tabular-nums">{sampleTrips} trips</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={1}
                    value={sampleTrips}
                    onChange={(e) => setSampleTrips(Number(e.target.value))}
                    className="mt-2 w-full accent-[#B77D69]"
                  />
                </div>
              </div>

              {/* Breakdown Rows */}
              <div className="mt-6 space-y-3 text-[13px]">
                <div className="flex items-center justify-between border-b border-[#FCFBF8]/10 pb-2.5">
                  <span className="text-[#E7ECEB]/80">Base Retainer</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(preview.base, settings.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#FCFBF8]/10 pb-2.5">
                  <span className="text-[#E7ECEB]/80">Distance Component</span>
                  <span className="font-semibold tabular-nums text-[#D9CBB8]">
                    + {formatCurrency(preview.distanceComponent, settings.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#FCFBF8]/10 pb-2.5">
                  <span className="text-[#E7ECEB]/80">Trip / Dispatch Component</span>
                  <span className="font-semibold tabular-nums text-[#D9CBB8]">
                    + {formatCurrency(preview.tripComponent, settings.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#FCFBF8]/10 pb-2.5">
                  <span className="text-[#E7ECEB]/80">Operational Allowance</span>
                  <span className="font-semibold tabular-nums text-[#D9CBB8]">
                    + {formatCurrency(preview.allowance, settings.currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-md bg-[#29343A]/65 p-4">
              <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9CBB8]">
                Estimated Gross Compensation
              </p>
              <p className="mt-1 text-[34px] font-semibold tracking-tight tabular-nums text-[#FCFBF8]">
                {formatCurrency(preview.total, settings.currency)}
              </p>
              <p className="mt-1 text-[11px] text-[#9EB0B8]">
                Demonstration formula preview — rounded to 2 decimal places.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
