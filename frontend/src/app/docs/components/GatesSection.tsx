import { Binary } from "lucide-react";
import { GATE_DOCS } from "@/data/gateDocs";
import CircuitGate from "@/app/components/CircuitGate";

const CATEGORIES = ["Single-Qubit", "Two-Qubit", "Parameterized"] as const;

export default function GatesSection() {
  return (
    <section id="gates" className="flex flex-col gap-6 scroll-mt-8">
      <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
        <Binary size={20} className="text-purple-500" /> Available Gates (
        {GATE_DOCS.length})
      </h2>

      {CATEGORIES.map((category) => {
        const gates = GATE_DOCS.filter((g) => g.category === category);
        return (
          <div key={category} className="flex flex-col gap-3">
            <h3 className="text-xs font-bold font-mono uppercase tracking-[0.2em] text-muted">
              {category} ({gates.length})
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {gates.map((gate) => (
                <div
                  key={gate.type}
                  className="glass p-4 rounded-2xl flex items-start gap-4"
                >
                  <div className="shrink-0">
                    <CircuitGate type={gate.type} />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-foreground">
                        {gate.name}
                      </span>
                      <code className="text-[11px] font-mono text-teal-600 dark:text-teal-400">
                        {gate.qiskit}
                      </code>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      {gate.action}
                    </p>
                    {gate.matrix && (
                      <code className="text-[10px] font-mono text-muted/80 mt-0.5 break-all">
                        U = {gate.matrix}
                      </code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
