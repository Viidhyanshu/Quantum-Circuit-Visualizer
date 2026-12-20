"use client";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";

interface ResultChartProps {
  data: Record<string, number>;
  numQubits?: number;
}

export default function ResultChart({ data, numQubits }: ResultChartProps) {
  const inferredQubits =
    numQubits ?? Math.max(...Object.keys(data).map((k) => k.length), 1);

  const normalizedEntries: [string, number][] = [];
  if (inferredQubits <= 4) {
    const totalStates = 1 << inferredQubits;
    for (let i = 0; i < totalStates; i++) {
      const state = i.toString(2).padStart(inferredQubits, "0");
      normalizedEntries.push([state, data[state] ?? 0]);
    }
  } else {
    Object.keys(data)
      .sort()
      .forEach((state) => {
        normalizedEntries.push([state, data[state]]);
      });
  }

  const values = normalizedEntries.map(([, count]) => count);
  const total = Math.max(
    values.reduce((a, b) => a + b, 0),
    1
  );
  const maxValue = Math.max(...values, 1);

  return (
    <div className="flex flex-col gap-8 w-full glass p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 text-foreground">
        <BarChart3 size={120} />
      </div>

      <div className="relative z-10 flex flex-col gap-2">
        <h3 className="text-xl font-bold text-foreground flex items-center gap-3">
          <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-teal-400 rounded-full" />
          Quantum Measurement Result
        </h3>
        <p className="text-muted text-sm font-medium">
          Basis state probabilities after {total} shots (sorted lexicographically).
        </p>
      </div>

      <div className="relative z-10 flex items-end justify-around h-72 gap-3 pt-10 pb-4 overflow-x-auto">
        {normalizedEntries.map(([state, count]) => {
          const probability = count / total;
          const height = count > 0 ? Math.max((count / maxValue) * 100, 4) : 0;
          return (
            <div
              key={state}
              className="flex-1 min-w-[3.5rem] h-full flex flex-col items-center gap-3 group"
            >
              <div className="relative w-full flex-1 min-h-0 flex items-end justify-center">
                {probability > 0.4 && (
                  <div className="absolute bottom-0 w-16 h-1/2 bg-purple-500/20 blur-2xl rounded-full" />
                )}

                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                  className="w-12 max-w-full bg-gradient-to-t from-purple-600 to-teal-400 rounded-t-xl relative flex items-start justify-center shadow-[0_0_20px_rgba(192,132,252,0.25)] hover:shadow-[0_0_30px_rgba(192,132,252,0.45)] transition-shadow cursor-default"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: -28 }}
                    className="absolute whitespace-nowrap text-xs font-bold text-foreground font-mono"
                  >
                    {(probability * 100).toFixed(1)}%
                  </motion.div>
                </motion.div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-bold font-mono text-foreground">
                  |{state}⟩
                </span>
                <span className="text-[10px] uppercase tracking-widest text-muted font-bold">
                  {count} shots
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
