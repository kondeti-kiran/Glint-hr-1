import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { SiteConfig } from '../../data/demoData';

interface ConfigurationModuleProps {
  sites: SiteConfig[];
  onSaveSiteConfig: (site: SiteConfig) => void;
}

export function ConfigurationModule({ sites, onSaveSiteConfig }: ConfigurationModuleProps) {
  const [selectedSiteId, setSelectedSiteId] = useState(sites[0]?.id ?? 'SITE-1');

  const currentSite = sites.find((s) => s.id === selectedSiteId) ?? sites[0];

  const [legalEntityName, setLegalEntityName] = useState(currentSite?.legalEntityName ?? '');
  const [siteCode, setSiteCode] = useState(currentSite?.siteCode ?? '');
  const [siteDisplayName, setSiteDisplayName] = useState(currentSite?.siteDisplayName ?? '');
  const [clientAccountName, setClientAccountName] = useState(
    currentSite?.clientAccountName ?? ''
  );
  const [stateCode, setStateCode] = useState(currentSite?.stateCode ?? 'KA');

  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!currentSite) return;
    setLegalEntityName(currentSite.legalEntityName);
    setSiteCode(currentSite.siteCode);
    setSiteDisplayName(currentSite.siteDisplayName);
    setClientAccountName(currentSite.clientAccountName);
    setStateCode(currentSite.stateCode);
  }, [currentSite]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);

    if (
      !legalEntityName.trim() ||
      !siteCode.trim() ||
      !siteDisplayName.trim() ||
      !clientAccountName.trim()
    ) {
      setError('Legal Entity Name, Site Code, Site Display Name, and Client Account Name are required.');
      return;
    }

    const updated: SiteConfig = {
      id: currentSite?.id ?? `SITE-${sites.length + 1}`,
      legalEntityName: legalEntityName.trim(),
      siteCode: siteCode.trim().toUpperCase(),
      siteDisplayName: siteDisplayName.trim(),
      clientAccountName: clientAccountName.trim(),
      stateCode: stateCode.trim().toUpperCase() || 'KA',
    };

    onSaveSiteConfig(updated);
    setSavedMsg(`Saved site configuration for ${updated.siteCode} (${updated.siteDisplayName}).`);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
          DEMO DATA &middot; Admin &amp; Site Configuration
        </div>
        <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
          Admin Configuration
        </h1>
        <p className="mt-1 text-[14px] text-[#8ba898]">
          Configure legal entity metadata, site codes, display names, and client account mappings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-4 space-y-2">
          <div className="px-2 pb-1 text-[12px] font-semibold tracking-wider text-[#738e80]">
            SITE RECORDS (DEMO)
          </div>
          {sites.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSiteId(s.id);
                setError(null);
                setSavedMsg(null);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer ${
                selectedSiteId === s.id
                  ? 'bg-[#8b5cf6]/25 border-[#a78bfa]/40 text-white'
                  : 'bg-[#040b07]/70 border-white/[0.06] text-[#9db5a7] hover:text-white'
              }`}
            >
              <div className="font-mono text-[12.5px] font-medium text-[#c4b5fd]">
                {s.siteCode}
              </div>
              <div className="text-[13px] font-medium text-white truncate">
                {s.siteDisplayName}
              </div>
              <div className="text-[12px] text-[#8ba898] truncate">{s.clientAccountName}</div>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-2 rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-6 space-y-4"
        >
          <h2 className="font-display text-[17px] font-semibold text-white">
            Site Configuration
          </h2>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {savedMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 py-2.5 text-[13px] text-[#d1fae5]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6ee7b7]" aria-hidden="true" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
              Legal Entity Name
            </label>
            <input
              value={legalEntityName}
              onChange={(e) => setLegalEntityName(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3.5 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Site Code
              </label>
              <input
                value={siteCode}
                onChange={(e) => setSiteCode(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3.5 text-[13.5px] font-mono uppercase text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Site Display Name
              </label>
              <input
                value={siteDisplayName}
                onChange={(e) => setSiteDisplayName(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3.5 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Client Account Name
              </label>
              <input
                value={clientAccountName}
                onChange={(e) => setClientAccountName(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3.5 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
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
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3.5 text-[13.5px] font-mono uppercase text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
            >
              Save Site Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
