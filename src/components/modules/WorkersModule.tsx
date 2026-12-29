import React, { useMemo, useState } from 'react';
import { AlertCircle, Download, Eye, EyeOff, Search, UserX, X } from 'lucide-react';
import type { CustomRole, DemoWorker, SiteConfig, WorkerCategory } from '../../data/demoData';

interface WorkersModuleProps {
  workers: DemoWorker[];
  sites: SiteConfig[];
  activeRolePreview: CustomRole;
  onUnmaskPii: (workerId: string, reason: string) => void;
  onInitiateExit: (workerId: string, exitDate: string, reason: string) => void;
}

export function WorkersModule({
  workers,
  sites,
  activeRolePreview,
  onUnmaskPii,
  onInitiateExit,
}: WorkersModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | WorkerCategory>('All');
  const [siteFilter, setSiteFilter] = useState<string>('All');

  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [unmaskedIds, setUnmaskedIds] = useState<Record<string, boolean>>({});
  const [auditReason, setAuditReason] = useState('');
  const [unmaskError, setUnmaskError] = useState<string | null>(null);

  const [exitOpen, setExitOpen] = useState(false);
  const [exitDate, setExitDate] = useState('2026-12-31');
  const [exitReason, setExitReason] = useState('');
  const [exitError, setExitError] = useState<string | null>(null);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workers.filter((w) => {
      const matchCat = categoryFilter === 'All' || w.category === categoryFilter;
      const matchSite = siteFilter === 'All' || w.siteCode === siteFilter;
      const matchSearch =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.id.toLowerCase().includes(q) ||
        w.email.toLowerCase().includes(q) ||
        w.mobile.includes(q) ||
        w.role.toLowerCase().includes(q);
      return matchCat && matchSite && matchSearch;
    });
  }, [workers, categoryFilter, siteFilter, searchQuery]);

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId) ?? null;

  const handleDownloadCsv = () => {
    const header = 'Worker ID,Name,Category,Site,Contract,Status,Joined Date\n';
    const rows = filteredWorkers
      .map(
        (w) =>
          `${w.id},"${w.name}",${w.category},${w.siteCode},${w.clientContract},${w.status},${w.joinedDate}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glinthr-demo-workers.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUnmaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorker) return;
    setUnmaskError(null);

    if (auditReason.trim().length < 5) {
      setUnmaskError('Audit reason must be at least 5 characters to unmask sensitive data.');
      return;
    }

    onUnmaskPii(selectedWorker.id, auditReason.trim());
    setUnmaskedIds((prev) => ({ ...prev, [selectedWorker.id]: true }));
    setAuditReason('');
  };

  const handleExitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorker) return;
    setExitError(null);

    if (!exitDate) {
      setExitError('Select a last working date.');
      return;
    }
    if (exitReason.trim().length < 5) {
      setExitError('Enter an exit reason of at least 5 characters.');
      return;
    }

    onInitiateExit(selectedWorker.id, exitDate, exitReason.trim());
    setExitOpen(false);
    setExitReason('');
  };

  const isUnmasked = selectedWorker ? Boolean(unmaskedIds[selectedWorker.id]) : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Viewing as {activeRolePreview.name}
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Workers Directory
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898] tabular-nums">
            {filteredWorkers.length} of {workers.length} demo worker records shown
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="h-9 px-4 rounded-xl bg-[#08130d] border border-white/[0.12] text-[13px] font-medium text-white hover:bg-white/[0.06] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#6ee7b7]" aria-hidden="true" />
          <span>Download CSV</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#08130d] border border-white/[0.08]">
          {(['All', 'Facility Ops', 'Technical Support', 'Security', 'Corporate Staff'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
                    : 'text-[#8ba898] hover:text-white border border-transparent'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            aria-label="Filter by site"
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="h-10 rounded-xl bg-[#08130d] border border-white/[0.1] px-3 text-[13px] text-white focus:outline-none focus:border-[#a78bfa]/70"
          >
            <option value="All">All Sites</option>
            {sites.map((s) => (
              <option key={s.id} value={s.siteCode}>
                {s.siteCode}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-[#6e8c7b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search worker, ID, mobile..."
              className="w-full h-10 rounded-xl bg-[#08130d] border border-white/[0.1] pl-9 pr-3 text-[13px] text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
            />
          </div>
        </div>
      </div>

      {/* Table + Worker Details Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div
          className={`${
            selectedWorker ? 'xl:col-span-2' : 'xl:col-span-3'
          } rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto`}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
                <th className="py-3 px-5">Worker</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Site &amp; Contract</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {filteredWorkers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-5 text-center text-[#8ba898]">
                    No demo workers match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredWorkers.map((w) => (
                  <tr
                    key={w.id}
                    onClick={() => {
                      setSelectedWorkerId(w.id);
                      setUnmaskError(null);
                    }}
                    className={`cursor-pointer transition-colors ${
                      selectedWorkerId === w.id ? 'bg-[#8b5cf6]/12' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-white">{w.name}</div>
                      <div className="font-mono text-[12px] text-[#6e8c7b]">
                        {w.id} &middot; {w.mobile}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#cde5d7]">{w.category}</td>
                    <td className="py-3 px-4 text-[#8ba898]">
                      {w.siteCode} &middot; {w.clientContract}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      <span
                        className={
                          w.status === 'Active'
                            ? 'text-[#6ee7b7]'
                            : w.status === 'On Leave'
                              ? 'text-amber-300'
                              : 'text-red-300'
                        }
                      >
                        {w.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedWorkerId(w.id);
                        }}
                        className="text-[12.5px] font-medium text-[#c4b5fd] hover:text-white cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Worker Details Page / Drawer */}
        {selectedWorker && (
          <section className="rounded-2xl bg-[#08130d]/90 border border-white/[0.1] p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[12px] text-[#c4b5fd]">{selectedWorker.id}</div>
                <h2 className="font-display text-[18px] font-semibold text-white">
                  {selectedWorker.name}
                </h2>
                <div className="text-[13px] text-[#8ba898]">
                  {selectedWorker.role} &middot; {selectedWorker.siteCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWorkerId(null)}
                aria-label="Close worker details"
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#040b07] border border-white/[0.08] p-4 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8ba898]">Aadhaar</span>
                <span className="font-mono text-white">
                  {isUnmasked && activeRolePreview.sensitiveAccess.aadhaar
                    ? selectedWorker.aadhaar
                    : 'XXXX-XXXX-' + selectedWorker.aadhaar.slice(-4)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ba898]">PAN</span>
                <span className="font-mono text-white">
                  {isUnmasked && activeRolePreview.sensitiveAccess.pan
                    ? selectedWorker.pan
                    : 'XXXXXX' + selectedWorker.pan.slice(-4)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ba898]">Bank Account</span>
                <span className="font-mono text-white">
                  {isUnmasked && activeRolePreview.sensitiveAccess.bankAccount
                    ? selectedWorker.bankAccount
                    : 'XXXX-XXXX-' + selectedWorker.bankAccount.slice(-4)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ba898]">Monthly Gross</span>
                <span className="font-mono tabular-nums text-white">
                  {isUnmasked && activeRolePreview.sensitiveAccess.salary
                    ? `₹${selectedWorker.monthlyGross.toLocaleString()}`
                    : '₹XX,XXX'}
                </span>
              </div>
              <div className="pt-1 border-t border-white/[0.06] text-[12px] text-[#8ba898]">
                Medical:{' '}
                <span className="text-[#cde5d7]">
                  {isUnmasked && activeRolePreview.sensitiveAccess.medicalRecords
                    ? selectedWorker.medicalNotes
                    : 'Masked until audit reason verified'}
                </span>
              </div>
            </div>

            {/* Unmask Sensitive Info Form */}
            {!isUnmasked ? (
              <form onSubmit={handleUnmaskSubmit} className="space-y-2.5">
                <label className="block text-[12.5px] font-medium text-[#b9d2c4]">
                  Audit reason to unmask sensitive fields (min 5 characters)
                </label>
                {unmaskError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-[12px] text-red-200"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{unmaskError}</span>
                  </div>
                )}
                <input
                  value={auditReason}
                  onChange={(e) => {
                    setAuditReason(e.target.value);
                    if (unmaskError) setUnmaskError(null);
                  }}
                  placeholder="e.g. Payroll bank verification"
                  className="w-full h-9 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
                />
                <button
                  type="submit"
                  className="w-full h-9 rounded-xl bg-[#8b5cf6]/28 border border-[#a78bfa]/45 text-[12.5px] font-medium text-white hover:bg-[#8b5cf6]/40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unmask Sensitive Info</span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setUnmaskedIds((prev) => ({ ...prev, [selectedWorker.id]: false }))
                }
                className="w-full h-9 rounded-xl border border-white/10 text-[12.5px] font-medium text-[#9db5a7] hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Re-mask Sensitive Info</span>
              </button>
            )}

            {/* Initiate Worker Exit */}
            {selectedWorker.status !== 'Exit Initiated' ? (
              <button
                type="button"
                onClick={() => {
                  setExitOpen(true);
                  setExitError(null);
                }}
                className="w-full h-9 rounded-xl border border-red-400/30 bg-red-500/10 text-[12.5px] font-medium text-red-200 hover:bg-red-500/20 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Initiate Worker Exit</span>
              </button>
            ) : (
              <div className="rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] text-red-200">
                Exit Initiated for {selectedWorker.exitDate}: {selectedWorker.exitReason}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Initiate Worker Exit Modal */}
      {exitOpen && selectedWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-white">
                Initiate Worker Exit &middot; {selectedWorker.name}
              </h2>
              <button
                type="button"
                onClick={() => setExitOpen(false)}
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {exitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-[12.5px] text-red-200"
              >
                {exitError}
              </div>
            )}
            <form onSubmit={handleExitSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Last Working Date
                </label>
                <input
                  type="date"
                  value={exitDate}
                  onChange={(e) => setExitDate(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Exit Reason
                </label>
                <input
                  value={exitReason}
                  onChange={(e) => setExitReason(e.target.value)}
                  placeholder="e.g. Contract completion / Resignation"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExitOpen(false)}
                  className="h-9 px-4 rounded-xl border border-white/10 text-[13px] text-[#9eb9aa] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-full bg-red-500/80 text-[13px] font-semibold text-white hover:bg-red-500 cursor-pointer"
                >
                  Confirm Exit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
