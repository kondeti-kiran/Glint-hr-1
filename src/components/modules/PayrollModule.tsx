import { useMemo, useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import type { DemoWorker, PayrollPeriod } from '../../data/demoData';

interface PayrollModuleProps {
  workers: DemoWorker[];
  periods: PayrollPeriod[];
  onRunPayroll: (periodId: string) => void;
}

export function PayrollModule({ workers, periods, onRunPayroll }: PayrollModuleProps) {
  const [selectedPeriodId, setSelectedPeriodId] = useState(periods[0]?.id ?? '2026-12');
  const [justProcessed, setJustProcessed] = useState(false);

  const selectedPeriod = periods.find((p) => p.id === selectedPeriodId) ?? periods[0];

  const calculations = useMemo(() => {
    return workers.map((w) => {
      const factor = w.status === 'Exit Initiated' ? 0.85 : 1;
      const basic = Math.round(w.monthlyGross * 0.5 * factor);
      const hra = Math.round(w.monthlyGross * 0.3 * factor);
      const allowances = Math.round(w.monthlyGross * 0.2 * factor);
      const gross = basic + hra + allowances;
      const pf = Math.min(1800, Math.round(basic * 0.12));
      const esic = gross <= 55000 ? Math.round(gross * 0.0075) : 0;
      const tds = gross > 60000 ? Math.round((gross - 50000) * 0.1) : 0;
      const deductions = pf + esic + tds;
      const net = gross - deductions;
      return {
        worker: w,
        basic,
        hra,
        allowances,
        gross,
        deductions,
        net,
      };
    });
  }, [workers]);

  const totals = useMemo(() => {
    return calculations.reduce(
      (acc, row) => ({
        gross: acc.gross + row.gross,
        deductions: acc.deductions + row.deductions,
        net: acc.net + row.net,
      }),
      { gross: 0, deductions: 0, net: 0 }
    );
  }, [calculations]);

  const handleRun = () => {
    if (!selectedPeriod) return;
    onRunPayroll(selectedPeriod.id);
    setJustProcessed(true);
    setTimeout(() => setJustProcessed(false), 2400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Payroll Engine &amp; Salary Calculations
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Payroll Engine
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Review sample payroll cycles, statutory deductions, and worker salary calculations.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            aria-label="Select payroll period"
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="h-9 rounded-xl bg-[#08130d] border border-white/[0.12] px-3 text-[13px] text-white focus:outline-none focus:border-[#a78bfa]/70"
          >
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRun}
            className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {selectedPeriod?.status === 'Draft' ? 'Calculate Payroll' : 'Recalculate'}
            </span>
          </button>
        </div>
      </div>

      {justProcessed && (
        <div className="flex items-center gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-4 py-3 text-[13px] text-[#d1fae5]">
          <CheckCircle2 className="w-4 h-4 text-[#6ee7b7] shrink-0" aria-hidden="true" />
          <span>
            Payroll cycle {selectedPeriod?.id} calculated for {workers.length} demo workers.
          </span>
        </div>
      )}

      {/* Payroll Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Processing Status</div>
          <div className="mt-2 font-display text-[22px] font-semibold text-[#c4b5fd]">
            {selectedPeriod?.status}
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898] font-mono tabular-nums">
            Cutoff {selectedPeriod?.cutoffDate}
          </div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Total Gross (Demo)</div>
          <div className="mt-2 font-display text-[24px] font-semibold font-mono tabular-nums text-white">
            &#8377;{totals.gross.toLocaleString()}
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898] tabular-nums">
            {workers.length} eligible workers
          </div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Total Deductions</div>
          <div className="mt-2 font-display text-[24px] font-semibold font-mono tabular-nums text-amber-300">
            &#8377;{totals.deductions.toLocaleString()}
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898]">PF, ESIC &amp; TDS</div>
        </div>

        <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-5">
          <div className="text-[13px] text-[#8ba898]">Net Payable</div>
          <div className="mt-2 font-display text-[24px] font-semibold font-mono tabular-nums text-[#6ee7b7]">
            &#8377;{totals.net.toLocaleString()}
          </div>
          <div className="mt-1 text-[12px] text-[#8ba898]">Bank transfer ready</div>
        </div>
      </div>

      {/* Employee Salary Calculations */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
              <th className="py-3 px-5">Worker</th>
              <th className="py-3 px-4 text-right">Basic</th>
              <th className="py-3 px-4 text-right">HRA &amp; Allow.</th>
              <th className="py-3 px-4 text-right">Gross</th>
              <th className="py-3 px-4 text-right">Deductions</th>
              <th className="py-3 px-5 text-right">Net Payable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {calculations.map((row) => (
              <tr key={row.worker.id} className="hover:bg-white/[0.02]">
                <td className="py-3 px-5">
                  <div className="font-medium text-white">{row.worker.name}</div>
                  <div className="font-mono text-[12px] text-[#6e8c7b]">
                    {row.worker.id} &middot; {row.worker.siteCode}
                  </div>
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#cde5d7]">
                  &#8377;{row.basic.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#8ba898]">
                  &#8377;{(row.hra + row.allowances).toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-white">
                  &#8377;{row.gross.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-300">
                  -&#8377;{row.deductions.toLocaleString()}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-[#6ee7b7]">
                  &#8377;{row.net.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
