export type WorkspaceSection =
  | 'dashboard'
  | 'onboarding'
  | 'workers'
  | 'attendance'
  | 'payroll'
  | 'payslips'
  | 'compliance'
  | 'roles'
  | 'configuration'
  | 'audit';

export type WorkerCategory =
  | 'Facility Ops'
  | 'Technical Support'
  | 'Security'
  | 'Corporate Staff';

export interface SiteConfig {
  id: string;
  legalEntityName: string;
  siteCode: string;
  siteDisplayName: string;
  clientAccountName: string;
  stateCode: string;
}

export interface DemoWorker {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  category: WorkerCategory;
  siteCode: string;
  clientContract: string;
  shift: 'Morning (06:00-14:00)' | 'General (09:00-18:00)' | 'Night (22:00-06:00)';
  status: 'Active' | 'On Leave' | 'Exit Initiated';
  joinedDate: string;
  monthlyGross: number;
  // Synthetic masked-by-default fields (unmasked only after >= 5 char audit reason)
  aadhaar: string;
  pan: string;
  bankAccount: string;
  medicalNotes: string;
  exitDate?: string;
  exitReason?: string;
}

export interface OnboardingCandidate {
  id: string;
  name: string;
  mobile: string;
  email: string;
  language: 'English' | 'Hindi' | 'Tamil' | 'Kannada' | 'Marathi';
  track: 'Client Site' | 'Internal Employee';
  siteCode: string;
  category: WorkerCategory;
  expectedStartDate: string;
  otpCode: string;
  kycVerified: boolean;
  status: 'OTP Pending' | 'KYC Verified' | 'Invited';
  inviteChannel?: 'Email' | 'WhatsApp';
}

export interface AttendanceRecord {
  id: string;
  date: string;
  workerId: string;
  workerName: string;
  siteCode: string;
  shift: DemoWorker['shift'];
  status: 'Present' | 'Absent' | 'Half Day' | 'On Leave';
  checkIn: string;
  checkOut: string;
  geofenceOverride: boolean;
  lastPunchAction?: 'Check In' | 'Check Out' | 'Break Start' | 'Break End';
  correctionNote?: string;
}

export interface LeaveRequest {
  id: string;
  workerId: string;
  employee: string;
  siteCode: string;
  type: string;
  dates: string;
  days: number;
  status: 'Pending' | 'Approved' | 'Declined';
}

export interface PayrollPeriod {
  id: string;
  label: string;
  status: 'Draft' | 'Calculated' | 'Approved' | 'Paid';
  cutoffDate: string;
}

export interface ClraLicense {
  id: string;
  licenseNumber: string;
  contractId: string;
  employeeName: string;
  contractName: string;
  siteName: string;
  stateCode: string;
  maxWorkers: number;
  validFrom: string;
  validTo: string;
}

export interface StatutoryRegisterItem {
  id: string;
  registerName: string;
  act: string;
  siteCode: string;
  lastUpdated: string;
  status: 'Up to Date' | 'Pending Review';
}

export interface DpdpRequestItem {
  id: string;
  requester: string;
  requestType: 'Data Access' | 'Consent Withdrawal' | 'Rectification';
  submittedDate: string;
  status: 'Open' | 'Resolved';
}

export interface CustomRole {
  id: string;
  name: string;
  permissionBundle:
    | 'Operations Full'
    | 'Site Supervisor'
    | 'Payroll & Finance'
    | 'Compliance Auditor'
    | 'Read-Only Viewer';
  status: 'Active' | 'Draft' | 'Archived';
  sensitiveAccess: {
    aadhaar: boolean;
    pan: boolean;
    bankAccount: boolean;
    salary: boolean;
    medicalRecords: boolean;
  };
  assignedCount: number;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorId: string;
  action:
    | 'SIGN_IN'
    | 'SIGN_OUT'
    | 'DASHBOARD_REFRESH'
    | 'CANDIDATE_REGISTERED'
    | 'OTP_VERIFIED'
    | 'WORKER_INVITED'
    | 'UNMASK_PII'
    | 'WORKER_EXIT_INITIATED'
    | 'MARK_ALL_PRESENT'
    | 'BULK_ATTENDANCE_CSV'
    | 'GEOFENCE_OVERRIDE'
    | 'ATTENDANCE_CORRECTED'
    | 'PAYROLL_CALCULATED'
    | 'CLRA_LICENSE_ADDED'
    | 'ROLE_SAVED'
    | 'SITE_CONFIG_SAVED';
  entityType:
    | 'Session'
    | 'Candidate'
    | 'Worker'
    | 'Attendance'
    | 'Payroll'
    | 'Compliance'
    | 'Role'
    | 'Configuration';
  target: string;
  reason: string;
}

