"use client";
import type { StatevectorEntry } from "@/types/quantum";

interface StatevectorTableProps {
  entries: StatevectorEntry[];
}

function formatComplex(real: number, imag: number): string {
  const r = Math.abs(real) < 1e-4 ? 0 : real;
  const i = Math.abs(imag) < 1e-4 ? 0 : imag;
  if (r === 0 && i === 0) return "0";
  if (i === 0) return r.toFixed(3);
  if (r === 0) return `${i.toFixed(3)}i`;
  const sign = i >= 0 ? "+" : "−";
  return `${r.toFixed(3)} ${sign} ${Math.abs(i).toFixed(3)}i`;
}

export default function StatevectorTable({ entries }: StatevectorTableProps) {
  return (
    <div className="flex flex-col gap-6 w-full glass p-8 shadow-2xl">
      <div className="flex flex-col gap-1">
        <h3 className="text-xl font-bold text-foreground flex items-center gap-3">
          <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-teal-400 rounded-full" />
          Statevector Amplitudes &amp; Phase
        </h3>
        <p className="text-muted text-sm font-medium">
          Exact complex amplitudes computed before measurement collapse.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono border-collapse">
          <thead>
            <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted text-left">
              <th className="py-2 pr-4">State</th>
              <th className="py-2 pr-4">Amplitude (a + bi)</th>
              <th className="py-2 pr-4">Probability</th>
              <th className="py-2">Phase</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const phaseDeg = (entry.phase * 180) / Math.PI;
              const isNonZero = entry.probability > 1e-6;
              return (
                <tr
                  key={entry.state}
                  className={`border-b border-border/40 ${
                    isNonZero ? "text-foreground" : "text-muted/50"
                  }`}
                >
                  <td className="py-2.5 pr-4 font-bold">|{entry.state}⟩</td>
                  <td className="py-2.5 pr-4">
                    {formatComplex(entry.real, entry.imag)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 rounded-full bg-foreground/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-teal-400 rounded-full"
                          style={{
                            width: `${Math.min(100, entry.probability * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs w-14">
                        {(entry.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 text-xs">
                    {isNonZero
                      ? `${phaseDeg.toFixed(0)}° (${entry.phase.toFixed(2)} rad)`
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
