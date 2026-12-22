export type DemoRole = 'Administrator' | 'Compensation Manager' | 'Fleet Manager';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: DemoRole;
  title: string;
  department: string;
  initials: string;
  status: 'Active' | 'Invited';
  lastActive: string;
}

export type EmploymentStatus = 'Active' | 'On Leave' | 'Probation' | 'Inactive';
export type CompensationType =
  | 'Fixed Monthly'
  | 'Distance-Based'
  | 'Per-Trip'
  | 'Hybrid'
  | 'Operational Allowance';

export interface Employee {
  id: string; // e.g. EMP-1001
  fullName: string;
  email: string;
  phone: string;
  department: string;
  category: string;
  position: string;
  assignedRouteId: string;
  status: EmploymentStatus;
  joiningDate: string;
  compensationType: CompensationType;
  baseCompensation: number;
  lastCalculationDate: string;
  lastCalculatedAmount: number;
  location: string;
  employeeCode: string;
}

export interface RouteRecord {
  id: string; // e.g. RT-01
  name: string;
  origin: string;
  destination: string;
  distanceKm: number;
  assignedEmployeeIds: string[];
  tripCount: number;
  status: 'Active' | 'Seasonal' | 'Under Review';
  compensationRelevance: 'High — Distance & Trip' | 'Standard — Per Trip' | 'Fixed Corridor' | 'Hybrid Incentive';
  notes: string;
}

export interface TripRecord {
  id: string; // e.g. TRP-4001
  employeeId: string;
  routeId: string;
  date: string;
  distanceKm: number;
  category: 'Linehaul' | 'Regional Distribution' | 'Express Shuttle' | 'Cross-Dock Transfer' | 'Port Drayage';
  status: 'Verified' | 'Pending Verification' | 'Flagged';
  vehicleId?: string;
}

export interface CompensationRule {
  id: string; // e.g. RULE-01
  name: string;
  description: string;
  compensationType: CompensationType;
  eligibility: string; // Department or category
  calculationMethod: string;
  baseAmount: number;
  perKmRate: number;
  perTripRate: number;
  eligibleDistanceMin: number;
  eligibleTripsMin: number;
  additionalAllowance: number;
  effectiveDate: string;
  status: 'Active' | 'Inactive';
  applicableCount: number;
}

export interface BatchCalculationItem {
  employeeId: string;
  employeeName: string;
  department: string;
  ruleId: string;
  ruleName: string;
  compensationType: CompensationType;
  baseAmount: number;
  tripsCount: number;
  distanceKm: number;
  variableAmount: number;
  allowances: number;
  adjustments: number;
  grossTotal: number;
  requiresReview: boolean;
  exceptionReason?: string;
}

export type BatchStatus = 'Draft' | 'Pending Review' | 'Approved' | 'Returned';

export interface BatchComment {
  id: string;
  author: string;
  role: DemoRole;
  date: string;
  text: string;
  action?: 'Submitted' | 'Approved' | 'Returned' | 'Comment';
}

export interface CalculationBatch {
  id: string; // e.g. BATCH-2026-12A
  title: string;
  periodStart: string;
  periodEnd: string;
  frequency: 'Monthly' | 'Bi-Weekly' | 'Weekly';
  createdAt: string;
  createdBy: string;
  status: BatchStatus;
  ruleIds: string[];
  items: BatchCalculationItem[];
  totalGross: number;
  averageCompensation: number;
  exceptionsCount: number;
  comments: BatchComment[];
}

// --- FLEET MODULE TYPES ---

export type VehicleOperationalStatus =
  | 'Operational'
  | 'Scheduled Maintenance'
  | 'Under Repair'
  | 'Out of Service';

export type VehicleCategory =
  | 'Heavy Freight Tractor'
  | 'Box Truck'
  | 'Cargo Delivery Van'
  | 'Refrigerated Carrier'
  | 'Utility Service Van';

export interface Vehicle {
  id: string; // e.g. VEH-201
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  category: VehicleCategory;
  assignedDepartment: string;
  assignedDriverId?: string;
  currentMileage: number;
  fuelType: 'Diesel' | 'Hybrid Diesel' | 'Electric' | 'CNG';
  lastInspectionDate: string;
  nextMaintenanceDate: string;
  status: VehicleOperationalStatus;
  imageUrl: string;
  purchaseDate: string;
  depotLocation: string;
}

export type InspectionType =
  | 'Routine Inspection'
  | 'Safety Inspection'
  | 'Pre-Operation Inspection'
  | 'Scheduled Inspection';

export type ChecklistStatus = 'Pass' | 'Attention Required' | 'Failed' | 'Not Applicable';

export interface InspectionChecklistItem {
  id: string;
  category: 'Exterior' | 'Mechanical' | 'Safety' | 'Tires';
  label: string;
  status: ChecklistStatus;
  note?: string;
}