export interface QaTestCaseNote {
  id: string;
  module: string;
  summary: string;
  status: 'Verified Locally' | 'Open QA Issue';
}

export const INITIAL_SITES: SiteConfig[] = [
  {
    id: 'SITE-1',
    legalEntityName: 'GlintHR Demo Workforce Pvt Ltd',
    siteCode: 'BLR-NORTH-01',
    siteDisplayName: 'Bengaluru North Tech Campus (Demo)',
    clientAccountName: 'NovaCore Systems Demo',
    stateCode: 'KA',
  },
  {
    id: 'SITE-2',
    legalEntityName: 'GlintHR Demo Workforce Pvt Ltd',
    siteCode: 'MUM-WEST-02',
    siteDisplayName: 'Mumbai West Logistics Hub (Demo)',
    clientAccountName: 'Meridian Freight Demo',
    stateCode: 'MH',
  },
  {
    id: 'SITE-3',
    legalEntityName: 'GlintHR Demo Corporate Services',
    siteCode: 'DEL-HQ-03',
    siteDisplayName: 'Gurugram Operations HQ (Demo)',
    clientAccountName: 'Internal Corporate',
    stateCode: 'HR',
  },
];

export const INITIAL_WORKERS: DemoWorker[] = [
  {
    id: 'WKR-1001',
    name: 'Aarav Kulkarni (Demo)',
    email: 'aarav.k@demo.glinthr.test',
    mobile: '9876501001',
    role: 'Site Operations Lead',
    category: 'Facility Ops',
    siteCode: 'BLR-NORTH-01',
    clientContract: 'CTR-NC-2026',
    shift: 'General (09:00-18:00)',
    status: 'Active',
    joinedDate: '2025-04-12',
    monthlyGross: 68000,
    aadhaar: '4821-7390-1104',
    pan: 'DEMOQ1001A',
    bankAccount: 'HDFC-0049-8821-1001',
    medicalNotes: 'Annual fitness check cleared (Synthetic Demo)',
  },
  {
    id: 'WKR-1002',
    name: 'Meera Nair (Demo)',
    email: 'meera.n@demo.glinthr.test',
    mobile: '9876501002',
    role: 'L2 Systems Technician',
    category: 'Technical Support',
    siteCode: 'BLR-NORTH-01',
    clientContract: 'CTR-NC-2026',
    shift: 'Morning (06:00-14:00)',
    status: 'Active',
    joinedDate: '2025-07-01',
    monthlyGross: 54000,
    aadhaar: '6194-2205-8832',
    pan: 'DEMOQ1002B',
    bankAccount: 'ICIC-0081-4412-1002',
    medicalNotes: 'No restrictions (Synthetic Demo)',
  },
  {
    id: 'WKR-1003',
    name: 'Rohan Deshmukh (Demo)',
    email: 'rohan.d@demo.glinthr.test',
    mobile: '9876501003',
    role: 'Shift Security Supervisor',
    category: 'Security',
    siteCode: 'MUM-WEST-02',
    clientContract: 'CTR-MF-2026',
    shift: 'Night (22:00-06:00)',
    status: 'Active',
    joinedDate: '2024-11-18',
    monthlyGross: 46500,
    aadhaar: '7742-1094-5521',
    pan: 'DEMOQ1003C',
    bankAccount: 'AXIS-0019-7731-1003',
    medicalNotes: 'Vision acuity certified (Synthetic Demo)',
  },
  {
    id: 'WKR-1004',
    name: 'Sneha Verma (Demo)',
    email: 'sneha.v@demo.glinthr.test',
    mobile: '9876501004',
    role: 'People Compliance Specialist',
    category: 'Corporate Staff',
    siteCode: 'DEL-HQ-03',
    clientContract: 'INTERNAL-HQ',
    shift: 'General (09:00-18:00)',
    status: 'On Leave',
    joinedDate: '2025-01-09',
    monthlyGross: 74000,
    aadhaar: '3308-9412-6670',
    pan: 'DEMOQ1004D',
    bankAccount: 'SBIN-0032-9914-1004',
    medicalNotes: 'Standard corporate plan (Synthetic Demo)',
  },
  {
    id: 'WKR-1005',
    name: 'Karthik Iyer (Demo)',
    email: 'karthik.i@demo.glinthr.test',
    mobile: '9876501005',
    role: 'HVAC Field Engineer',
    category: 'Technical Support',
    siteCode: 'MUM-WEST-02',
    clientContract: 'CTR-MF-2026',
    shift: 'Morning (06:00-14:00)',
    status: 'Active',
    joinedDate: '2025-09-14',
    monthlyGross: 51000,
    aadhaar: '8920-4411-3092',
    pan: 'DEMOQ1005E',
    bankAccount: 'KOTK-0077-1129-1005',
    medicalNotes: 'Safety harness certified (Synthetic Demo)',
  },
];

