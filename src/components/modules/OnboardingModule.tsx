import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Send } from 'lucide-react';
import type {
  DemoWorker,
  OnboardingCandidate,
  SiteConfig,
  WorkerCategory,
} from '../../data/demoData';

interface OnboardingModuleProps {
  candidates: OnboardingCandidate[];
  workers: DemoWorker[];
  sites: SiteConfig[];
  onRegisterCandidate: (candidate: OnboardingCandidate) => void;
  onVerifyOtp: (candidateId: string) => void;
  onSendInvite: (invite: {
    name: string;
    mobile: string;
    email: string;
    category: WorkerCategory;
    siteCode: string;
    channel: 'Email' | 'WhatsApp';
  }) => void;
}

export function OnboardingModule({
  candidates,
  workers,
  sites,
  onRegisterCandidate,
  onVerifyOtp,
  onSendInvite,
}: OnboardingModuleProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'invite'>('register');

  // Candidate Registration State
  const [language, setLanguage] = useState<OnboardingCandidate['language']>('English');
  const [track, setTrack] = useState<OnboardingCandidate['track']>('Client Site');
  const [siteCode, setSiteCode] = useState(sites[0]?.siteCode ?? 'BLR-NORTH-01');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState('2027-01-05');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // OTP Verification State
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    candidates.find((c) => !c.kycVerified)?.id ?? candidates[0]?.id ?? ''
  );
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState<string | null>(null);

  // Invite Workers Form State
  const [inviteName, setInviteName] = useState('');
  const [inviteMobile, setInviteMobile] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCategory, setInviteCategory] = useState<WorkerCategory>('Technical Support');
  const [inviteSiteCode, setInviteSiteCode] = useState(sites[0]?.siteCode ?? 'BLR-NORTH-01');
  const [inviteChannel, setInviteChannel] = useState<'Email' | 'WhatsApp'>('WhatsApp');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  const isDuplicateActiveMobile = (mob: string): boolean => {
    const normalized = mob.replace(/\D/g, '');
    const inWorkers = workers.some((w) => w.mobile.replace(/\D/g, '') === normalized);
    const inCandidates = candidates.some((c) => c.mobile.replace(/\D/g, '') === normalized);
    return inWorkers || inCandidates;
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    const digits = mobile.replace(/\D/g, '');
    if (!name.trim()) {
      setRegError('Candidate name is required.');
      return;
    }
    if (digits.length !== 10) {
      setRegError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (isDuplicateActiveMobile(digits)) {
      setRegError(
        `Mobile number ${digits} is already active in Workers or Onboarding. Duplicate active mobile numbers are blocked.`
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setRegError('Enter a valid email address.');
      return;
    }
    if (!startDate) {
      setRegError('Select an expected start date.');
      return;
    }

    const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    const newCandidate: OnboardingCandidate = {
      id: `CND-${201 + candidates.length}`,
      name: `${name.trim()} (Demo)`,
      mobile: digits,
      email: email.trim(),
      language,
      track,
      siteCode: track === 'Internal Employee' ? 'DEL-HQ-03' : siteCode,
      category: track === 'Internal Employee' ? 'Corporate Staff' : 'Facility Ops',
      expectedStartDate: startDate,
      otpCode: generatedOtp,
      kycVerified: false,
      status: 'OTP Pending',
    };

    onRegisterCandidate(newCandidate);
    setSelectedCandidateId(newCandidate.id);
    setName('');
    setMobile('');
    setEmail('');
    setRegSuccess(
      `Candidate ${newCandidate.name} registered. Sandbox 6-digit OTP: ${generatedOtp}`
    );
  };

  const handleVerifyOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpSuccess(null);

    const candidate = candidates.find((c) => c.id === selectedCandidateId);
    if (!candidate) {
      setOtpError('Select a candidate to verify.');
      return;
    }
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setOtpError('OTP must be a 6-digit numeric code.');
      return;
    }
    if (otpInput.trim() !== candidate.otpCode) {
      setOtpError(`Incorrect OTP. (Demo sandbox OTP for ${candidate.name}: ${candidate.otpCode})`);
      return;
    }

    onVerifyOtp(candidate.id);
    setOtpInput('');
    setOtpSuccess(`KYC & 6-digit OTP verified for ${candidate.name}.`);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    setInviteSuccess(null);

    const digits = inviteMobile.replace(/\D/g, '');
    if (!inviteName.trim()) {
      setInviteError('Worker name is required.');
      return;
    }
    if (digits.length !== 10) {
      setInviteError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (isDuplicateActiveMobile(digits)) {
      setInviteError(
        `Mobile number ${digits} is already active. Duplicate active mobile numbers are not permitted.`
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail.trim())) {
      setInviteError('Enter a valid email address.');
      return;
    }

    onSendInvite({
      name: inviteName.trim(),
      mobile: digits,
      email: inviteEmail.trim(),
      category: inviteCategory,
      siteCode: inviteSiteCode,
      channel: inviteChannel,
    });

    setInviteSuccess(
      `Invitation queued via ${inviteChannel} for ${inviteName.trim()} (${inviteCategory} · ${inviteSiteCode}).`
    );
    setInviteName('');
    setInviteMobile('');
    setInviteEmail('');
  };

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Candidate Registration, OTP &amp; Invites
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Onboarding &amp; KYC Verification
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Register candidates, verify 6-digit OTP codes, and invite workers with duplicate mobile protection.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#08130d] border border-white/[0.08] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
              activeTab === 'register'
                ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
                : 'text-[#8ba898] hover:text-white border border-transparent'
            }`}
          >
            Candidate Registration &amp; OTP
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invite')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
              activeTab === 'invite'
                ? 'bg-[#8b5cf6]/28 text-white border border-[#a78bfa]/40'
                : 'text-[#8ba898] hover:text-white border border-transparent'
            }`}
          >
            Invite Workers
          </button>
        </div>
      </div>

      {activeTab === 'register' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Candidate Registration Form */}
          <form
            onSubmit={handleRegisterSubmit}
            noValidate
            className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-6 space-y-4"
          >
            <h2 className="font-display text-[16px] font-semibold text-white">
              Candidate Registration
            </h2>

            {regError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{regError}</span>
              </div>
            )}
            {regSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 py-2.5 text-[13px] text-[#d1fae5]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6ee7b7]" aria-hidden="true" />
                <span>{regSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as OnboardingCandidate['language'])}
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Marathi">Marathi</option>
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Employment Track
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value as OnboardingCandidate['track'])}
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
                >
                  <option value="Client Site">Client Site</option>
                  <option value="Internal Employee">Internal Employee</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Reporting Site / Client
              </label>
              <select
                value={siteCode}
                onChange={(e) => setSiteCode(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.siteCode}>
                    {s.siteCode} &middot; {s.siteDisplayName} ({s.clientAccountName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Candidate Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Rao"
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Mobile Number (10 digits)
                </label>
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876509999"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@demo.glinthr.test"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Expected Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>

            <button
              type="submit"
              className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
            >
              Register Candidate
            </button>
          </form>

          {/* 6-Digit OTP Verification */}
          <form
            onSubmit={handleVerifyOtpSubmit}
            noValidate
            className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#c4b5fd]" aria-hidden="true" />
              <h2 className="font-display text-[16px] font-semibold text-white">
                Six-Digit OTP KYC Verification
              </h2>
            </div>

            {otpError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{otpError}</span>
              </div>
            )}
            {otpSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 py-2.5 text-[13px] text-[#d1fae5]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6ee7b7]" aria-hidden="true" />
                <span>{otpSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Select Candidate
              </label>
              <select
                value={selectedCandidateId}
                onChange={(e) => setSelectedCandidateId(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              >
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} &middot; {c.mobile} ({c.status})
                  </option>
                ))}
              </select>
            </div>

            {selectedCandidate && (
              <div className="rounded-xl bg-[#040b07] border border-white/[0.08] px-4 py-3 text-[12.5px] text-[#8ba898] space-y-1">
                <div>
                  Track: <span className="text-white">{selectedCandidate.track}</span> &middot; Site:{' '}
                  <span className="text-white">{selectedCandidate.siteCode}</span>
                </div>
                <div className="font-mono tabular-nums">
                  Sandbox Demo OTP: <span className="text-[#6ee7b7]">{selectedCandidate.otpCode}</span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Enter 6-digit OTP
              </label>
              <input
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="6-digit OTP"
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[14px] font-mono tracking-widest text-white placeholder:text-[#557062] focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-full bg-[#8b5cf6]/30 border border-[#a78bfa]/45 text-[13px] font-semibold text-white hover:bg-[#8b5cf6]/40 cursor-pointer"
            >
              Verify OTP &amp; Complete KYC
            </button>
          </form>
        </div>
      ) : (
        /* Invite Workers Form */
        <form
          onSubmit={handleInviteSubmit}
          noValidate
          className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-6 max-w-2xl space-y-4"
        >
          <h2 className="font-display text-[16px] font-semibold text-white">Invite Workers</h2>

          {inviteError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{inviteError}</span>
            </div>
          )}
          {inviteSuccess && (
            <div className="flex items-start gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 py-2.5 text-[13px] text-[#d1fae5]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6ee7b7]" aria-hidden="true" />
              <span>{inviteSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Worker Name
              </label>
              <input
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Siddharth Rao"
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Employee Category
              </label>
              <select
                value={inviteCategory}
                onChange={(e) => setInviteCategory(e.target.value as WorkerCategory)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              >
                <option value="Facility Ops">Facility Ops</option>
                <option value="Technical Support">Technical Support</option>
                <option value="Security">Security</option>
                <option value="Corporate Staff">Corporate Staff</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Target Site &amp; Client Contract
              </label>
              <select
                value={inviteSiteCode}
                onChange={(e) => setInviteSiteCode(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.siteCode}>
                    {s.siteCode} &middot; {s.clientAccountName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Invitation Delivery Channel
              </label>
              <select
                value={inviteChannel}
                onChange={(e) => setInviteChannel(e.target.value as 'Email' | 'WhatsApp')}
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Mobile Number (10 digits)
              </label>
              <input
                value={inviteMobile}
                onChange={(e) => setInviteMobile(e.target.value)}
                placeholder="9876508888"
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="worker@demo.glinthr.test"
                className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none focus:border-[#a78bfa]/70"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Send {inviteChannel} Invite</span>
          </button>
        </form>
      )}

      {/* Candidate Pipeline Table */}
      <section className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
        <div className="px-6 py-4 border-b border-white/[0.08]">
          <h2 className="font-display text-[15px] font-semibold text-white">
            Onboarding Queue (Demo)
          </h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
              <th className="py-3 px-5">Candidate</th>
              <th className="py-3 px-4">Track &amp; Site</th>
              <th className="py-3 px-4">Mobile / Language</th>
              <th className="py-3 px-4">Start Date</th>
              <th className="py-3 px-5 text-right">KYC / Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {candidates.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.02]">
                <td className="py-3 px-5">
                  <div className="font-medium text-white">{c.name}</div>
                  <div className="text-[12px] text-[#6e8c7b]">{c.email}</div>
                </td>
                <td className="py-3 px-4 text-[#cde5d7]">
                  {c.track} &middot; {c.siteCode}
                </td>
                <td className="py-3 px-4 font-mono text-[12.5px] text-[#8ba898] tabular-nums">
                  {c.mobile} &middot; {c.language}
                </td>
                <td className="py-3 px-4 font-mono text-[12.5px] text-[#8ba898] tabular-nums">
                  {c.expectedStartDate}
                </td>
                <td className="py-3 px-5 text-right font-medium">
                  <span className={c.kycVerified ? 'text-[#6ee7b7]' : 'text-amber-300'}>
                    {c.status}
                    {c.inviteChannel ? ` (${c.inviteChannel})` : ''}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
