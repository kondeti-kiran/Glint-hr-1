import { useState } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import {
  QA_ISSUES_LEDGER,
  type AttendanceRecord,
  type AuditEntry,
  type DemoWorker,
  type OnboardingCandidate,
  type PayrollPeriod,
  type WorkspaceSection,
} from '../../data/demoData';

interface DashboardModuleProps {
  workers: DemoWorker[];
  candidates: OnboardingCandidate[];
  attendance: AttendanceRecord[];
  payrollPeriods: PayrollPeriod[];
  auditLogs: AuditEntry[];
  onRefresh: () => void;
  onNavigate: (section: WorkspaceSection) => void;
}

export function DashboardModule({
  workers,
  candidates,
  attendance,
  payrollPeriods,
  auditLogs,
  onRefresh,
  onNavigate,
}: DashboardModuleProps) {
  const [lastRefreshed, setLastRefreshed] = useState<string>(() =>
    new Date().toTimeString().slice(0, 8)
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeWorkers = workers.filter((w) => w.status === 'Active').length;
  const exitInitiated = workers.filter((w) => w.status === 'Exit Initiated').length;
  const pendingOtp = candidates.filter((c) => !c.kycVerified).length;
  const presentToday = attendance.filter((a) => a.status === 'Present').length;
  const totalGrossMonthly = workers.reduce((sum, w) => sum + w.monthlyGross, 0);
  const currentPeriod = payrollPeriods[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    onRefresh();
    setLastRefreshed(new Date().toTimeString().slice(0, 8));
    setTimeout(() => setIsRefreshing(false), 300);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Synthetic Operations Sandbox
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Operations Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898] tabular-nums">
            Last refreshed at {lastRefreshed} &middot; Sample workforce metrics across 3 sites
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="h-9 px-4 rounded-xl bg-[#08130d] border border-white/[0.12] text-[13px] font-medium text-white hover:bg-white/[0.06] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#6ee7b7] ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Employee Summary (Demo)</div>
          <div className="mt-2 font-display text-[28px] font-semibold tabular-nums text-white">
            {workers.length}
          </div>
          <div className="mt-1 text-[12px] text-[#6ee7b7] tabular-nums">
            {activeWorkers} active &middot; {exitInitiated} exit initiated
          </div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Onboarding &amp; KYC (Demo)</div>
          <div className="mt-2 font-display text-[28px] font-semibold tabular-nums text-white">
            {candidates.length}
          </div>
          <div className="mt-1 text-[12px] text-[#c4b5fd] tabular-nums">
            {pendingOtp} awaiting 6-digit OTP
          </div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Attendance Overview (Demo)</div>
          <div className="mt-2 font-display text-[28px] font-semibold tabular-nums text-white">
            {presentToday}/{attendance.length}
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898] tabular-nums">
            Present on muster &middot; {attendance.filter((a) => a.geofenceOverride).length} override
          </div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Payroll Overview (Demo)</div>
          <div className="mt-2 font-display text-[28px] font-semibold tabular-nums text-white">
            &#8377;{(totalGrossMonthly / 1000).toFixed(1)}k
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898]">
            {currentPeriod?.id} &middot; {currentPeriod?.status}
          </div>
        </div>
      </div>

      {/* Recent Activity & QA Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
            <h2 className="font-display text-[16px] font-semibold text-white">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-[13px] font-medium text-[#c4b5fd] hover:text-white cursor-pointer"
            >
              Open Audit Log
            </button>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {auditLogs.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white truncate">
                    {entry.action} &middot; <span className="text-[#c4b5fd]">{entry.target}</span>
                  </div>
                  <div className="text-[12.5px] text-[#8ba898] truncate">{entry.reason}</div>
                </div>
                <div className="font-mono text-[12px] text-[#738e80] tabular-nums shrink-0">
                  {entry.timestamp}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Preserved QA Issues Ledger */}
        <section className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.08] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-[15px] font-semibold text-white">
              Recorded QA Issues
            </h2>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {QA_ISSUES_LEDGER.map((item) => (
              <div key={item.id} className="px-5 py-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono text-amber-300">{item.id}</span>
                  <span className="text-[#8ba898]">{item.module}</span>
                </div>
                <p className="text-[12.5px] text-[#cde5d7] leading-relaxed">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
