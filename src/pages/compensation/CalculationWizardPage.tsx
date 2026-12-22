import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Eye,
  Search,
} from 'lucide-react';
import { useVantage } from '../../store/VantageContext';
import { BatchCalculationItem, CalculationBatch } from '../../types';
import {
  buildDefaultCalculationInputs,
  calculateSingleCompensation,
  EmployeeCalculationInput,
  roundCurrency,
} from '../../services/calculationEngine';
import { formatCurrency } from '../../services/exportUtils';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Drawer } from '../../components/ui/Drawer';
import {
  FieldWrapper,
  PrimaryButton,
  SelectInput,
  TextInput,
} from '../../components/ui/FormFields';

const STEPS = [
  'Select Employees',
  'Calculation Period',
  'Compensation Rules',
  'Review Inputs',
  'Calculate',
  'Results',
  'Save Batch',
];

export const CalculationWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, currentUser, employees, rules, trips, addBatch } = useVantage();

  const [step, setStep] = useState(1);

  // Step 1
  const [empSearch, setEmpSearch] = useState('');
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>(
    employees.filter((e) => e.status === 'Active').slice(0, 6).map((e) => e.id)
  );

  // Step 2
  const [batchTitle, setBatchTitle] = useState('December Full Operations Settlement');
  const [periodStart, setPeriodStart] = useState('2026-12-01');
  const [periodEnd, setPeriodEnd] = useState('2026-12-31');
  const [frequency, setFrequency] = useState<'Monthly' | 'Bi-Weekly' | 'Weekly'>('Monthly');

  // Step 3
  const [selectedRuleIds, setSelectedRuleIds] = useState<string[]>(
    rules.filter((r) => r.status === 'Active').map((r) => r.id)
  );

  // Step 4 Editable Inputs
  const [inputs, setInputs] = useState<EmployeeCalculationInput[]>([]);

  // Step 5 & 6 Results
  const [results, setResults] = useState<BatchCalculationItem[]>([]);
  const [inspectItem, setInspectItem] = useState<BatchCalculationItem | null>(null);

  // Step 7 Saved Batch Confirmation
  const [savedBatch, setSavedBatch] = useState<CalculationBatch | null>(null);

  const filteredEmployees = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.compensationType.toLowerCase().includes(q)
    );
  }, [employees, empSearch]);

  const toggleEmployee = (id: string) => {
    setSelectedEmpIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = filteredEmployees.map((e) => e.id);
    const allSelected = visibleIds.every((id) => selectedEmpIds.includes(id));
    if (allSelected) {
      setSelectedEmpIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedEmpIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleRule = (id: string) => {
    setSelectedRuleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const prepareStep4Inputs = () => {
    const chosenEmps = employees.filter((e) => selectedEmpIds.includes(e.id));
    const chosenRules = rules.filter((r) => selectedRuleIds.includes(r.id));
    const built = buildDefaultCalculationInputs(
      chosenEmps,
      chosenRules,
      rules,
      trips,
      periodStart,
      periodEnd
    );
    setInputs(built);
    setStep(4);
  };

  const updateInputRow = (
    empId: string,
    field: 'tripsCount' | 'distanceKm' | 'allowances' | 'adjustments' | 'ruleId',
    value: number | string
  ) => {
    setInputs((prev) =>
      prev.map((row) => {
        if (row.employee.id !== empId) return row;
        if (field === 'ruleId') {
          const found = rules.find((r) => r.id === value) || row.rule;
          return { ...row, rule: found, allowances: found.additionalAllowance };
        }
        return { ...row, [field]: Number(value) || 0 };
      })
    );
  };

  const runCalculations = () => {
    const computed = inputs.map((inp) => calculateSingleCompensation(inp));
    setResults(computed);
    setStep(6);
  };

  const totals = useMemo(() => {
    const totalGross = roundCurrency(results.reduce((s, r) => s + r.grossTotal, 0));
    const avg = results.length > 0 ? roundCurrency(totalGross / results.length) : 0;
    const reviewCount = results.filter((r) => r.requiresReview).length;
    return { totalGross, avg, reviewCount };
  }, [results]);

  const handleSaveBatch = () => {
    const uniqueRef = `BATCH-2026-${String(Date.now()).slice(-4)}`;
    const newBatch: CalculationBatch = {
      id: uniqueRef,
      title: batchTitle.trim() || `Compensation Batch ${uniqueRef}`,
      periodStart,
      periodEnd,
      frequency,
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: currentUser.name,
      status: 'Draft',
      ruleIds: Array.from(new Set(results.map((r) => r.ruleId))),
      items: results,
      totalGross: totals.totalGross,
      averageCompensation: totals.avg,
      exceptionsCount: totals.reviewCount,
      comments: [],
    };
    addBatch(newBatch);
    setSavedBatch(newBatch);
    setStep(7);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee Compensation · Interactive Engine"
        title="Compensation Calculation Engine"
        description="Execute a multi-step compensation batch using live employee records, corridor trip logs, and configured rule formulas."
      />

      {/* 7-Step Horizontal Stepper */}
      <div className="overflow-x-auto rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] px-4 py-3.5">
        <div className="flex min-w-[680px] items-center justify-between gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const done = step > num || (step === 7 && num === 7);
            const current = step === num;
            return (
              <div key={label} className="flex flex-1 items-center gap-2">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                    done
                      ? 'bg-[#4D7872] text-[#FCFBF8]'
                      : current
                        ? 'bg-[#B77D69] text-[#FCFBF8]'
                        : 'bg-[#EFECE6] text-[#929995]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : num}
                </div>
                <span
                  className={`text-[12px] whitespace-nowrap ${
                    current
                      ? 'font-semibold text-[#29343A]'
                      : done
                        ? 'font-medium text-[#3E515B]'
                        : 'text-[#929995]'
                  }`}
                >
                  {label}
                </span>
                {idx < STEPS.length - 1 && (
                  <span className="h-px flex-1 bg-[#E4E2DC]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1: SELECT EMPLOYEES */}
      {step === 1 && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#29343A]">
                Step 1 · Select Employees
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                {selectedEmpIds.length} of {employees.length} employees selected for this batch
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929995]" />
                <input
                  type="text"
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  placeholder="Search employees..."
                  className="w-full rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 py-1.5 pl-8.5 pr-3 text-[13px] focus:border-[#667F8A] focus:bg-[#FCFBF8] focus:outline-none"
                />
              </div>
              <PrimaryButton variant="secondary" size="sm" onClick={toggleAllVisible}>
                {filteredEmployees.every((e) => selectedEmpIds.includes(e.id))
                  ? 'Deselect All'
                  : 'Select All'}
              </PrimaryButton>
            </div>
          </div>

          <div className="mt-4 max-h-[380px] overflow-y-auto rounded-md border border-[#E4E2DC]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 bg-[#F5F3EE] font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                <tr className="border-b border-[#E4E2DC]">
                  <th className="w-10 px-4 py-2.5"></th>
                  <th className="px-4 py-2.5">Employee</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Comp Type</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Base</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {filteredEmployees.map((emp) => {
                  const checked = selectedEmpIds.includes(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      onClick={() => toggleEmployee(emp.id)}
                      className={`cursor-pointer transition-colors ${
                        checked ? 'bg-[#E7ECEB]/45' : 'hover:bg-[#F5F3EE]/50'
                      }`}
                    >
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="h-4 w-4 accent-[#3E515B]"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-[#29343A]">{emp.fullName}</p>
                        <p className="text-[11px] text-[#929995]">{emp.id}</p>
                      </td>
                      <td className="px-4 py-2.5 text-[#3E515B]">{emp.department}</td>
                      <td className="px-4 py-2.5 text-[12px] text-[#667F8A]">
                        {emp.compensationType}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-medium">
                        {formatCurrency(emp.baseCompensation, settings.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#3E515B]">
              Selected: <strong className="tabular-nums">{selectedEmpIds.length}</strong> employees
            </span>
            <PrimaryButton disabled={selectedEmpIds.length === 0} onClick={() => setStep(2)}>
              Continue to Period
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* STEP 2: CALCULATION PERIOD */}
      {step === 2 && (
        <div className="max-w-2xl rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
          <h2 className="text-[16px] font-semibold text-[#29343A]">
            Step 2 · Calculation Period &amp; Metadata
          </h2>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            Define the operational date window and payout cadence for this batch.
          </p>

          <div className="mt-5 space-y-4">
            <FieldWrapper label="Batch Title" required>
              <TextInput
                value={batchTitle}
                onChange={(e) => setBatchTitle(e.target.value)}
                placeholder="e.g. December Operations Settlement"
              />
            </FieldWrapper>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FieldWrapper label="Start Date" required>
                <TextInput
                  type="date"
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="End Date" required>
                <TextInput
                  type="date"
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="Calculation Frequency" required>
                <SelectInput
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(e.target.value as 'Monthly' | 'Bi-Weekly' | 'Weekly')
                  }
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Bi-Weekly">Bi-Weekly</option>
                  <option value="Weekly">Weekly</option>
                </SelectInput>
              </FieldWrapper>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <PrimaryButton variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </PrimaryButton>
            <PrimaryButton
              disabled={!periodStart || !periodEnd || periodStart > periodEnd}
              onClick={() => setStep(3)}
            >
              Select Rules
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* STEP 3: SELECT RULES */}
      {step === 3 && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
          <h2 className="text-[16px] font-semibold text-[#29343A]">
            Step 3 · Select Applicable Compensation Rules
          </h2>
          <p className="mt-1 text-[12px] text-[#667F8A]">
            Each selected employee is automatically matched to the corresponding rule type.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {rules.map((rule) => {
              const selected = selectedRuleIds.includes(rule.id);
              return (
                <div
                  key={rule.id}
                  onClick={() => toggleRule(rule.id)}
                  className={`cursor-pointer rounded-md border p-4 transition-colors ${
                    selected
                      ? 'border-[#3E515B] bg-[#E7ECEB]/45'
                      : 'border-[#E4E2DC] bg-[#FCFBF8] hover:border-[#667F8A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => {}}
                        className="mt-1 h-4 w-4 accent-[#3E515B]"
                      />
                      <div>
                        <p className="text-[14px] font-semibold text-[#29343A]">{rule.name}</p>
                        <p className="mt-0.5 text-[12px] text-[#667F8A]">
                          {rule.calculationMethod}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={rule.status} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex justify-between">
            <PrimaryButton variant="secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </PrimaryButton>
            <PrimaryButton
              disabled={selectedRuleIds.length === 0}
              onClick={prepareStep4Inputs}
            >
              Review Calculation Inputs
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* STEP 4: REVIEW & EDIT CALCULATION INPUTS */}
      {step === 4 && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#29343A]">
                Step 4 · Review &amp; Adjust Calculation Inputs
              </h2>
              <p className="text-[12px] text-[#667F8A]">
                Operational trips and distances are pre-populated from logged records. Modify any sample input before running the engine.
              </p>
            </div>
            <span className="rounded bg-[#E7ECEB] px-2.5 py-1 font-ui text-[11px] font-semibold text-[#3E515B]">
              {inputs.length} employees staged
            </span>
          </div>

          <div className="mt-5 overflow-x-auto rounded-md border border-[#E4E2DC]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                  <th className="px-3.5 py-2.5">Employee</th>
                  <th className="px-3.5 py-2.5">Assigned Rule</th>
                  <th className="px-3.5 py-2.5 text-right">Base ($)</th>
                  <th className="px-3.5 py-2.5 text-right">Trips</th>
                  <th className="px-3.5 py-2.5 text-right">Distance (km)</th>
                  <th className="px-3.5 py-2.5 text-right">Allowances ($)</th>
                  <th className="px-3.5 py-2.5 text-right">Adjustments ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC]/80">
                {inputs.map((row) => (
                  <tr key={row.employee.id}>
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#29343A]">{row.employee.fullName}</p>
                      <p className="text-[11px] text-[#929995]">{row.employee.department}</p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <select
                        value={row.rule.id}
                        onChange={(e) =>
                          updateInputRow(row.employee.id, 'ruleId', e.target.value)
                        }
                        className="rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-[12px] text-[#29343A]"
                      >
                        {rules.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.compensationType} ({r.id})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums text-[#3E515B]">
                      {formatCurrency(
                        row.rule.baseAmount > 0 ? row.rule.baseAmount : row.employee.baseCompensation,
                        settings.currency
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={row.tripsCount}
                        onChange={(e) =>
                          updateInputRow(row.employee.id, 'tripsCount', e.target.value)
                        }
                        className="w-16 rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-right text-[12px] tabular-nums"
                      />
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={row.distanceKm}
                        onChange={(e) =>
                          updateInputRow(row.employee.id, 'distanceKm', e.target.value)
                        }
                        className="w-24 rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-right text-[12px] tabular-nums"
                      />
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <input
                        type="number"
                        value={row.allowances}
                        onChange={(e) =>
                          updateInputRow(row.employee.id, 'allowances', e.target.value)
                        }
                        className="w-20 rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-right text-[12px] tabular-nums"
                      />
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <input
                        type="number"
                        value={row.adjustments}
                        onChange={(e) =>
                          updateInputRow(row.employee.id, 'adjustments', e.target.value)
                        }
                        className="w-20 rounded border border-[#E4E2DC] bg-[#FCFBF8] px-2 py-1 text-right text-[12px] tabular-nums"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-between">
            <PrimaryButton variant="secondary" onClick={() => setStep(3)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </PrimaryButton>
            <PrimaryButton variant="terracotta" onClick={() => setStep(5)}>
              Proceed to Calculate
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* STEP 5: EXECUTE CALCULATION ENGINE */}
      {step === 5 && (
        <div className="mx-auto max-w-2xl rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-[#E7ECEB] text-[#3E515B]">
            <Calculator className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-[20px] font-semibold text-[#29343A]">
            Step 5 · Ready to Execute Calculation Formulas
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#667F8A]">
            The frontend calculation engine will evaluate <strong>{inputs.length} employees</strong> across period{' '}
            <strong>
              {periodStart} to {periodEnd}
            </strong>{' '}
            using your configured Fixed, Distance-Based, Per-Trip, Hybrid, and Operational Allowance formulas and flag any governance exceptions.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 text-left">
            <div>
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Employees</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular-nums">{inputs.length}</p>
            </div>
            <div>
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Total Distance</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular-nums">
                {inputs.reduce((s, i) => s + i.distanceKm, 0).toLocaleString()} km
              </p>
            </div>
            <div>
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#929995]">Total Trips</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular-nums">
                {inputs.reduce((s, i) => s + i.tripsCount, 0)}
              </p>
            </div>
          </div>

          <div className="mt-7 flex justify-center gap-3">
            <PrimaryButton variant="secondary" onClick={() => setStep(4)}>
              <ArrowLeft className="h-4 w-4" />
              Edit Inputs
            </PrimaryButton>
            <PrimaryButton variant="terracotta" onClick={runCalculations}>
              <Calculator className="h-4 w-4" />
              Generate Compensation Calculations
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* STEP 6: GENERATED RESULTS */}
      {step === 6 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
                Employees Processed
              </p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums text-[#29343A]">
                {results.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#3E515B] bg-[#3E515B] p-5 text-[#FCFBF8]">
              <p className="font-ui text-[11px] uppercase tracking-wider text-[#D9CBB8]">
                Total Gross Compensation
              </p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums">
                {formatCurrency(totals.totalGross, settings.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
                Average Compensation
              </p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums text-[#29343A]">
                {formatCurrency(totals.avg, settings.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-5">
              <p className="font-ui text-[11px] uppercase tracking-wider text-[#667F8A]">
                Requiring Review
              </p>
              <p
                className={`mt-2 text-[28px] font-semibold tabular-nums ${
                  totals.reviewCount > 0 ? 'text-[#B77D69]' : 'text-[#2D4745]'
                }`}
              >
                {totals.reviewCount}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FCFBF8]">
            <div className="flex items-center justify-between border-b border-[#E4E2DC] px-5 py-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#29343A]">
                  Employee-Level Calculation Breakdown
                </h2>
                <p className="text-[12px] text-[#667F8A]">
                  Click any row to inspect formula components and exception notes
                </p>
              </div>
              <div className="flex gap-2.5">
                <PrimaryButton variant="secondary" size="sm" onClick={() => setStep(4)}>
                  Modify Inputs
                </PrimaryButton>
                <PrimaryButton variant="terracotta" size="sm" onClick={handleSaveBatch}>
                  Save Batch to History
                  <ArrowRight className="h-3.5 w-3.5" />
                </PrimaryButton>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F5F3EE]/80 font-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667F8A]">
                    <th className="px-4 py-2.5">Employee</th>
                    <th className="px-4 py-2.5">Rule Applied</th>
                    <th className="px-4 py-2.5 text-right">Base</th>
                    <th className="px-4 py-2.5 text-right">Variable</th>
                    <th className="px-4 py-2.5 text-right">Allowances &amp; Adj.</th>
                    <th className="px-4 py-2.5 text-right">Gross Total</th>
                    <th className="px-4 py-2.5">Governance</th>
                    <th className="px-4 py-2.5 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC]/80">
                  {results.map((item) => (
                    <tr
                      key={item.employeeId}
                      onClick={() => setInspectItem(item)}
                      className="cursor-pointer hover:bg-[#F5F3EE]/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#29343A]">{item.employeeName}</p>
                        <p className="text-[11px] text-[#929995]">{item.department}</p>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-[#3E515B]">
                        {item.compensationType}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatCurrency(item.baseAmount, settings.currency)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#667F8A]">
                        {formatCurrency(item.variableAmount, settings.currency)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#667F8A]">
                        {formatCurrency(item.allowances + item.adjustments, settings.currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#29343A]">
                        {formatCurrency(item.grossTotal, settings.currency)}
                      </td>
                      <td className="px-4 py-3">
                        {item.requiresReview ? (
                          <StatusBadge status="Attention Required" />
                        ) : (
                          <StatusBadge status="Verified" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Eye className="ml-auto h-4 w-4 text-[#667F8A]" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* STEP 7: SAVED CONFIRMATION */}
      {step === 7 && savedBatch && (
        <div className="mx-auto max-w-2xl rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7ECEB] text-[#4D7872]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <span className="mt-4 inline-block font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B77D69]">
            Batch Saved Successfully
          </span>
          <h2 className="mt-1 text-[22px] font-semibold text-[#29343A]">
            {savedBatch.id} — {savedBatch.title}
          </h2>
          <p className="mt-2 text-[13px] text-[#667F8A]">
            Processed {savedBatch.items.length} employees totaling{' '}
            <strong className="text-[#29343A]">
              {formatCurrency(savedBatch.totalGross, settings.currency)}
            </strong>
            . Employee profiles and activity history have been updated automatically.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <PrimaryButton onClick={() => navigate('/app/compensation/approvals')}>
              Proceed to Reviews &amp; Approvals
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
            <PrimaryButton
              variant="secondary"
              onClick={() => {
                setSavedBatch(null);
                setStep(1);
              }}
            >
              Start Another Calculation
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* Employee Calculation Breakdown Drawer */}
      <Drawer
        open={!!inspectItem}
        onClose={() => setInspectItem(null)}
        title={inspectItem ? inspectItem.employeeName : ''}
        subtitle={inspectItem ? `${inspectItem.employeeId} · ${inspectItem.ruleName}` : ''}
      >
        {inspectItem && (
          <div className="space-y-5">
            {inspectItem.requiresReview && (
              <div className="flex items-start gap-3 rounded-md border border-[#DFC4BA] bg-[#F4EAE6] p-4 text-[13px] text-[#945B47]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Flagged for Review</p>
                  <p className="mt-0.5 text-[12px]">{inspectItem.exceptionReason}</p>
                </div>
              </div>
            )}

            <div className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Compensation Structure</span>
                <span className="font-semibold text-[#29343A]">{inspectItem.compensationType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Logged Trips</span>
                <span className="tabular-nums font-medium">{inspectItem.tripsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Logged Distance</span>
                <span className="tabular-nums font-medium">
                  {inspectItem.distanceKm.toLocaleString()} {settings.distanceUnit}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#E4E2DC] pt-4 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Base Retainer</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(inspectItem.baseAmount, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Variable Output</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(inspectItem.variableAmount, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Operational Allowances</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(inspectItem.allowances, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667F8A]">Manual Adjustments</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(inspectItem.adjustments, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-3 text-[16px] font-semibold text-[#29343A]">
                <span>Gross Payable</span>
                <span className="tabular-nums">
                  {formatCurrency(inspectItem.grossTotal, settings.currency)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
