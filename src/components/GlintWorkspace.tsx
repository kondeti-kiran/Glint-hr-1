import React, { useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { GlintLogo } from './GlintLogo';
import type { AuthSession } from './LoginView';
import { GlassTransitionOverlay } from './GlassTransitionOverlay';
import {
  getSoundEnabled,
  playGlassHover,
  playGlassSelect,
  setSoundEnabled,
} from '../utils/glassAudio';
import {
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOG,
  INITIAL_CANDIDATES,
  INITIAL_CLRA_LICENSES,
  INITIAL_DPDP_QUEUE,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_PAYROLL_PERIODS,
  INITIAL_ROLES,
  INITIAL_SITES,
  INITIAL_STATUTORY_REGISTERS,
  INITIAL_WORKERS,
  type AttendanceRecord,
  type AuditEntry,
  type ClraLicense,
  type CustomRole,
  type DemoWorker,
  type DpdpRequestItem,
  type LeaveRequest,
  type OnboardingCandidate,
  type PayrollPeriod,
  type SiteConfig,
  type StatutoryRegisterItem,
  type WorkerCategory,
  type WorkspaceSection,
} from '../data/demoData';
import { DashboardModule } from './modules/DashboardModule';
import { OnboardingModule } from './modules/OnboardingModule';
import { WorkersModule } from './modules/WorkersModule';
import { AttendanceModule } from './modules/AttendanceModule';
import { PayrollModule } from './modules/PayrollModule';
import { PayslipsModule } from './modules/PayslipsModule';
import { ComplianceModule } from './modules/ComplianceModule';
import { RolesModule } from './modules/RolesModule';
import { ConfigurationModule } from './modules/ConfigurationModule';
import { AuditModule } from './modules/AuditModule';

interface NavGroup {
  label: string;
  items: {
    id: WorkspaceSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: 'OPERATIONS',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'onboarding', label: 'Onboarding', icon: UserPlus },
      { id: 'workers', label: 'Workers', icon: Users },
      { id: 'attendance', label: 'Attendance & Leave', icon: Calendar },
    ],
  },
  {
    label: 'PAYROLL & COMPLIANCE',
    items: [
      { id: 'payroll', label: 'Payroll', icon: Wallet },
      { id: 'payslips', label: 'Payslips', icon: FileText },
      { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
    ],
  },
  {
    label: 'GOVERNANCE & SYSTEM',
    items: [
      { id: 'roles', label: 'Roles & Access', icon: KeyRound },
      { id: 'configuration', label: 'Configuration', icon: SlidersHorizontal },
      { id: 'audit', label: 'Audit Log', icon: History },
    ],
  },
];

interface GlintWorkspaceProps {
  session: AuthSession;
  onSignOut: () => void;
}

