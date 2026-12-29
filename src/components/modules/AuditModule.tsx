import { useMemo, useState } from 'react';
import { Download, RefreshCw, Search } from 'lucide-react';
import type { AuditEntry } from '../../data/demoData';

interface AuditModuleProps {
  auditLogs: AuditEntry[];
  onRefresh: () => void;
}

export function AuditModule({ auditLogs, onRefresh }: AuditModuleProps) {
  const [actionFilter, setActionFilter] = useState<string>('All');
  const [entityFilter, setEntityFilter] = useState<string>('All');
  const [actorQuery, setActorQuery] = useState('');
  const [reasonQuery, setReasonQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const uniqueActions = useMemo(
    () => Array.from(new Set(auditLogs.map((a) => a.action))),
    [auditLogs]
  );

  const filteredLogs = useMemo(() => {
    const actorQ = actorQuery.trim().toLowerCase();
    const reasonQ = reasonQuery.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      const matchAction = actionFilter === 'All' || entry.action === actionFilter;
      const matchEntity = entityFilter === 'All' || entry.entityType === entityFilter;
      const matchActor = !actorQ || entry.actorId.toLowerCase().includes(actorQ);
      const matchReason =
        !reasonQ ||
        entry.reason.toLowerCase().includes(reasonQ) ||
        entry.target.toLowerCase().includes(reasonQ);
      return matchAction && matchEntity && matchActor && matchReason;
    });
  }, [auditLogs, actionFilter, entityFilter, actorQuery, reasonQuery]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    onRefresh();
    setTimeout(() => setIsRefreshing(false), 260);
  };

  const handleExportCsv = () => {
    const header = 'Audit ID,Timestamp,Actor ID,Action,Entity Type,Target,Reason\n';
    const rows = filteredLogs
      .map(
        (e) =>
          `${e.id},"${e.timestamp}","${e.actorId}",${e.action},${e.entityType},"${e.target}","${e.reason.replace(/"/g, '""')}"`
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glinthr-demo-audit-ledger.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Immutable Governance Ledger
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Audit Ledger
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898] tabular-nums">
            {filteredLogs.length} of {auditLogs.length} recorded workspace actions
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className="h-9 px-3.5 rounded-xl bg-[#08130d] border border-white/[0.12] text-[13px] font-medium text-white hover:bg-white/[0.06] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#6ee7b7] ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Audit CSV</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11.5px] font-medium text-[#738e80] mb-1">Action</label>
          <select
            aria-label="Action filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full h-9 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
          >
            <option value="All">All Actions</option>
            {uniqueActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11.5px] font-medium text-[#738e80] mb-1">
            Entity Type
          </label>
          <select
            aria-label="Entity Type filter"
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="w-full h-9 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
          >
            <option value="All">All Entity Types</option>
            <option value="Session">Session</option>
            <option value="Candidate">Candidate</option>
            <option value="Worker">Worker</option>
            <option value="Attendance">Attendance</option>
            <option value="Payroll">Payroll</option>
            <option value="Compliance">Compliance</option>
            <option value="Role">Role</option>
            <option value="Configuration">Configuration</option>
          </select>
        </div>

        <div>
          <label className="block text-[11.5px] font-medium text-[#738e80] mb-1">Actor ID</label>
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#6e8c7b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={actorQuery}
              onChange={(e) => setActorQuery(e.target.value)}
              placeholder="Search actor ID..."
              className="w-full h-9 rounded-xl bg-[#040b07] border border-white/10 pl-8 pr-3 text-[13px] text-white placeholder:text-[#557062]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-medium text-[#738e80] mb-1">
            Search Reason
          </label>
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#6e8c7b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={reasonQuery}
              onChange={(e) => setReasonQuery(e.target.value)}
              placeholder="Search audit reason..."
              className="w-full h-9 rounded-xl bg-[#040b07] border border-white/10 pl-8 pr-3 text-[13px] text-white placeholder:text-[#557062]"
            />
          </div>
        </div>
      </div>

      {/* Audit Ledger Table */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
              <th className="py-3 px-5">Timestamp</th>
              <th className="py-3 px-4">Actor ID</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Entity &amp; Target</th>
              <th className="py-3 px-5">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-5 text-center text-[#8ba898]">
                  No audit records match your active search criteria.
                </td>
              </tr>
            ) : (
              filteredLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-5 font-mono text-[12px] text-[#8ba898] tabular-nums whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-4 font-medium text-white">{entry.actorId}</td>
                  <td className="py-3 px-4 font-mono text-[12px] text-[#c4b5fd]">{entry.action}</td>
                  <td className="py-3 px-4 text-[#cde5d7]">
                    {entry.entityType} &middot; {entry.target}
                  </td>
                  <td className="py-3 px-5 text-[#8ba898]">{entry.reason}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