export const INITIAL_CANDIDATES: OnboardingCandidate[] = [
  {
    id: 'CND-201',
    name: 'Priya Menon (Demo)',
    mobile: '9876502201',
    email: 'priya.m@demo.glinthr.test',
    language: 'English',
    track: 'Client Site',
    siteCode: 'BLR-NORTH-01',
    category: 'Technical Support',
    expectedStartDate: '2026-12-22',
    otpCode: '482910',
    kycVerified: false,
    status: 'OTP Pending',
  },
  {
    id: 'CND-202',
    name: 'Vikram Joshi (Demo)',
    mobile: '9876502202',
    email: 'vikram.j@demo.glinthr.test',
    language: 'Hindi',
    track: 'Client Site',
    siteCode: 'MUM-WEST-02',
    category: 'Security',
    expectedStartDate: '2026-12-28',
    otpCode: '739104',
    kycVerified: true,
    status: 'Invited',
    inviteChannel: 'WhatsApp',
  },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'ATT-501',
    date: '2026-12-15',
    workerId: 'WKR-1001',
    workerName: 'Aarav Kulkarni (Demo)',
    siteCode: 'BLR-NORTH-01',
    shift: 'General (09:00-18:00)',
    status: 'Present',
    checkIn: '09:02',
    checkOut: '18:07',
    geofenceOverride: false,
  },
  {
    id: 'ATT-502',
    date: '2026-12-15',
    workerId: 'WKR-1002',
    workerName: 'Meera Nair (Demo)',
    siteCode: 'BLR-NORTH-01',
    shift: 'Morning (06:00-14:00)',
    status: 'Present',
    checkIn: '05:58',
    checkOut: '14:04',
    geofenceOverride: false,
  },
  {
    id: 'ATT-503',
    date: '2026-12-15',
    workerId: 'WKR-1003',
    workerName: 'Rohan Deshmukh (Demo)',
    siteCode: 'MUM-WEST-02',
    shift: 'Night (22:00-06:00)',
    status: 'Absent',
    checkIn: '--:--',
    checkOut: '--:--',
    geofenceOverride: false,
  },
  {
    id: 'ATT-504',
    date: '2026-12-15',
    workerId: 'WKR-1004',
    workerName: 'Sneha Verma (Demo)',
    siteCode: 'DEL-HQ-03',
    shift: 'General (09:00-18:00)',
    status: 'On Leave',
    checkIn: '--:--',
    checkOut: '--:--',
    geofenceOverride: false,
  },
  {
    id: 'ATT-505',
    date: '2026-12-15',
    workerId: 'WKR-1005',
    workerName: 'Karthik Iyer (Demo)',
    siteCode: 'MUM-WEST-02',
    shift: 'Morning (06:00-14:00)',
    status: 'Present',
    checkIn: '06:09',
    checkOut: '14:15',
    geofenceOverride: true,
    lastPunchAction: 'Check Out',
    correctionNote: 'Client gate scanner offline; verified via supervisor geofence override',
  },
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LR-301',
    workerId: 'WKR-1002',
    employee: 'Meera Nair (Demo)',
    siteCode: 'BLR-NORTH-01',
    type: 'Annual Leave',
    dates: 'Dec 24 – Dec 26, 2026',
    days: 3,
    status: 'Pending',
  },
  {
    id: 'LR-302',
    workerId: 'WKR-1004',
    employee: 'Sneha Verma (Demo)',
    siteCode: 'DEL-HQ-03',
    type: 'Medical Leave',
    dates: 'Dec 15 – Dec 16, 2026',
    days: 2,
    status: 'Approved',
  },
];

export const INITIAL_PAYROLL_PERIODS: PayrollPeriod[] = [
  { id: '2026-12', label: 'December 2026 (Current Cycle)', status: 'Draft', cutoffDate: '2026-12-28' },
  { id: '2026-11', label: 'November 2026', status: 'Paid', cutoffDate: '2026-11-28' },
  { id: '2026-10', label: 'October 2026', status: 'Paid', cutoffDate: '2026-10-28' },
];

export const INITIAL_CLRA_LICENSES: ClraLicense[] = [
  {
    id: 'CLRA-01',
    licenseNumber: 'KA-CLRA-2026-0842',
    contractId: 'CTR-NC-2026',
    employeeName: 'Aarav Kulkarni (Demo)',
    contractName: 'NovaCore Campus Facility Ops',
    siteName: 'Bengaluru North Tech Campus (Demo)',
    stateCode: 'KA',
    maxWorkers: 120,
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
  },
  {
    id: 'CLRA-02',
    licenseNumber: 'MH-CLRA-2026-1190',
    contractId: 'CTR-MF-2026',
    employeeName: 'Rohan Deshmukh (Demo)',
    contractName: 'Meridian Logistics Site Security',
    siteName: 'Mumbai West Logistics Hub (Demo)',
    stateCode: 'MH',
    maxWorkers: 85,
    validFrom: '2026-03-01',
    validTo: '2027-02-28',
  },
];