export function GlintWorkspace({ session, onSignOut }: GlintWorkspaceProps) {
  const [section, setSection] = useState<WorkspaceSection>('dashboard');
  const [pendingSection, setPendingSection] = useState<WorkspaceSection | null>(null);
  const [transitionKey, setTransitionKey] = useState(0);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => getSoundEnabled());
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);

  const [spotlight, setSpotlight] = useState<{ x: number; y: number; visible: boolean }>({
    x: 40,
    y: 140,
    visible: false,
  });
  const [hoveredItem, setHoveredItem] = useState<{
    id: string;
    label: string;
    sublabel?: string;
    y: number;
    badge?: number;
  } | null>(null);
  const desktopAsideRef = useRef<HTMLElement | null>(null);
  const lastHoveredRef = useRef<WorkspaceSection | null>(null);
  const isTransitioning = pendingSection !== null;

  // Coherent DEMO DATA state across all 10 modules
  const [sites, setSites] = useState<SiteConfig[]>(INITIAL_SITES);
  const [workers, setWorkers] = useState<DemoWorker[]>(INITIAL_WORKERS);
  const [candidates, setCandidates] = useState<OnboardingCandidate[]>(INITIAL_CANDIDATES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [payrollPeriods, setPayrollPeriods] = useState<PayrollPeriod[]>(INITIAL_PAYROLL_PERIODS);
  const [clraLicenses, setClraLicenses] = useState<ClraLicense[]>(INITIAL_CLRA_LICENSES);
  const [registers, setRegisters] = useState<StatutoryRegisterItem[]>(INITIAL_STATUTORY_REGISTERS);
  const [dpdpQueue, setDpdpQueue] = useState<DpdpRequestItem[]>(INITIAL_DPDP_QUEUE);
  const [roles, setRoles] = useState<CustomRole[]>(INITIAL_ROLES);
  const [activeRolePreviewId, setActiveRolePreviewId] = useState<string>(INITIAL_ROLES[0].id);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);

  // Request Leave Modal (triggered from Attendance module)
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('Annual Leave');
  const [leaveDates, setLeaveDates] = useState('');
  const [leaveDays, setLeaveDays] = useState('2');

  const pendingLeaveCount = leaveRequests.filter((req) => req.status === 'Pending').length;
  const activePreviewRole = roles.find((r) => r.id === activeRolePreviewId) ?? roles[0];

  const appendAudit = (
    action: AuditEntry['action'],
    entityType: AuditEntry['entityType'],
    target: string,
    reason: string
  ) => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setAuditLogs((prev) => [
      {
        id: `AUD-${905 + prev.length}`,
        timestamp: stamp,
        actorId: session.identifier,
        action,
        entityType,
        target,
        reason,
      },
      ...prev,
    ]);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      playGlassSelect();
    }
  };

  const selectSection = (nextSection: WorkspaceSection) => {
    if (isTransitioning) return;
    playGlassSelect();
    setMobileNavOpen(false);
    setPendingSection(nextSection);
    setTransitionKey((k) => k + 1);
  };

  const handleTransitionComplete = () => {
    if (pendingSection) {
      setSection(pendingSection);
      setPendingSection(null);
    }
  };

  const updateSpotlightFromPointer = (el: HTMLElement, clientX: number, clientY: number) => {
    const asideEl = el.closest('aside');
    if (!asideEl) return;
    const asideRect = asideEl.getBoundingClientRect();
    const x = Math.max(18, Math.min(asideRect.width - 16, clientX - asideRect.left));
    const y = Math.max(44, Math.min(asideRect.height - 44, clientY - asideRect.top));
    setSpotlight({ x, y, visible: true });
  };

  const updateHoveredTooltip = (
    el: HTMLElement,
    info: { id: string; label: string; sublabel?: string; badge?: number }
  ) => {
    const asideEl = desktopAsideRef.current;
    if (!asideEl) return;
    const asideRect = asideEl.getBoundingClientRect();
    const btnRect = el.getBoundingClientRect();
    setHoveredItem({
      ...info,
      y: btnRect.top - asideRect.top + btnRect.height / 2,
    });
  };

  const handleSidebarItemEnter = (
    itemId: WorkspaceSection,
    label: string,
    badge: number | undefined,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    updateSpotlightFromPointer(e.currentTarget, e.clientX, e.clientY);
    updateHoveredTooltip(e.currentTarget, { id: itemId, label, badge });
    if (!isTransitioning && lastHoveredRef.current !== itemId) {
      lastHoveredRef.current = itemId;
      playGlassHover();
    }
  };

  const handleSidebarNavMove = (e: React.MouseEvent<HTMLElement>) => {
    updateSpotlightFromPointer(e.currentTarget, e.clientX, e.clientY);
  };

  const handleSidebarNavLeave = () => {
    lastHoveredRef.current = null;
    setHoveredItem(null);
    setSpotlight((prev) => ({ ...prev, visible: false }));
  };

  // Module Handlers
  const handleRegisterCandidate = (candidate: OnboardingCandidate) => {
    setCandidates((prev) => [candidate, ...prev]);
    appendAudit(
      'CANDIDATE_REGISTERED',
      'Candidate',
      `${candidate.name} (${candidate.id})`,
      `Registered via ${candidate.track} track at ${candidate.siteCode}`
    );
  };

  const handleVerifyOtp = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId ? { ...c, kycVerified: true, status: 'KYC Verified' } : c
      )
    );
    appendAudit('OTP_VERIFIED', 'Candidate', candidateId, 'Completed 6-digit OTP KYC verification');
  };

  const handleSendInvite = (invite: {
    name: string;
    mobile: string;
    email: string;
    category: WorkerCategory;
    siteCode: string;
    channel: 'Email' | 'WhatsApp';
  }) => {
    const created: OnboardingCandidate = {
      id: `CND-${201 + candidates.length}`,
      name: `${invite.name} (Demo)`,
      mobile: invite.mobile,
      email: invite.email,
      language: 'English',
      track: 'Client Site',
      siteCode: invite.siteCode,
      category: invite.category,
      expectedStartDate: '2027-01-04',
      otpCode: String(Math.floor(100000 + Math.random() * 900000)),
      kycVerified: false,
      status: 'Invited',
      inviteChannel: invite.channel,
    };
    setCandidates((prev) => [created, ...prev]);
    appendAudit(
      'WORKER_INVITED',
      'Candidate',
      `${created.name} (${invite.channel})`,
      `Dispatched ${invite.channel} onboarding invite for ${invite.category}`
    );
  };

  const handleUnmaskPii = (workerId: string, reason: string) => {
    appendAudit('UNMASK_PII', 'Worker', workerId, reason);
  };

  const handleInitiateExit = (workerId: string, exitDate: string, reason: string) => {
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId ? { ...w, status: 'Exit Initiated', exitDate, exitReason: reason } : w
      )
    );
    appendAudit('WORKER_EXIT_INITIATED', 'Worker', workerId, `LWD ${exitDate}: ${reason}`);
  };

  const handleMarkAllPresent = (date: string, siteCode: string, shift: string) => {
    setAttendance((prev) => {
      const existingForDate = prev.filter((r) => r.date === date);
      if (existingForDate.length === 0) {
        const generated: AttendanceRecord[] = workers
          .filter(
            (w) =>
              (siteCode === 'All' || w.siteCode === siteCode) &&
              (shift === 'All' || w.shift === shift)
          )
          .map((w, idx) => ({
            id: `ATT-${600 + prev.length + idx}`,
            date,
            workerId: w.id,
            workerName: w.name,
            siteCode: w.siteCode,
            shift: w.shift,
            status: 'Present',
            checkIn: '09:00',
            checkOut: '18:00',
            geofenceOverride: false,
          }));
        return [...generated, ...prev];
      }

      return prev.map((r) => {
        if (
          r.date === date &&
          (siteCode === 'All' || r.siteCode === siteCode) &&
          (shift === 'All' || r.shift === shift)
        ) {
          return {
            ...r,
            status: 'Present',
            checkIn: r.checkIn === '--:--' ? '09:00' : r.checkIn,
            checkOut: r.checkOut === '--:--' ? '18:00' : r.checkOut,
          };
        }
        return r;
      });
    });

    appendAudit(
      'MARK_ALL_PRESENT',
      'Attendance',
      `${date} (${siteCode})`,
      `Bulk marked muster present for shift: ${shift}`
    );
  };

  const handleBulkCsvImport = (
    rows: { workerId: string; status: AttendanceRecord['status']; checkIn: string; checkOut: string }[],
    date: string
  ) => {
    setAttendance((prev) => {
      const next = [...prev];
      rows.forEach((row, idx) => {
        const worker = workers.find((w) => w.id === row.workerId);
        const existingIdx = next.findIndex(
          (r) => r.date === date && r.workerId === row.workerId
        );
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            status: row.status,
            checkIn: row.checkIn,
            checkOut: row.checkOut,
          };
        } else if (worker) {
          next.unshift({
            id: `ATT-CSV-${Date.now()}-${idx}`,
            date,
            workerId: worker.id,
            workerName: worker.name,
            siteCode: worker.siteCode,
            shift: worker.shift,
            status: row.status,
            checkIn: row.checkIn,
            checkOut: row.checkOut,
            geofenceOverride: false,
          });
        }
      });
      return next;
    });

    appendAudit(
      'BULK_ATTENDANCE_CSV',
      'Attendance',
      `${date} (${rows.length} rows)`,
      `Imported bulk CSV muster sheet`
    );
  };

  const handleOverridePunch = (
    workerId: string,
    projectSiteCode: string,
    action: NonNullable<AttendanceRecord['lastPunchAction']>,
    date: string
  ) => {
    const worker = workers.find((w) => w.id === workerId);
    const nowTime = new Date().toTimeString().slice(0, 5);
    setAttendance((prev) => {
      const idx = prev.findIndex((r) => r.date === date && r.workerId === workerId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          siteCode: projectSiteCode,
          status: 'Present',
          geofenceOverride: true,
          lastPunchAction: action,
          checkIn: action === 'Check In' ? nowTime : copy[idx].checkIn === '--:--' ? nowTime : copy[idx].checkIn,
          checkOut: action === 'Check Out' ? nowTime : copy[idx].checkOut,
        };
        return copy;
      }
      return [
        {
          id: `ATT-OVR-${Date.now()}`,
          date,
          workerId,
          workerName: worker?.name ?? workerId,
          siteCode: projectSiteCode,
          shift: worker?.shift ?? 'General (09:00-18:00)',
          status: 'Present',
          checkIn: nowTime,
          checkOut: action === 'Check Out' ? nowTime : '--:--',
          geofenceOverride: true,
          lastPunchAction: action,
        },
        ...prev,
      ];
    });

    appendAudit(
      'GEOFENCE_OVERRIDE',
      'Attendance',
      `${workerId} (${projectSiteCode})`,
      `Supervisor geofence override punch: ${action}`
    );
  };

  const handleCorrectAttendance = (
    recordId: string,
    checkIn: string,
    checkOut: string,
    note: string
  ) => {
    setAttendance((prev) =>
      prev.map((r) =>
        r.id === recordId
          ? { ...r, checkIn, checkOut, status: 'Present', correctionNote: note }
          : r
      )
    );
    appendAudit('ATTENDANCE_CORRECTED', 'Attendance', recordId, note);
  };

  const handleLeaveDecision = (leaveId: string, status: 'Approved' | 'Declined') => {
    setLeaveRequests((prev) => prev.map((r) => (r.id === leaveId ? { ...r, status } : r)));
  };

  const handleCreateLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveDates.trim()) return;
    const req: LeaveRequest = {
      id: `LR-${301 + leaveRequests.length}`,
      workerId: workers[0]?.id ?? 'WKR-1001',
      employee: session.identifier,
      siteCode: sites[0]?.siteCode ?? 'BLR-NORTH-01',
      type: leaveType,
      dates: leaveDates.trim(),
      days: Math.max(1, Number(leaveDays) || 1),
      status: 'Pending',
    };
    setLeaveRequests((prev) => [req, ...prev]);
    setLeaveDates('');
    setLeaveModalOpen(false);
  };

  const handleRunPayroll = (periodId: string) => {
    setPayrollPeriods((prev) =>
      prev.map((p) => (p.id === periodId ? { ...p, status: 'Calculated' } : p))
    );
    appendAudit(
      'PAYROLL_CALCULATED',
      'Payroll',
      periodId,
      `Calculated payroll for ${workers.length} demo workers`
    );
  };

  const handleAddClraLicense = (license: ClraLicense) => {
    setClraLicenses((prev) => [license, ...prev]);
    appendAudit(
      'CLRA_LICENSE_ADDED',
      'Compliance',
      license.licenseNumber,
      `Registered CLRA license for ${license.contractName} (${license.stateCode})`
    );
  };

  const handleCreateRole = (role: CustomRole) => {
    setRoles((prev) => [role, ...prev]);
    appendAudit(
      'ROLE_SAVED',
      'Role',
      role.name,
      `Saved custom role as ${role.status} (${role.permissionBundle})`
    );
  };

  const handleToggleRoleStatus = (roleId: string, status: CustomRole['status']) => {
    setRoles((prev) => prev.map((r) => (r.id === roleId ? { ...r, status } : r)));
    appendAudit('ROLE_SAVED', 'Role', roleId, `Updated role status to ${status}`);
  };

  const handleSaveSiteConfig = (updated: SiteConfig) => {
    setSites((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    appendAudit(
      'SITE_CONFIG_SAVED',
      'Configuration',
      updated.siteCode,
      `Saved site config for ${updated.legalEntityName} (${updated.clientAccountName})`
    );
  };

  const sectionLabels: Record<WorkspaceSection, string> = {
    dashboard: 'Dashboard',
    onboarding: 'Onboarding',
    workers: 'Workers',
    attendance: 'Attendance & Leave',
    payroll: 'Payroll',
    payslips: 'Payslips',
    compliance: 'Compliance',
    roles: 'Roles & Access',
    configuration: 'Configuration',
    audit: 'Audit Log',
  };

  const renderSidebarSpotlight = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 w-full z-0"
        style={{
          transform: `translate3d(0, ${spotlight.y - 84}px, 0)`,
          opacity: spotlight.visible ? 1 : 0,
          transition: prefersReduced
            ? 'opacity 120ms ease-out'
            : 'transform 150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
        }}
      >
        {/* Left-origin emerald-mint, white & purple spotlight cone */}
        <div
          className="w-[264px] h-[168px]"
          style={{
            background:
              'radial-gradient(ellipse 96% 48% at 0% 50%, rgba(255, 255, 255, 0.44) 0%, rgba(110, 231, 183, 0.34) 24%, rgba(168, 85, 247, 0.24) 50%, rgba(52, 211, 153, 0.14) 74%, transparent 100%)',
          }}
        />
        {/* Crisp horizontal beam across hovered circular icon */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[256px] h-[46px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(110, 231, 183, 0.38) 0%, rgba(255, 255, 255, 0.30) 28%, rgba(168, 85, 247, 0.28) 62%, transparent 100%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, black 22%, black 78%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, black 22%, black 78%, transparent 100%)',
          }}
        />
        {/* Cursor-tracking crystal reflection glow */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-[96px] h-[44px] rounded-full blur-md"
          style={{
            left: `${Math.max(8, spotlight.x - 48)}px`,
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.34) 0%, rgba(168, 85, 247, 0.24) 44%, rgba(52, 211, 153, 0.18) 72%, transparent 100%)',
          }}
        />
        {/* Bright left-edge emerald-to-purple emitter bar */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3.5px] h-[42px] rounded-r-full bg-gradient-to-b from-[#6ee7b7] via-white to-[#a855f7] shadow-[0_0_18px_3px_rgba(52,211,153,0.85),0_0_28px_6px_rgba(168,85,247,0.55)]" />
      </div>
    );
  };

  const renderCapsuleGlassSurface = () => (
    <>
      {/* Curved upper specular reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-10 w-[290px] h-[220px] rounded-[100%]"
        style={{
          background:
            'radial-gradient(ellipse at 32% 28%, rgba(255, 255, 255, 0.22) 0%, rgba(110, 231, 183, 0.10) 44%, transparent 74%)',
        }}
      />
      {/* Subtle dark forest emerald -> deep violet crystal refraction wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(115deg, rgba(16, 185, 129, 0.14) 0%, rgba(6, 26, 17, 0.08) 38%, rgba(168, 85, 247, 0.12) 86%, rgba(192, 132, 252, 0.16) 100%)',
        }}
      />
      {/* Left emerald-mint crystal rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 bottom-4 left-0 w-[2px] rounded-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(52,211,153,0.92) 30%, rgba(16,185,129,0.75) 70%, rgba(168,85,247,0.55) 100%)',
        }}
      />
      {/* Right electric-violet crystal rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 bottom-4 right-0 w-[2px] rounded-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(192,132,252,0.75) 0%, rgba(168,85,247,0.92) 38%, rgba(139,92,246,0.75) 75%, rgba(52,211,153,0.55) 100%)',
        }}
      />
      {/* 3D beveled inner glass edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] rounded-[inherit] border border-white/[0.14] shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.52),inset_2px_0_4px_rgba(52,211,153,0.38),inset_-2px_0_4px_rgba(168,85,247,0.42),inset_0_-2px_4px_rgba(168,85,247,0.34)]"
      />
    </>
  );

  const renderSidebarNavigation = (expanded: boolean) => (
    <nav
      aria-label="Workspace modules"
      onMouseMove={handleSidebarNavMove}
      className={`relative z-10 flex-1 overflow-y-auto overflow-x-hidden no-scrollbar ${
        expanded ? 'pr-1 space-y-5' : 'flex flex-col items-center space-y-1.5 py-0.5'
      }`}
    >
      {SIDEBAR_GROUPS.map((group, groupIndex) => (
        <div
          key={group.label}
          className={expanded ? 'w-full' : 'w-full flex flex-col items-center'}
        >
          {expanded ? (
            <div className="px-3 mb-2 text-[10.5px] font-semibold tracking-[0.09em] text-[#7ca892]">
              {group.label}
            </div>
          ) : (
            groupIndex > 0 && (
              <div
                aria-hidden="true"
                className="w-7 h-[1px] my-1 bg-gradient-to-r from-emerald-400/20 via-white/25 to-purple-400/25"
              />
            )
          )}

          <div
            className={
              expanded ? 'space-y-1' : 'flex flex-col items-center space-y-1.5'
            }
          >
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              const badge = item.id === 'attendance' && pendingLeaveCount > 0 ? pendingLeaveCount : undefined;

              if (!expanded) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isTransitioning}
                    aria-label={item.label}
                    onMouseEnter={(e) => handleSidebarItemEnter(item.id, item.label, badge, e)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onClick={() => selectSection(item.id)}
                    className={`group relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 ease-out ${
                      isTransitioning ? 'cursor-wait' : 'cursor-pointer'
                    } ${
                      active
                        ? 'bg-white text-[#140a28] border border-white shadow-[0_0_20px_rgba(255,255,255,0.9),0_0_32px_4px_rgba(168,85,247,0.82)] scale-[1.04]'
                        : 'bg-gradient-to-b from-[#0d2419]/90 to-[#06120c]/95 text-[#dcfce7]/90 border border-white/[0.18] shadow-[inset_0_1px_1px_rgba(255,255,255,0.32),0_4px_12px_rgba(0,0,0,0.48)] hover:text-white hover:border-emerald-300/60 hover:bg-gradient-to-br hover:from-emerald-500/25 hover:via-[#0d2419]/80 hover:to-purple-500/30 hover:shadow-[0_0_18px_rgba(52,211,153,0.42),0_0_24px_rgba(168,85,247,0.42),inset_0_1px_0_rgba(255,255,255,0.55)] hover:scale-[1.06]'
                    }`}
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" aria-hidden="true" />
                    {badge !== undefined && (
                      <span
                        className={`absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full font-mono text-[10px] font-semibold leading-4 text-center tabular-nums ${
                          active
                            ? 'bg-[#140a28] text-white border border-purple-300/60'
                            : 'bg-[#34d399] text-[#03170d] shadow-[0_0_10px_rgba(52,211,153,0.8)]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isTransitioning}
                  onMouseEnter={(e) => handleSidebarItemEnter(item.id, item.label, badge, e)}
                  onClick={() => selectSection(item.id)}
                  className={`relative w-full flex items-center justify-between px-2.5 py-1.5 rounded-full text-[13.5px] font-medium transition-all duration-150 ease-out whitespace-nowrap ${
                    isTransitioning ? 'cursor-wait' : 'cursor-pointer'
                  } ${
                    active
                      ? 'bg-gradient-to-r from-emerald-400/18 via-purple-500/22 to-purple-500/12 border border-purple-300/45 text-white shadow-[0_8px_24px_-6px_rgba(168,85,247,0.55),inset_0_1px_0_rgba(255,255,255,0.42)]'
                      : 'text-[#b9d8c7] border border-transparent hover:bg-gradient-to-r hover:from-emerald-500/18 hover:via-[#0d2419]/60 hover:to-purple-500/20 hover:border-emerald-300/30 hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-150 ${
                        active
                          ? 'bg-white text-[#140a28] shadow-[0_0_16px_rgba(255,255,255,0.85),0_0_22px_rgba(168,85,247,0.75)]'
                          : 'bg-[#0b1f15]/90 text-[#cce8d8] border border-white/[0.16]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {badge !== undefined && (
                    <span
                      className={`mr-1 font-mono text-[11px] tabular-nums ${
                        active ? 'text-white' : 'text-[#84b89c]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderSidebarFooter = (expanded: boolean) => {
    if (!expanded) {
      return (
        <div
          onMouseMove={handleSidebarNavMove}
          className="pt-2.5 mt-2 border-t border-white/[0.14] flex flex-col items-center space-y-2"
        >
          <button
            type="button"
            aria-label={`Glass Sounds: ${soundOn ? 'On' : 'Muted'}`}
            onClick={toggleSound}
            onMouseEnter={(e) => {
              updateSpotlightFromPointer(e.currentTarget, e.clientX, e.clientY);
              updateHoveredTooltip(e.currentTarget, {
                id: 'sounds',
                label: `Glass Sounds · ${soundOn ? 'On' : 'Muted'}`,
                sublabel: 'Settings',
              });
              playGlassHover();
            }}
            onMouseLeave={() => setHoveredItem(null)}
            className={`w-10 h-10 rounded-full flex items-center justify-center border shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_4px_12px_rgba(0,0,0,0.45)] hover:scale-[1.06] transition-all duration-150 cursor-pointer ${
              soundOn
                ? 'bg-[#17180d]/90 text-[#fbbf24] border-[#f59e0b]/60 shadow-[0_0_14px_rgba(245,158,11,0.28),inset_0_1px_0_rgba(255,255,255,0.34)]'
                : 'bg-[#0a1d14]/90 text-[#86a895] border-white/[0.18] hover:text-white'
            }`}
          >
            {soundOn ? (
              <Volume2 className="w-[17px] h-[17px]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-[17px] h-[17px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-label={`Profile: ${session.identifier} (${activePreviewRole.name})`}
            onMouseEnter={(e) => {
              updateSpotlightFromPointer(e.currentTarget, e.clientX, e.clientY);
              updateHoveredTooltip(e.currentTarget, {
                id: 'profile',
                label: session.identifier,
                sublabel: `DEMO DATA · ${activePreviewRole.name}`,
              });
              playGlassHover();
            }}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => selectSection('roles')}
            className="relative w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-[#7e22ce]/55 via-[#581c87]/70 to-[#0c1f16]/90 text-[#f3e8ff] border border-purple-300/45 shadow-[0_0_16px_rgba(168,85,247,0.38),inset_0_1px_0_rgba(255,255,255,0.48)] hover:border-purple-200/80 hover:scale-[1.06] transition-all duration-150 cursor-pointer"
          >
            <User className="w-[17px] h-[17px]" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#34d399] ring-2 ring-[#04100a] shadow-[0_0_8px_#34d399]"
            />
          </button>

          <button
            type="button"
            aria-label="Sign Out"
            onMouseEnter={(e) => {
              updateSpotlightFromPointer(e.currentTarget, e.clientX, e.clientY);
              updateHoveredTooltip(e.currentTarget, {
                id: 'signout',
                label: 'Sign Out',
              });
              playGlassHover();
            }}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => {
              playGlassSelect();
              setSignOutConfirmOpen(true);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0a1d14]/90 text-[#b7d6c5] border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.32)] hover:text-white hover:border-rose-300/55 hover:bg-rose-500/20 hover:scale-[1.06] transition-all duration-150 cursor-pointer"
          >
            <LogOut className="w-[17px] h-[17px]" aria-hidden="true" />
          </button>
        </div>
      );
    }

    return (
      <div className="pt-3.5 mt-3 border-t border-white/[0.14] space-y-2">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-2xl bg-[#091c13]/85 border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
          <div className="relative w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-[#7e22ce]/55 via-[#581c87]/70 to-[#0c1f16]/90 border border-purple-300/45 text-[#f3e8ff] shrink-0">
            <User className="w-4 h-4" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#34d399] ring-2 ring-[#06120c]"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-white truncate">{session.identifier}</div>
            <div className="text-[11px] text-[#84b89c] truncate">
              DEMO DATA &middot; {activePreviewRole.name}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSound}
          onMouseEnter={() => playGlassHover()}
          className="w-full flex items-center justify-between px-3 py-2 rounded-full text-[13px] font-medium text-[#c5e2d2] hover:text-white hover:bg-white/[0.08] border border-transparent hover:border-emerald-300/25 transition-all duration-150 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[#fbbf24]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#7ca892]" aria-hidden="true" />
            )}
            <span>Glass Sounds</span>
          </span>
          <span className="text-[11px] text-[#7ca892]">{soundOn ? 'On' : 'Muted'}</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => playGlassHover()}
          onClick={() => {
            playGlassSelect();
            setSignOutConfirmOpen(true);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] font-medium text-[#c5e2d2] hover:text-white hover:bg-white/[0.08] border border-transparent hover:border-rose-300/25 transition-all duration-150 cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-[#84b89c]" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    );
  };

  return (
    <div className="relative h-screen bg-[#020805] text-[#ecfdf5] flex overflow-hidden">
      {/* Deep dark forest-emerald + obsidian violet ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 64% at 12% 28%, rgba(6, 78, 49, 0.42) 0%, rgba(4, 47, 30, 0.18) 48%, transparent 76%), radial-gradient(circle 460px at 88% 92%, rgba(126, 34, 206, 0.18) 0%, transparent 72%), radial-gradient(ellipse 65% 50% at 68% 0%, rgba(16, 85, 52, 0.24) 0%, transparent 72%)',
        }}
      />

      {/* Emerald-mint & purple refractive ambient light behind the dark forest crystal capsule */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 left-0 w-[300px] z-0 overflow-hidden">
        <div
          className="absolute -left-10 top-8 w-52 h-56 rounded-full blur-[44px]"
          style={{
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.46) 0%, rgba(6, 95, 70, 0.24) 55%, transparent 78%)',
          }}
        />
        <div
          className="absolute left-8 top-[36%] w-48 h-52 rounded-full blur-[46px]"
          style={{
            background:
              'radial-gradient(circle, rgba(168, 85, 247, 0.34) 0%, rgba(16, 185, 129, 0.18) 55%, transparent 78%)',
          }}
        />
        <div
          className="absolute -left-4 bottom-8 w-48 h-48 rounded-full blur-[44px]"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.32) 0%, rgba(139, 92, 246, 0.26) 58%, transparent 78%)',
          }}
        />
      </div>

      {/* Desktop Floating Dark-Forest Crystal Capsule Sidebar */}
      <aside
        ref={desktopAsideRef}
        onMouseLeave={handleSidebarNavLeave}
        style={{
          backdropFilter: 'blur(26px) saturate(180%)',
          WebkitBackdropFilter: 'blur(26px) saturate(180%)',
          background:
            'linear-gradient(155deg, rgba(10, 38, 25, 0.72) 0%, rgba(4, 16, 11, 0.78) 46%, rgba(18, 10, 32, 0.76) 100%)',
        }}
        className={`relative z-20 hidden lg:flex ${
          sidebarExpanded ? 'w-[264px] rounded-[28px] px-4 py-4' : 'w-[78px] rounded-[999px] px-2 py-4'
        } lg:my-4 lg:ml-4 shrink-0 flex-col overflow-visible border border-white/[0.24] shadow-[0_28px_68px_-12px_rgba(0,0,0,0.94),-6px_0_30px_-12px_rgba(52,211,153,0.34),6px_0_30px_-12px_rgba(168,85,247,0.34),inset_0_1.5px_1.5px_rgba(255,255,255,0.6),inset_2px_0_4px_rgba(52,211,153,0.42),inset_-2px_0_4px_rgba(168,85,247,0.42),inset_0_-2px_5px_rgba(168,85,247,0.32)] transition-[width,border-radius,padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]`}
      >
        {/* Clipped crystal glass reflections & left-origin spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
        >
          {renderCapsuleGlassSurface()}
          {renderSidebarSpotlight()}
        </div>

        {/* Floating feature label on hover when capsule is collapsed */}
        {!sidebarExpanded && hoveredItem && (
          <div
            role="tooltip"
            style={{
              top: `${hoveredItem.y}px`,
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              background:
                'linear-gradient(135deg, rgba(6, 24, 16, 0.90) 0%, rgba(12, 14, 28, 0.90) 100%)',
            }}
            className="pointer-events-none absolute left-full ml-3.5 -translate-y-1/2 z-50 px-3.5 py-1.5 rounded-xl border border-emerald-300/35 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.9),0_0_22px_-4px_rgba(168,85,247,0.5),inset_0_1px_0_rgba(255,255,255,0.38)] whitespace-nowrap"
          >
            {/* Luminous purple-white beam bridge dot */}
            <span
              aria-hidden="true"
              className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_12px_3px_rgba(168,85,247,0.95)]"
            />
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-white">{hoveredItem.label}</span>
              {hoveredItem.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full bg-white text-[#140a28] font-mono text-[10px] font-semibold tabular-nums">
                  {hoveredItem.badge}
                </span>
              )}
            </div>
            {hoveredItem.sublabel && (
              <div className="text-[11px] text-[#9ec4b0]">{hoveredItem.sublabel}</div>
            )}
          </div>
        )}

        {/* Capsule Header: Brand Prism + Expand/Collapse Control */}
        <div
          className={`relative z-10 flex ${
            sidebarExpanded
              ? 'items-center justify-between px-1 pb-4'
              : 'flex-col items-center gap-2 pb-3'
          }`}
        >
          <div
            className={
              sidebarExpanded
                ? ''
                : 'w-10 h-10 rounded-full flex items-center justify-center bg-[#092016]/90 border border-white/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.38)]'
            }
          >
            <GlintLogo size="sm" iconOnly={!sidebarExpanded} />
          </div>
          <button
            type="button"
            onClick={() => {
              playGlassSelect();
              setHoveredItem(null);
              setSidebarExpanded((prev) => !prev);
            }}
            onMouseEnter={() => playGlassHover()}
            aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#0a2217]/85 text-[#c7e6d5] border border-white/[0.24] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:text-white hover:border-emerald-300/60 hover:bg-[#103322] transition-all duration-150 cursor-pointer shrink-0"
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderSidebarNavigation(sidebarExpanded)}
        <div className="relative z-10">{renderSidebarFooter(sidebarExpanded)}</div>
      </aside>

      {/* Mobile Floating Dark-Forest Crystal Glass Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex p-3">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside
            style={{
              backdropFilter: 'blur(26px) saturate(180%)',
              WebkitBackdropFilter: 'blur(26px) saturate(180%)',
              background:
                'linear-gradient(155deg, rgba(10, 38, 25, 0.86) 0%, rgba(4, 16, 11, 0.90) 48%, rgba(18, 10, 32, 0.88) 100%)',
            }}
            className="relative z-10 w-[268px] rounded-[28px] overflow-hidden border border-white/[0.24] p-4 flex flex-col shadow-[0_28px_68px_-12px_rgba(0,0,0,0.95),inset_0_1.5px_1.5px_rgba(255,255,255,0.55)]"
          >
            {renderCapsuleGlassSurface()}
            {renderSidebarSpotlight()}
            <div className="relative z-10 flex items-center justify-between px-1 pb-5">
              <GlintLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#0a2217]/85 text-[#c7e6d5] hover:text-white border border-white/[0.22] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarNavigation(true)}
            <div className="relative z-10">{renderSidebarFooter(true)}</div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-white/[0.08] bg-[#050d09]/65 backdrop-blur-xl px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-[#8ba898] hover:text-white hover:bg-white/[0.05] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[14px] truncate">
              <span className="text-[#6e8c7b]">GlintHR</span>
              <span className="text-[#455e50]" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-white truncate">{sectionLabels[section]}</span>
            </div>
          </div>

          <div className="text-[12px] text-[#8ba898] whitespace-nowrap shrink-0">
            DEMO DATA &middot; Sandbox Environment
          </div>
        </header>

        <main className="flex-1 px-5 sm:px-8 py-7 max-w-[1200px] w-full mx-auto overflow-y-auto">
          {section === 'dashboard' && (
            <DashboardModule
              workers={workers}
              candidates={candidates}
              attendance={attendance}
              payrollPeriods={payrollPeriods}
              auditLogs={auditLogs}
              onRefresh={() =>
                appendAudit(
                  'DASHBOARD_REFRESH',
                  'Session',
                  'Operations Dashboard',
                  'Refreshed synthetic demo summary counters'
                )
              }
              onNavigate={selectSection}
            />
          )}

          {section === 'onboarding' && (
            <OnboardingModule
              candidates={candidates}
              workers={workers}
              sites={sites}
              onRegisterCandidate={handleRegisterCandidate}
              onVerifyOtp={handleVerifyOtp}
              onSendInvite={handleSendInvite}
            />
          )}

          {section === 'workers' && (
            <WorkersModule
              workers={workers}
              sites={sites}
              activeRolePreview={activePreviewRole}
              onUnmaskPii={handleUnmaskPii}
              onInitiateExit={handleInitiateExit}
            />
          )}

          {section === 'attendance' && (
            <AttendanceModule
              attendance={attendance}
              leaveRequests={leaveRequests}
              workers={workers}
              sites={sites}
              onMarkAllPresent={handleMarkAllPresent}
              onBulkCsvImport={handleBulkCsvImport}
              onOverridePunch={handleOverridePunch}
              onCorrectAttendance={handleCorrectAttendance}
              onLeaveDecision={handleLeaveDecision}
              onRequestLeave={() => setLeaveModalOpen(true)}
            />
          )}

          {section === 'payroll' && (
            <PayrollModule
              workers={workers}
              periods={payrollPeriods}
              onRunPayroll={handleRunPayroll}
            />
          )}

          {section === 'payslips' && (
            <PayslipsModule workers={workers} periods={payrollPeriods} />
          )}

          {section === 'compliance' && (
            <ComplianceModule
              licenses={clraLicenses}
              registers={registers}
              dpdpQueue={dpdpQueue}
              sites={sites}
              onAddClraLicense={handleAddClraLicense}
              onResolveDpdp={(id) =>
                setDpdpQueue((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, status: 'Resolved' } : d))
                )
              }
              onVerifyRegister={(id) =>
                setRegisters((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, status: 'Up to Date' } : r))
                )
              }
            />
          )}

          {section === 'roles' && (
            <RolesModule
              roles={roles}
              activeRolePreviewId={activeRolePreviewId}
              onSelectPreviewRole={setActiveRolePreviewId}
              onCreateRole={handleCreateRole}
              onToggleRoleStatus={handleToggleRoleStatus}
            />
          )}

          {section === 'configuration' && (
            <ConfigurationModule sites={sites} onSaveSiteConfig={handleSaveSiteConfig} />
          )}

          {section === 'audit' && (
            <AuditModule
              auditLogs={auditLogs}
              onRefresh={() =>
                appendAudit(
                  'DASHBOARD_REFRESH',
                  'Session',
                  'Audit Ledger',
                  'Refreshed immutable audit ledger view'
                )
              }
            />
          )}
        </main>
      </div>

      {/* Request Leave Modal */}
      {leaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-white">Request Leave</h2>
              <button
                type="button"
                onClick={() => setLeaveModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateLeave} className="space-y-3.5">
              <div>
                <label className="block text-[13px] font-medium text-[#b9d2c4] mb-1">
                  Leave type
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[14px] text-white"
                >
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Personal Day">Personal Day</option>
                  <option value="Medical Leave">Medical Leave</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#b9d2c4] mb-1">Dates</label>
                <input
                  required
                  value={leaveDates}
                  onChange={(e) => setLeaveDates(e.target.value)}
                  placeholder="Jan 4 – Jan 6, 2027"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[14px] text-white"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#b9d2c4] mb-1">
                  Business days
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={leaveDays}
                  onChange={(e) => setLeaveDays(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[14px] font-mono text-white"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-white/10 text-[13px] font-medium text-[#9eb9aa] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 12. Sign Out Confirmation Dialog */}
      {signOutConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4 shadow-2xl">
            <h2 id="signout-title" className="font-display text-[18px] font-semibold text-white">
              Confirm Sign Out
            </h2>
            <p className="text-[13.5px] text-[#9db5a7] leading-relaxed">
              Are you sure you want to sign out of your GlintHR session and return to the login page?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSignOutConfirmOpen(false)}
                className="h-10 px-4 rounded-xl border border-white/10 text-[13px] font-medium text-[#9eb9aa] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  playGlassSelect();
                  setSignOutConfirmOpen(false);
                  onSignOut();
                }}
                className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
              >
                Confirm Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3D Glass-Breaking Navigation Transition */}
      {pendingSection !== null && (
        <GlassTransitionOverlay
          transitionKey={transitionKey}
          targetLabel={sectionLabels[pendingSection]}
          sidebarExpanded={sidebarExpanded}
          onComplete={handleTransitionComplete}
        />
      )}
    </div>
  );
}
