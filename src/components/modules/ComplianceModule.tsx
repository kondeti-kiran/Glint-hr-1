import React, { useState } from 'react';
import { AlertCircle, Plus, ShieldCheck, X } from 'lucide-react';
import type {
  ClraLicense,
  DpdpRequestItem,
  SiteConfig,
  StatutoryRegisterItem,
} from '../../data/demoData';

interface ComplianceModuleProps {
  licenses: ClraLicense[];
  registers: StatutoryRegisterItem[];
  dpdpQueue: DpdpRequestItem[];
  sites: SiteConfig[];
  onAddClraLicense: (license: ClraLicense) => void;
  onResolveDpdp: (id: string) => void;
  onVerifyRegister: (id: string) => void;
}

export function ComplianceModule({
  licenses,
  registers,
  dpdpQueue,
  sites,
  onAddClraLicense,
  onResolveDpdp,
  onVerifyRegister,
}: ComplianceModuleProps) {
  const [tab, setTab] = useState<'clra' | 'registers' | 'dpdp'>('clra');
  const [modalOpen, setModalOpen] = useState(false);

  // Add CLRA License form fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [contractId, setContractId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [contractName, setContractName] = useState('');
  const [siteName, setSiteName] = useState(sites[0]?.siteDisplayName ?? '');
  const [stateCode, setStateCode] = useState(sites[0]?.stateCode ?? 'KA');
  const [maxWorkers, setMaxWorkers] = useState('50');
  const [validFrom, setValidFrom] = useState('2026-12-01');
  const [validTo, setValidTo] = useState('2027-11-30');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSaveLicense = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !licenseNumber.trim() ||
      !contractId.trim() ||
      !employeeName.trim() ||
      !contractName.trim() ||
      !siteName.trim() ||
      !stateCode.trim()
    ) {
      setFormError('All CLRA license fields are required.');
      return;
    }

    const maxNum = Number(maxWorkers);
    if (!Number.isFinite(maxNum) || maxNum <= 0) {
      setFormError('Maximum Workers must be greater than 0.');
      return;
    }

    if (!validFrom || !validTo || validTo < validFrom) {
      setFormError('Valid To date must be on or after Valid From date.');
      return;
    }

    onAddClraLicense({
      id: `CLRA-${licenses.length + 1}`,
      licenseNumber: licenseNumber.trim().toUpperCase(),
      contractId: contractId.trim().toUpperCase(),
      employeeName: employeeName.trim(),
      contractName: contractName.trim(),
      siteName: siteName.trim(),
      stateCode: stateCode.trim().toUpperCase(),
      maxWorkers: Math.floor(maxNum),
      validFrom,
      validTo,
    });

    setLicenseNumber('');
    setContractId('');
    setEmployeeName('');
    setContractName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Statutory Registers, CLRA Licenses &amp; DPDP Queue
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Compliance Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Manage CLRA contractor licenses, statutory wage registers, and DPDP privacy requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setModalOpen(true);
          }}
          className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add CLRA License</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#08130d] border border-white/[0.08]">
        <button
          type="button"
          onClick={() => setTab('clra')}
          className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
            tab === 'clra'
              ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
              : 'text-[#8ba898] hover:text-white border border-transparent'
          }`}
        >
          CLRA Licenses ({licenses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('registers')}
          className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
            tab === 'registers'
              ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
              : 'text-[#8ba898] hover:text-white border border-transparent'
          }`}
        >
          Statutory Registers ({registers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('dpdp')}
          className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
            tab === 'dpdp'
              ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
              : 'text-[#8ba898] hover:text-white border border-transparent'
          }`}
        >
          DPDP Queue ({dpdpQueue.filter((d) => d.status === 'Open').length} Open)
        </button>
      </div>

      {tab === 'clra' && (
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
                <th className="py-3 px-5">License &amp; Contract</th>
                <th className="py-3 px-4">Employee &amp; Contract Name</th>
                <th className="py-3 px-4">Site &amp; State</th>
                <th className="py-3 px-4 text-right">Max Workers</th>
                <th className="py-3 px-5 text-right">Validity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {licenses.map((lic) => (
                <tr key={lic.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-5">
                    <div className="font-mono font-medium text-white">{lic.licenseNumber}</div>
                    <div className="font-mono text-[12px] text-[#c4b5fd]">{lic.contractId}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-white">{lic.contractName}</div>
                    <div className="text-[12px] text-[#8ba898]">{lic.employeeName}</div>
                  </td>
                  <td className="py-3 px-4 text-[#cde5d7]">
                    {lic.siteName} ({lic.stateCode})
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-white">
                    {lic.maxWorkers}
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-[12px] tabular-nums text-[#6ee7b7]">
                    {lic.validFrom} &rarr; {lic.validTo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'registers' && (
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] divide-y divide-white/[0.06]">
          {registers.map((reg) => (
            <div
              key={reg.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="text-[14px] font-medium text-white">{reg.registerName}</div>
                <div className="mt-0.5 text-[13px] text-[#8ba898] tabular-nums">
                  {reg.act} &middot; {reg.siteCode} &middot; Updated {reg.lastUpdated}
                </div>
              </div>
              {reg.status === 'Up to Date' ? (
                <span className="text-[13px] font-medium text-[#6ee7b7] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Up to Date</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onVerifyRegister(reg.id)}
                  className="h-8 px-3.5 rounded-lg bg-[#8b5cf6]/28 border border-[#a78bfa]/40 text-[12px] font-medium text-white hover:bg-[#8b5cf6]/40 cursor-pointer"
                >
                  Mark Verified
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'dpdp' && (
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] divide-y divide-white/[0.06]">
          {dpdpQueue.map((item) => (
            <div
              key={item.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="text-[14px] font-medium text-white">
                  {item.requester} <span className="font-mono text-[12px] text-[#6e8c7b]">&middot; {item.id}</span>
                </div>
                <div className="mt-0.5 text-[13px] text-[#8ba898] tabular-nums">
                  {item.requestType} &middot; Submitted {item.submittedDate}
                </div>
              </div>
              {item.status === 'Resolved' ? (
                <span className="text-[13px] font-medium text-[#6ee7b7]">Resolved</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onResolveDpdp(item.id)}
                  className="h-8 px-3.5 rounded-lg bg-[#34d399]/18 border border-[#34d399]/35 text-[12px] font-medium text-[#6ee7b7] hover:bg-[#34d399]/28 cursor-pointer"
                >
                  Resolve Request
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add CLRA License Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-white">Add CLRA License</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveLicense} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    License Number
                  </label>
                  <input
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="KA-CLRA-2026-0915"
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Contract ID
                  </label>
                  <input
                    value={contractId}
                    onChange={(e) => setContractId(e.target.value)}
                    placeholder="CTR-NC-2027"
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Employee Name
                  </label>
                  <input
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="Aarav Kulkarni (Demo)"
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Contract Name
                  </label>
                  <input
                    value={contractName}
                    onChange={(e) => setContractName(e.target.value)}
                    placeholder="Campus Support Contract"
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Site Name
                  </label>
                  <input
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    State Code
                  </label>
                  <input
                    maxLength={3}
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    placeholder="KA"
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono uppercase text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Maximum Workers
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxWorkers}
                    onChange={(e) => setMaxWorkers(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Valid From
                  </label>
                  <input
                    type="date"
                    value={validFrom}
                    onChange={(e) => setValidFrom(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Valid To
                  </label>
                  <input
                    type="date"
                    value={validTo}
                    onChange={(e) => setValidTo(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-white/10 text-[13px] font-medium text-[#9eb9aa] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
