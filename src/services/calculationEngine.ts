import {
  BatchCalculationItem,
  CompensationRule,
  Employee,
  TripRecord,
} from '../types';

export interface EmployeeCalculationInput {
  employee: Employee;
  rule: CompensationRule;
  tripsCount: number;
  distanceKm: number;
  allowances: number;
  adjustments: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Pure frontend demonstration calculation engine for employee compensation.
 * Supports Fixed Monthly, Distance-Based, Per-Trip, Hybrid, and Operational Allowance formulas.
 */
export function calculateSingleCompensation(
  input: EmployeeCalculationInput
): BatchCalculationItem {
  const { employee, rule, tripsCount, distanceKm, allowances, adjustments } = input;

  const baseAmount =
    rule.baseAmount > 0 ? rule.baseAmount : employee.baseCompensation;

  let variableAmount = 0;

  switch (rule.compensationType) {
    case 'Fixed Monthly': {
      variableAmount = 0;
      break;
    }
    case 'Distance-Based': {
      const eligibleDistance = Math.max(0, distanceKm - (rule.eligibleDistanceMin || 0));
      variableAmount = eligibleDistance * rule.perKmRate;
      break;
    }
    case 'Per-Trip': {
      const eligibleTrips = Math.max(0, tripsCount - (rule.eligibleTripsMin || 0));
      variableAmount = eligibleTrips * rule.perTripRate;
      break;
    }
    case 'Hybrid': {
      const eligibleDistance = Math.max(0, distanceKm - (rule.eligibleDistanceMin || 0));
      const eligibleTrips = Math.max(0, tripsCount - (rule.eligibleTripsMin || 0));
      variableAmount =
        eligibleDistance * rule.perKmRate + eligibleTrips * rule.perTripRate;
      break;
    }
    case 'Operational Allowance': {
      variableAmount = tripsCount * rule.perTripRate;
      break;
    }
  }

  variableAmount = roundCurrency(variableAmount);
  const totalAllowances = roundCurrency(allowances);
  const totalAdjustments = roundCurrency(adjustments);
  const grossTotal = roundCurrency(
    Math.max(0, baseAmount + variableAmount + totalAllowances + totalAdjustments)
  );

  // Determine calculation exceptions for review governance
  const reasons: string[] = [];
  if (employee.status === 'On Leave' || employee.status === 'Probation') {
    reasons.push(`Employment status is ${employee.status}`);
  }
  if (
    (rule.compensationType === 'Distance-Based' || rule.compensationType === 'Hybrid') &&
    distanceKm === 0
  ) {
    reasons.push('Zero logged distance for distance-linked rule');
  }
  if (
    (rule.compensationType === 'Per-Trip' || rule.compensationType === 'Hybrid') &&
    tripsCount === 0
  ) {
    reasons.push('No verified trips in selected period');
  }
  if (grossTotal > baseAmount * 2.15 && baseAmount > 0) {
    reasons.push('Gross exceeds 215% variance threshold over base');
  }
  if (Math.abs(totalAdjustments) >= 500) {
    reasons.push('Manual adjustment exceeds $500 review threshold');
  }

  return {
    employeeId: employee.id,
    employeeName: employee.fullName,
    department: employee.department,
    ruleId: rule.id,
    ruleName: rule.name,
    compensationType: rule.compensationType,
    baseAmount: roundCurrency(baseAmount),
    tripsCount,
    distanceKm: Math.round(distanceKm),
    variableAmount,
    allowances: totalAllowances,
    adjustments: totalAdjustments,
    grossTotal,
    requiresReview: reasons.length > 0,
    exceptionReason: reasons.length > 0 ? reasons.join('; ') : undefined,
  };
}

export function previewRuleCalculation(
  rule: Partial<CompensationRule>,
  sampleDistanceKm = 1850,
  sampleTrips = 16
): {
  base: number;
  distanceComponent: number;
  tripComponent: number;
  allowance: number;
  total: number;
} {
  const base = Number(rule.baseAmount) || 0;
  const perKm = Number(rule.perKmRate) || 0;
  const perTrip = Number(rule.perTripRate) || 0;
  const minDist = Number(rule.eligibleDistanceMin) || 0;
  const minTrips = Number(rule.eligibleTripsMin) || 0;
  const allowance = Number(rule.additionalAllowance) || 0;
  const type = rule.compensationType || 'Fixed Monthly';

  let distanceComponent = 0;
  let tripComponent = 0;

  if (type === 'Distance-Based' || type === 'Hybrid') {
    distanceComponent = roundCurrency(Math.max(0, sampleDistanceKm - minDist) * perKm);
  }
  if (type === 'Per-Trip' || type === 'Hybrid' || type === 'Operational Allowance') {
    tripComponent = roundCurrency(Math.max(0, sampleTrips - minTrips) * perTrip);
  }

  return {
    base: roundCurrency(base),
    distanceComponent,
    tripComponent,
    allowance: roundCurrency(allowance),
    total: roundCurrency(base + distanceComponent + tripComponent + allowance),
  };
}

export function buildDefaultCalculationInputs(
  selectedEmployees: Employee[],
  selectedRules: CompensationRule[],
  allRules: CompensationRule[],
  trips: TripRecord[],
  periodStart: string,
  periodEnd: string
): EmployeeCalculationInput[] {
  const start = new Date(periodStart).getTime();
  const end = new Date(periodEnd).getTime();

  return selectedEmployees.map((emp) => {
    // Match employee's compensation type against selected rules first, else first selected rule, else fallback
    const matchedRule =
      selectedRules.find((r) => r.compensationType === emp.compensationType) ||
      selectedRules[0] ||
      allRules.find((r) => r.compensationType === emp.compensationType) ||
      allRules[0];

    // Filter trips for this employee within period (or fall back to all verified trips if demo period is wide/narrow)
    const periodTrips = trips.filter((t) => {
      if (t.employeeId !== emp.id) return false;
      const ts = new Date(t.date).getTime();
      return ts >= start && ts <= end;
    });

    const effectiveTrips =
      periodTrips.length > 0
        ? periodTrips
        : trips.filter((t) => t.employeeId === emp.id);

    const tripsCount = effectiveTrips.length;
    const distanceKm = effectiveTrips.reduce((sum, t) => sum + t.distanceKm, 0);

    return {
      employee: emp,
      rule: matchedRule,
      tripsCount,
      distanceKm,
      allowances: matchedRule.additionalAllowance,
      adjustments: 0,
    };
  });
}
