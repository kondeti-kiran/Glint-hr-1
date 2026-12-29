import { useMemo, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import type { DemoWorker, PayrollPeriod } from '../../data/demoData';

interface PayslipsModuleProps {
  workers: DemoWorker[];
  periods: PayrollPeriod[];
}

export function PayslipsModule({ workers, periods }: PayslipsModuleProps) {
  const [wagePeriod, setWagePeriod] = useState(periods[1]?.id ?? periods[0]?.id ?? '2026-11');
  const [selectedWorkerId, setSelectedWorkerId] = useState(workers[0]?.id ?? '');

  const slips = useMemo(() => {
    return workers.map((w) => {
      const basic = Math.round(w.monthlyGross * 0.5);
      const hra = Math.round(w.monthlyGross * 0.3);
      const special = w.monthlyGross - basic - hra;
      const pf = Math.min(1800, Math.round(basic * 0.12));
      const tax = w.monthlyGross > 60000 ? Math.round((w.monthlyGross - 50000) * 0.1) : 0;
      const net = w.monthlyGross - pf - tax;
      return {
        worker: w,
        period: wagePeriod,
        basic,
        hra,
        special,
        pf,
        tax,
        gross: w.monthlyGross,
        net,
      };
    });
  }, [workers, wagePeriod]);

  const activeSlip = slips.find((s) => s.worker.id === selectedWorkerId) ?? slips[0];

  const handleExportCsv = () => {
    const header = 'Period,Worker ID,Name,Site,Basic,HRA,Special Allowance,PF,TDS,Net Pay\n';
    const rows = slips
      .map(
        (s) =>
          `${s.period},${s.worker.id},"${s.worker.name}",${s.worker.siteCode},${s.basic},${s.hra},${s.special},${s.pf},${s.tax},${s.net}`
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `glinthr-payslips-${wagePeriod}.csv`;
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
            DEMO DATA &middot; Payslip Console
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Payslips Console
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Inspect itemized demo employee payslips by wage period or export Payslip CSV.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            aria-label="Wage period"
            value={wagePeriod}
            onChange={(e) => setWagePeriod(e.target.value)}
            className="h-9 rounded-xl bg-[#08130d] border border-white/[0.12] px-3 text-[13px] text-white"
          >
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Payslip CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sample Payslip Records */}
        <div className="lg:col-span-2 rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
                <th className="py-3 px-5">Worker</th>
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4 text-right">Gross</th>
                <th className="py-3 px-4 text-right">Deductions</th>
                <th className="py-3 px-5 text-right">Net Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {slips.map((s) => (
                <tr
                  key={s.worker.id}
                  onClick={() => setSelectedWorkerId(s.worker.id)}
                  className={`cursor-pointer transition-colors ${
                    activeSlip?.worker.id === s.worker.id
                      ? 'bg-[#8b5cf6]/14'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <td className="py-3 px-5">
                    <div className="font-medium text-white">{s.worker.name}</div>
                    <div className="font-mono text-[12px] text-[#6e8c7b]">
                      {s.worker.id} &middot; {s.worker.siteCode}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#8ba898] tabular-nums">{s.period}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#cde5d7]">
                    &#8377;{s.gross.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-300">
                    -&#8377;{(s.pf + s.tax).toLocaleString()}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-[#6ee7b7]">
                    &#8377;{s.net.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Employee Payslip Details */}
        {activeSlip && (
          <section className="rounded-2xl bg-[#08130d]/90 border border-white/[0.1] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#c4b5fd]" aria-hidden="true" />
              <h2 className="font-display text-[16px] font-semibold text-white">
                Payslip Details ({activeSlip.period})
              </h2>
            </div>

            <div>
              <div className="text-[14px] font-medium text-white">{activeSlip.worker.name}</div>
              <div className="text-[12.5px] text-[#8ba898]">
                {activeSlip.worker.role} &middot; {activeSlip.worker.clientContract}
              </div>
            </div>

            <div className="rounded-xl bg-[#040b07] border border-white/[0.08] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#8ba898]">Basic Pay</span>
                <span className="font-mono tabular-nums text-white">
                  &#8377;{activeSlip.basic.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8ba898]">HRA</span>
                <span className="font-mono tabular-nums text-white">
                  &#8377;{activeSlip.hra.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8ba898]">Special Allowance</span>
                <span className="font-mono tabular-nums text-white">
                  &#8377;{activeSlip.special.toLocaleString()}
                </span>
              </div>
              <div className="border-t border-white/[0.06] pt-2 flex justify-between">
                <span className="text-[#8ba898]">Provident Fund (PF)</span>
                <span className="font-mono tabular-nums text-amber-300">
                  -&#8377;{activeSlip.pf.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8ba898]">TDS</span>
                <span className="font-mono tabular-nums text-amber-300">
                  -&#8377;{activeSlip.tax.toLocaleString()}
                </span>
              </div>
              <div className="border-t border-white/[0.08] pt-2 flex justify-between font-semibold">
                <span className="text-white">Net Disbursed</span>
                <span className="font-mono tabular-nums text-[#6ee7b7]">
                  &#8377;{activeSlip.net.toLocaleString()}
                </span>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
