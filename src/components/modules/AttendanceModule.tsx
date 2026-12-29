import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, MapPin, Upload, X } from 'lucide-react';
import type {
  AttendanceRecord,
  DemoWorker,
  LeaveRequest,
  SiteConfig,
} from '../../data/demoData';

interface AttendanceModuleProps {
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  workers: DemoWorker[];
  sites: SiteConfig[];
  onMarkAllPresent: (date: string, siteCode: string, shift: string) => void;
  onBulkCsvImport: (
    rows: { workerId: string; status: AttendanceRecord['status']; checkIn: string; checkOut: string }[],
    date: string
  ) => void;
  onOverridePunch: (
    workerId: string,
    projectSiteCode: string,
    action: NonNullable<AttendanceRecord['lastPunchAction']>,
    date: string
  ) => void;
  onCorrectAttendance: (
    recordId: string,
    checkIn: string,
    checkOut: string,
    note: string
  ) => void;
  onLeaveDecision: (leaveId: string, status: 'Approved' | 'Declined') => void;
  onRequestLeave: () => void;
}

export function AttendanceModule({
  attendance,
  leaveRequests,
  workers,
  sites,
  onMarkAllPresent,
  onBulkCsvImport,
  onOverridePunch,
  onCorrectAttendance,
  onLeaveDecision,
  onRequestLeave,
}: AttendanceModuleProps) {
  const [musterDate, setMusterDate] = useState('2026-12-15');
  const [siteScope, setSiteScope] = useState<string>('All');
  const [shiftScope, setShiftScope] = useState<string>('All');
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Geofence Override Controls
  const [overrideWorkerId, setOverrideWorkerId] = useState(workers[0]?.id ?? '');
  const [overrideSiteCode, setOverrideSiteCode] = useState(sites[0]?.siteCode ?? '');
  const [punchAction, setPunchAction] =
    useState<NonNullable<AttendanceRecord['lastPunchAction']>>('Check In');

  // Attendance Correction Modal
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('09:00');
  const [editCheckOut, setEditCheckOut] = useState('18:00');
  const [editNote, setEditNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredRecords = useMemo(() => {
    return attendance.filter((rec) => {
      const matchDate = rec.date === musterDate;
      const matchSite = siteScope === 'All' || rec.siteCode === siteScope;
      const matchShift = shiftScope === 'All' || rec.shift === shiftScope;
      return matchDate && matchSite && matchShift;
    });
  }, [attendance, musterDate, siteScope, shiftScope]);

  const handleBulkCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBanner(null);

    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2 || !lines[0].toLowerCase().includes('workerid')) {
        setBanner({
          type: 'err',
          text: 'CSV must include header row: workerId,status,checkIn,checkOut',
        });
        return;
      }

      const parsed: {
        workerId: string;
        status: AttendanceRecord['status'];
        checkIn: string;
        checkOut: string;
      }[] = [];

      for (let i = 1; i < lines.length; i++) {
        const [wId, st, cin, cout] = lines[i].split(',').map((s) => s.trim());
        if (!wId) continue;
        const validStatus: AttendanceRecord['status'] =
          st === 'Absent' || st === 'Half Day' || st === 'On Leave' ? st : 'Present';
        parsed.push({
          workerId: wId,
          status: validStatus,
          checkIn: cin || '09:00',
          checkOut: cout || '18:00',
        });
      }

      if (parsed.length === 0) {
        setBanner({ type: 'err', text: 'No valid rows found in CSV file.' });
        return;
      }

      onBulkCsvImport(parsed, musterDate);
      setBanner({
        type: 'ok',
        text: `Imported ${parsed.length} attendance rows for ${musterDate}.`,
      });
    } catch {
      setBanner({ type: 'err', text: 'Failed to parse uploaded CSV file.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleCorrectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    if (!editCheckIn || !editCheckOut || editNote.trim().length < 5) {
      setBanner({
        type: 'err',
        text: 'Check-in, check-out, and a correction reason (5+ chars) are required.',
      });
      return;
    }
    onCorrectAttendance(editingRecord.id, editCheckIn, editCheckOut, editNote.trim());
    setBanner({
      type: 'ok',
      text: `Attendance corrected for ${editingRecord.workerName} (${editCheckIn} – ${editCheckOut}).`,
    });
    setEditingRecord(null);
    setEditNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Muster Roll, Bulk CSV &amp; Geofence Override
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Attendance &amp; Leave
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Manage daily site muster, geofence punch overrides, time corrections, and leave approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestLeave}
          className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Request Leave
        </button>
      </div>

      {banner && (
        <div
          role={banner.type === 'err' ? 'alert' : 'status'}
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-[13px] ${
            banner.type === 'err'
              ? 'border-red-400/25 bg-red-500/10 text-red-200'
              : 'border-[#34d399]/30 bg-[#34d399]/10 text-[#d1fae5]'
          }`}
        >
          {banner.type === 'err' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6ee7b7]" aria-hidden="true" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Muster Filters & Bulk Actions */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">
              Muster Date
            </label>
            <input
              type="date"
              value={musterDate}
              onChange={(e) => setMusterDate(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">
              Site Scope
            </label>
            <select
              value={siteScope}
              onChange={(e) => setSiteScope(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
            >
              <option value="All">All Sites</option>
              {sites.map((s) => (
                <option key={s.id} value={s.siteCode}>
                  {s.siteCode} &middot; {s.siteDisplayName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">
              Shift
            </label>
            <select
              value={shiftScope}
              onChange={(e) => setShiftScope(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
            >
              <option value="All">All Shifts</option>
              <option value="Morning (06:00-14:00)">Morning (06:00-14:00)</option>
              <option value="General (09:00-18:00)">General (09:00-18:00)</option>
              <option value="Night (22:00-06:00)">Night (22:00-06:00)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              onMarkAllPresent(musterDate, siteScope, shiftScope);
              setBanner({
                type: 'ok',
                text: `Marked matching muster rows Present for ${musterDate}.`,
              });
            }}
            className="h-9 px-4 rounded-xl bg-[#34d399]/18 border border-[#34d399]/35 text-[13px] font-medium text-[#6ee7b7] hover:bg-[#34d399]/28 cursor-pointer"
          >
            Mark All Present
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleBulkCsvFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-xl bg-[#040b07] border border-white/15 text-[13px] font-medium text-white hover:bg-white/[0.05] inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#c4b5fd]" aria-hidden="true" />
            <span>Bulk CSV Upload</span>
          </button>
        </div>
      </div>

      {/* Geofence Override Bar */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#c4b5fd]" aria-hidden="true" />
          <h2 className="font-display text-[15px] font-semibold text-white">Geofence Override</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">Worker</label>
            <select
              value={overrideWorkerId}
              onChange={(e) => setOverrideWorkerId(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
            >
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">
              Project Location
            </label>
            <select
              value={overrideSiteCode}
              onChange={(e) => setOverrideSiteCode(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.siteCode}>
                  {s.siteCode} &middot; {s.clientAccountName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#b9d2c4] mb-1">
              Punch Action
            </label>
            <select
              value={punchAction}
              onChange={(e) =>
                setPunchAction(e.target.value as NonNullable<AttendanceRecord['lastPunchAction']>)
              }
              className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
            >
              <option value="Check In">Check In</option>
              <option value="Check Out">Check Out</option>
              <option value="Break Start">Break Start</option>
              <option value="Break End">Break End</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              onOverridePunch(overrideWorkerId, overrideSiteCode, punchAction, musterDate);
              setBanner({
                type: 'ok',
                text: `Geofence override punch (${punchAction}) recorded at ${overrideSiteCode}.`,
              });
            }}
            className="h-10 px-4 rounded-xl bg-[#8b5cf6]/30 border border-[#a78bfa]/45 text-[13px] font-semibold text-white hover:bg-[#8b5cf6]/45 cursor-pointer"
          >
            Override Punch
          </button>
        </div>
      </div>

      {/* Attendance Muster Table */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
              <th className="py-3 px-5">Worker</th>
              <th className="py-3 px-4">Site &amp; Shift</th>
              <th className="py-3 px-4">Check In / Out</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-5 text-right">Correction</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-5 text-center text-[#8ba898]">
                  No attendance records for {musterDate} under the active filters. Click Mark All Present or Bulk CSV Upload to populate.
                </td>
              </tr>
            ) : (
              filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-5">
                    <div className="font-medium text-white">{rec.workerName}</div>
                    <div className="font-mono text-[12px] text-[#6e8c7b]">
                      {rec.workerId}
                      {rec.geofenceOverride ? ' · Geofence Override' : ''}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#8ba898]">
                    {rec.siteCode} &middot; {rec.shift}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#cde5d7]">
                    {rec.checkIn} &rarr; {rec.checkOut}
                  </td>
                  <td className="py-3 px-4 font-medium">
                    <span
                      className={
                        rec.status === 'Present'
                          ? 'text-[#6ee7b7]'
                          : rec.status === 'Absent'
                            ? 'text-red-300'
                            : 'text-amber-300'
                      }
                    >
                      {rec.status}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRecord(rec);
                        setEditCheckIn(rec.checkIn === '--:--' ? '09:00' : rec.checkIn);
                        setEditCheckOut(rec.checkOut === '--:--' ? '18:00' : rec.checkOut);
                        setEditNote(rec.correctionNote ?? '');
                      }}
                      className="text-[12.5px] font-medium text-[#c4b5fd] hover:text-white cursor-pointer"
                    >
                      Correct Time
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Leave Requests */}
      <section className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] divide-y divide-white/[0.06]">
        <div className="px-6 py-4">
          <h2 className="font-display text-[15px] font-semibold text-white">Leave Records</h2>
        </div>
        {leaveRequests.map((req) => (
          <div
            key={req.id}
            className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="text-[14px] font-medium text-white">
                {req.employee} <span className="text-[#6e8c7b] font-normal">&middot; {req.id}</span>
              </div>
              <div className="mt-0.5 text-[13px] text-[#8ba898] tabular-nums">
                {req.siteCode} &middot; {req.type} &middot; {req.dates} &middot; {req.days}{' '}
                {req.days === 1 ? 'day' : 'days'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {req.status === 'Pending' ? (
                <>
                  <button
                    type="button"
                    onClick={() => onLeaveDecision(req.id, 'Declined')}
                    className="h-8 px-3 rounded-lg border border-white/10 text-[12px] font-medium text-[#9eb9aa] hover:text-white cursor-pointer"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => onLeaveDecision(req.id, 'Approved')}
                    className="h-8 px-3 rounded-lg bg-[#34d399]/15 border border-[#34d399]/35 text-[12px] font-medium text-[#6ee7b7] hover:bg-[#34d399]/25 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                </>
              ) : (
                <span
                  className={`text-[13px] font-medium ${
                    req.status === 'Approved' ? 'text-[#6ee7b7]' : 'text-red-300'
                  }`}
                >
                  {req.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Attendance Correction Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-white">
                Correct Attendance &middot; {editingRecord.workerName}
              </h2>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCorrectionSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Check-In Time
                  </label>
                  <input
                    type="time"
                    value={editCheckIn}
                    onChange={(e) => setEditCheckIn(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                    Check-Out Time
                  </label>
                  <input
                    type="time"
                    value={editCheckOut}
                    onChange={(e) => setEditCheckOut(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] font-mono text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Correction Reason
                </label>
                <input
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="e.g. Missed biometric punch at gate B"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="h-9 px-4 rounded-xl border border-white/10 text-[13px] text-[#9eb9aa] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mint-glow-btn h-9 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
                >
                  Save Correction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
