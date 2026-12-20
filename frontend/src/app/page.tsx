"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  Play,
  Binary,
  RotateCcw,
  Info,
  AlertCircle,
  X,
} from "lucide-react";
import CircuitGate from "./components/CircuitGate";
import ResultChart from "./components/ResultChart";
import Navbar from "./components/Navbar";
import type { Gate, GateType, SimulationResult } from "@/types/quantum";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
const MIN_QUBITS = 1;
const MAX_QUBITS = 5;
const MIN_COLUMNS = 6;

const AVAILABLE_GATES: GateType[] = [
  "H",
  "X",
  "Y",
  "Z",
  "S",
  "T",
  "I",
  "Swap",
  "Sdg",
  "Tdg",
  "CNOT",
];

function createGateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `gate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function Home() {
  const [numQubits, setNumQubits] = useState(2);
  const [gates, setGates] = useState<Gate[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const highestColumn = gates.reduce((max, g) => Math.max(max, g.column), -1);
  const numColumns = Math.max(MIN_COLUMNS, highestColumn + 2);

  const updateQubitCount = (delta: number) => {
    setNumQubits((prev) => {
      const next = Math.min(MAX_QUBITS, Math.max(MIN_QUBITS, prev + delta));
      if (next < prev) {
        setGates((current) =>
          current.filter(
            (g) =>
              g.target < next && (g.control === undefined || g.control < next)
          )
        );
        setResult(null);
      }
      return next;
    });
  };

  const addGate = (type: GateType) => {
    if ((type === "CNOT" || type === "Swap") && numQubits < 2) {
      setError(`${type} requires at least 2 qubits. Add another qubit first.`);
      return;
    }

    const nextColumn = highestColumn + 1;
    const gate: Gate = {
      id: createGateId(),
      type,
      target: type === "CNOT" || type === "Swap" ? 1 : 0,
      ...(type === "CNOT" || type === "Swap" ? { control: 0 } : {}),
      column: nextColumn,
    };
    setError(null);
    setGates((prev) => [...prev, gate]);
  };

  const removeGate = (id: string) => {
    setGates((prev) => prev.filter((g) => g.id !== id));
  };

  const clearCircuit = () => {
    setGates([]);
    setResult(null);
    setError(null);
  };

  const runCircuit = async () => {
    if (gates.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          num_qubits: numQubits,
          shots: 1024,
          gates,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          data && typeof data.error === "string"
            ? data.error
            : `Simulation request failed (HTTP ${res.status}).`;
        setError(message);
        return;
      }

      setResult(data?.probabilities || data);
    } catch (err) {
      const message =
        err instanceof Error
          ? `Could not reach backend at ${API_URL}: ${err.message}`
          : `Could not reach backend at ${API_URL}.`;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const qubitIndices = Array.from({ length: numQubits }, (_, i) => i);
  const columnIndices = Array.from({ length: numColumns }, (_, i) => i);

  return (
    <main className="min-h-screen p-8 lg:p-12 max-w-7xl mx-auto flex flex-col gap-10">
      <Navbar />

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            role="alert"
            className="flex items-start justify-between gap-4 rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-700 dark:text-red-300"
          >
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="rounded-lg p-1 hover:bg-red-500/20 transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Section */}
      <section className="grid lg:grid-cols-3 gap-8 relative z-10">
        {/* Sidebar: Gate Selector */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass p-8 flex flex-col gap-6 shadow-2xl">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-3">
              <Binary size={14} className="text-purple-500" /> Available Gates
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {AVAILABLE_GATES.map((gate) => (
                <button
                  key={gate}
                  onClick={() => addGate(gate)}
                  className="flex flex-col items-center gap-2 group"
                >
                  <CircuitGate type={gate} />
                  <span className="text-[10px] text-muted font-bold font-mono group-hover:text-purple-400 transition-colors uppercase tracking-widest">
                    {gate}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="glass p-8 flex flex-col gap-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-3">
              <Info size={14} className="text-teal-400" /> Control Panel
            </h2>
            <div className="flex flex-col gap-4">
              <button
                onClick={runCircuit}
                disabled={gates.length === 0 || loading}
                className="w-full h-14 bg-foreground text-background font-bold uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 transition-all active:scale-95 disabled:opacity-20 disabled:cursor-not-allowed group shadow-lg"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Play size={18} fill="currentColor" />
                )}
                Execute Circuit
              </button>
              <button
                onClick={clearCircuit}
                className="w-full h-12 border border-border hover:bg-foreground/5 text-muted hover:text-foreground font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <RotateCcw size={20} /> Clear Circuit
              </button>
            </div>
          </div>
        </div>

        {/* Board: Multi-Qubit Circuit Editor */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="glass min-h-[400px] relative overflow-hidden flex flex-col">
            <div className="absolute inset-0 bg-foreground/[0.02] bg-[radial-gradient(var(--foreground)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-20" />

            <div className="p-6 border-b border-border flex flex-wrap items-center justify-between gap-4 relative z-10">
              <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
                <div className="w-2 h-2 rounded-full bg-teal-500 quantum-pulse" />
                Interactive Circuit Editor
              </h2>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 border border-border rounded-xl px-2 py-1 bg-foreground/[0.02]">
                  <button
                    onClick={() => updateQubitCount(-1)}
                    disabled={numQubits <= MIN_QUBITS}
                    aria-label="Remove qubit"
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-foreground/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-xs font-mono font-bold px-1 min-w-[4.5rem] text-center">
                    {numQubits} {numQubits === 1 ? "Qubit" : "Qubits"}
                  </span>
                  <button
                    onClick={() => updateQubitCount(1)}
                    disabled={numQubits >= MAX_QUBITS}
                    aria-label="Add qubit"
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-foreground/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="text-xs font-mono text-muted">
                  {gates.length} {gates.length === 1 ? "Gate" : "Gates"}
                </div>
              </div>
            </div>

            <div className="flex-1 p-8 overflow-x-auto relative z-10 flex flex-col justify-center">
              <div className="min-w-max flex flex-col gap-5">
                {/* Column headers */}
                <div className="flex items-center gap-3 pl-16">
                  {columnIndices.map((col) => (
                    <div
                      key={col}
                      className="w-16 text-center text-[10px] font-mono font-bold text-muted uppercase tracking-wider"
                    >
                      t{col}
                    </div>
                  ))}
                </div>

                {/* Qubit wires */}
                {qubitIndices.map((qubit) => (
                  <div
                    key={qubit}
                    className="relative flex items-center gap-3 h-14"
                  >
                    <div className="absolute left-12 right-0 h-px bg-border circuit-line top-1/2 -translate-y-1/2" />
                    <div className="w-12 h-12 shrink-0 glass shadow-lg flex items-center justify-center text-xs font-mono font-bold text-teal-600 border-teal-500/30 relative z-20">
                      q[{qubit}]
                    </div>

                    {columnIndices.map((col) => {
                      const targetGate = gates.find(
                        (g) => g.column === col && g.target === qubit
                      );
                      const controlGate = gates.find(
                        (g) => g.column === col && g.control === qubit
                      );
                      return (
                        <div
                          key={`${qubit}-${col}`}
                          className="w-16 h-14 shrink-0 flex items-center justify-center relative z-20"
                        >
                          <AnimatePresence mode="popLayout">
                            {targetGate ? (
                              <CircuitGate
                                key={targetGate.id}
                                type={targetGate.type}
                                onRemove={() => removeGate(targetGate.id)}
                              />
                            ) : controlGate ? (
                              <motion.button
                                key={`ctrl-${controlGate.id}`}
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.6, opacity: 0 }}
                                onClick={() => removeGate(controlGate.id)}
                                title={`${controlGate.type} control (click to remove)`}
                                className="w-4 h-4 rounded-full bg-rose-500 border-2 border-background shadow-md hover:scale-125 transition-transform"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg border border-dashed border-border/50" />
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                ))}

                {gates.length === 0 && (
                  <p className="text-muted font-mono italic text-xs pl-16 pt-2">
                    Click a gate on the left to add it to the circuit...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Result Section */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col gap-6"
              >
                <ResultChart data={result} numQubits={numQubits} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-10 border-t border-border flex flex-col md:flex-row items-center justify-between text-muted text-sm">
        <p>&copy; 2026 Quantum Circuit Visualizer.</p>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/Viidhyanshu/Quantum-Circuit-Visualizer#readme"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Documentation
          </a>
          <a
            href="https://github.com/Viidhyanshu/Quantum-Circuit-Visualizer"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground transition-colors"
          >
            GitHub
          </a>
        </div>
      </footer>
    </main>
  );
}