export const INITIAL_STATUTORY_REGISTERS: StatutoryRegisterItem[] = [
  {
    id: 'REG-A',
    registerName: 'Form XIII — Register of Workmen Employed by Contractor',
    act: 'CLRA Act, 1970',
    siteCode: 'BLR-NORTH-01',
    lastUpdated: '2026-12-14',
    status: 'Up to Date',
  },
  {
    id: 'REG-B',
    registerName: 'Form XVII — Register of Wages & Deductions',
    act: 'Payment of Wages Act',
    siteCode: 'MUM-WEST-02',
    lastUpdated: '2026-11-30',
    status: 'Pending Review',
  },
];

export const INITIAL_DPDP_QUEUE: DpdpRequestItem[] = [
  {
    id: 'DPDP-41',
    requester: 'Sneha Verma (Demo)',
    requestType: 'Data Access',
    submittedDate: '2026-12-12',
    status: 'Open',
  },
  {
    id: 'DPDP-40',
    requester: 'Karthik Iyer (Demo)',
    requestType: 'Rectification',
    submittedDate: '2026-12-08',
    status: 'Resolved',
  },
];

export const INITIAL_ROLES: CustomRole[] = [
  {
    id: 'ROLE-1',
    name: 'Workspace Admin',
    permissionBundle: 'Operations Full',
    status: 'Active',
    sensitiveAccess: {
      aadhaar: true,
      pan: true,
      bankAccount: true,
      salary: true,
      medicalRecords: true,
    },
    assignedCount: 2,
  },
  {
    id: 'ROLE-2',
    name: 'Site Supervisor',
    permissionBundle: 'Site Supervisor',
    status: 'Active',
    sensitiveAccess: {
      aadhaar: false,
      pan: false,
      bankAccount: false,
      salary: false,
      medicalRecords: true,
    },
    assignedCount: 6,
  },
  {
    id: 'ROLE-3',
    name: 'Payroll Reviewer (Draft)',
    permissionBundle: 'Payroll & Finance',
    status: 'Draft',
    sensitiveAccess: {
      aadhaar: false,
      pan: true,
      bankAccount: true,
      salary: true,
      medicalRecords: false,
    },
    assignedCount: 0,
  },
];

export const INITIAL_AUDIT_LOG: AuditEntry[] = [
  {
    id: 'AUD-904',
    timestamp: '2026-12-15 21:30',
    actorId: 'admin',
    action: 'SIGN_IN',
    entityType: 'Session',
    target: 'GlintHR Demo Sandbox',
    reason: 'Authenticated workspace operator session',
  },
  {
    id: 'AUD-903',
    timestamp: '2026-12-15 18:15',
    actorId: 'admin',
    action: 'GEOFENCE_OVERRIDE',
    entityType: 'Attendance',
    target: 'WKR-1005 (MUM-WEST-02)',
    reason: 'Client gate scanner offline; supervisor verified on-site punch',
  },
  {
    id: 'AUD-902',
    timestamp: '2026-12-15 16:05',
    actorId: 'admin',
    action: 'CLRA_LICENSE_ADDED',
    entityType: 'Compliance',
    target: 'MH-CLRA-2026-1190',
    reason: 'Registered annual contract labor license for Mumbai West hub',
  },
  {
    id: 'AUD-901',
    timestamp: '2026-12-14 14:22',
    actorId: 'admin',
    action: 'ROLE_SAVED',
    entityType: 'Role',
    target: 'Payroll Reviewer (Draft)',
    reason: 'Saved draft RBAC policy pending security review',
  },
];

// Preserved QA test case findings rather than hiding unresolved issues
export const QA_ISSUES_LEDGER: QaTestCaseNote[] = [
  {
    id: 'QA-TC-03',
    module: 'Onboarding',
    summary: 'External SMS/WhatsApp gateway is simulated locally in Demo mode; OTP code is surfaced in sandbox for test verification.',
    status: 'Open QA Issue',
  },
  {
    id: 'QA-TC-05',
    module: 'Attendance & Leave',
    summary: 'Bulk CSV import requires UTF-8 header row (workerId,status,checkIn,checkOut); malformed rows are rejected per line.',
    status: 'Open QA Issue',
  },
  {
    id: 'QA-TC-08',
    module: 'Compliance',
    summary: 'CLRA State Code cross-check against state-specific license prefix rules remains flagged for backend API enforcement.',
    status: 'Open QA Issue',
  },
];