export interface InspectionRecord {
  id: string; // e.g. INS-901
  vehicleId: string;
  type: InspectionType;
  date: string;
  inspector: string;
  result: 'Passed' | 'Attention Required' | 'Failed';
  nextInspectionDate: string;
  mileageAtInspection: number;
  checklist: InspectionChecklistItem[];
  notes: string;
  photoPreviewName?: string;
  photoPreviewUrl?: string;
}

export interface MaintenanceSchedule {
  id: string; // e.g. PM-301
  vehicleId: string;
  maintenanceType: string;
  category: string;
  triggerType: 'Time-Based' | 'Mileage-Based' | 'Combined';
  dueDate: string;
  dueMileage: number;
  lastServiceDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Scheduled' | 'Due Soon' | 'Overdue' | 'Completed';
  estimatedCost: number;
  notes: string;
}

export type WorkOrderStatus =
  | 'Reported'
  | 'Diagnosed'
  | 'Awaiting Parts'
  | 'In Progress'
  | 'Completed'
  | 'Closed';

export interface WorkOrderTimelineEntry {
  id: string;
  date: string;
  actor: string;
  action: string;
  note?: string;
  status?: WorkOrderStatus;
}

export interface WorkOrder {
  id: string; // e.g. WO-701
  vehicleId: string;
  issueCategory: string;
  issueSummary: string;
  problemDescription: string;
  diagnosis: string;
  workshopId: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: WorkOrderStatus;
  estimatedCost: number;
  actualCost?: number;
  partsUsed: { name: string; quantity: number; unitCost: number }[];
  createdDate: string;
  completedDate?: string;
  notes: string;
  timeline: WorkOrderTimelineEntry[];
}

export type TireCondition = 'Optimal' | 'Good' | 'Monitor' | 'Replace Soon' | 'Retired';

export interface TireHistoryEvent {
  id: string;
  date: string;
  event: 'Registered' | 'Installed' | 'Rotated' | 'Inspected' | 'Removed' | 'Replaced';
  vehicleId?: string;
  position?: string;
  mileage?: number;
  note: string;
}

export interface TireRecord {
  id: string; // e.g. TIR-501
  serialNumber: string;
  brand: string;
  model: string;
  size: string;
  status: 'In Stock' | 'Installed' | 'In Repair' | 'Retired';
  assignedVehicleId?: string;
  position?: string; // e.g. Front Left, Drive Axle L1
  installedDate?: string;
  removedDate?: string;
  condition: TireCondition;
  treadDepthMm: number;
  mileageUsed: number;
  purchaseCost: number;
  history: TireHistoryEvent[];
}

export interface Supplier {
  id: string; // e.g. SUP-01
  name: string;
  contactPerson: string;
  serviceCategory:
    | 'Authorized Heavy Workshop'
    | 'Tire & Alignment Specialist'
    | 'Diagnostics & Electrical'
    | 'Refrigeration & Bodywork'
    | 'OEM Parts Distributor'
    | 'Preventive Service Center';
  phone: string;
  email: string;
  location: string;
  status: 'Active' | 'Inactive';
  rating: number;
  hourlyRate: number;
}

export interface VehicleUsageLog {
  id: string;
  vehicleId: string;
  date: string;
  startMileage: number;
  endMileage: number;
  distanceKm: number;
  usageCategory: 'Commercial Route' | 'Urban Delivery' | 'Port Transfer' | 'Depot Shuttle' | 'Maintenance Test';
  driverName: string;
}

// --- SHARED PLATFORM TYPES ---

export type CatalogKey =
  | 'departments'
  | 'employeeCategories'
  | 'compensationTypes'
  | 'vehicleCategories'
  | 'maintenanceCategories'
  | 'inspectionCategories'
  | 'workshops'
  | 'suppliers'
  | 'operationalStatuses';

export interface CatalogItem {
  id: string;
  catalogKey: CatalogKey;
  code: string;
  name: string;
  description: string;
  enabled: boolean;
  updatedAt: string;
}

export interface ActivityEvent {
  id: string;
  module: 'Compensation' | 'Fleet' | 'Platform';
  type:
    | 'Employee'
    | 'Rule'
    | 'Batch'
    | 'Vehicle'
    | 'Inspection'
    | 'Work Order'
    | 'Maintenance'
    | 'Catalog';
  title: string;
  description: string;
  actor: string;
  timestamp: string; // ISO or readable date-time
  date: string; // YYYY-MM-DD
  targetPath: string;
  referenceId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  module: 'Compensation' | 'Fleet' | 'Platform';
  timestamp: string;
  read: boolean;
  targetPath: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface WorkspaceSettings {
  organizationName: string;
  currency: 'USD' | 'EUR' | 'GBP';
  distanceUnit: 'km' | 'mi';
  approvalThreshold: number;
  inspectionReminderDays: number;
  maintenanceAlertKm: number;
  compactTables: boolean;
}
