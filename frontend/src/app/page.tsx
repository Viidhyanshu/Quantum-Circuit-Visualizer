"use client";
import { useEffect, useState, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Check,
  Code2,
  Info,
  Play,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import Navbar from "./components/Navbar";
import PresetBar from "./components/PresetBar";
import GatePalette from "./components/GatePalette";
import CircuitGrid, { type PendingTwoQubit } from "./components/CircuitGrid";
import ResultsPanel, { type ResultTab } from "./components/ResultsPanel";
import CodeExportModal from "./components/CodeExportModal";
import type { PresetCircuit } from "@/data/presets";
import type {
  BlochVector,
  Gate,
  GateType,
  SimulationResult,
  SimulationStep,
  StatevectorEntry,
} from "@/types/quantum";
import {
  API_URL,
  MAX_QUBITS,
  MIN_COLUMNS,
  MIN_QUBITS,
  SHOT_OPTIONS,
  STORAGE_KEY,
  createGateId,
  encodeCircuitState,
  isParameterizedGate,
  isTwoQubitGate,
  parsePersistedCircuit,
} from "@/utils/circuit";

export default function Home() {
  const [numQubits, setNumQubits] = useState(2);
  const [shots, setShots] = useState(1024);
  const [rotationAngle, setRotationAngle] = useState(Math.PI / 2);
  const [activePreset, setActivePreset] = useState<PresetCircuit | null>(null);
  const [gates, setGates] = useState<Gate[]>([]);
  const [selectedGateType, setSelectedGateType] = useState<GateType | null>(null);
  const [pendingTwoQubit, setPendingTwoQubit] = useState<PendingTwoQubit | null>(
    null
  );
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [statevector, setStatevector] = useState<StatevectorEntry[] | null>(
    null
  );
  const [blochVectors, setBlochVectors] = useState<BlochVector[] | null>(null);
  const [steps, setSteps] = useState<SimulationStep[]>([]);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<ResultTab>("probabilities");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restore circuit from URL (?circuit=...) or localStorage on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get("circuit");
      const raw = encoded
        ? decodeURIComponent(escape(atob(encoded)))
        : window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const restored = parsePersistedCircuit(raw);
        if (restored) {
          setNumQubits(restored.numQubits);
          setShots(restored.shots);
          setGates(restored.gates);
        }
      }
    } catch {
      // Ignore invalid URL/storage payloads
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save circuit changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ numQubits, shots, gates })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, numQubits, shots, gates]);

  // Step-by-step playback timer
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const timer = setInterval(() => {
      setActiveStepIndex((prev) => {
        const current = prev ?? -1;
        if (current + 1 >= steps.length) {
          setIsPlaying(false);
          return steps.length - 1;
        }
        return current + 1;
      });
    }, 900);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const highestColumn = gates.reduce((max, g) => Math.max(max, g.column), -1);
  const numColumns = Math.max(MIN_COLUMNS, highestColumn + 2);

  const activeStep =
    activeStepIndex !== null && steps[activeStepIndex]
      ? steps[activeStepIndex]
      : null;
  const displayedStatevector = activeStep
    ? activeStep.statevector
    : statevector;
  const displayedBlochVectors = activeStep
    ? activeStep.bloch_vectors
    : blochVectors;
  const displayedCounts: SimulationResult | null = activeStep
    ? Object.fromEntries(
        activeStep.statevector.map((entry) => [
          entry.state,
          Math.round(entry.probability * shots),
        ])
      )
    : result;

  const resetResults = () => {
    setResult(null);
    setStatevector(null);
    setBlochVectors(null);
    setSteps([]);
    setActiveStepIndex(null);
    setIsPlaying(false);
  };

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
        setPendingTwoQubit((pending) =>
          pending && pending.control < next ? pending : null
        );
        resetResults();
      }
      return next;
    });
  };

  const isCellOccupied = (qubit: number, col: number, ignoreGateId?: string) =>
    gates.some(
      (g) =>
        g.id !== ignoreGateId &&
        g.column === col &&
        (g.target === qubit || g.control === qubit)
    );

  const placeSingleGate = (type: GateType, qubit: number, col: number) => {
    setGates((prev) => {
      const filtered = prev.filter(
        (g) =>
          !(g.column === col && (g.target === qubit || g.control === qubit))
      );
      return [
        ...filtered,
        {
          id: createGateId(),
          type,
          target: qubit,
          column: col,
          ...(isParameterizedGate(type) ? { angle: rotationAngle } : {}),
        },
      ];
    });
    setActivePreset(null);
    setError(null);
  };

  const placeTwoQubitGate = (
    type: GateType,
    control: number,
    target: number,
    col: number
  ) => {
    const lo = Math.min(control, target);
    const hi = Math.max(control, target);
    setGates((prev) => {
      const filtered = prev.filter((g) => {
        if (g.column !== col) return true;
        const hitsTarget = g.target >= lo && g.target <= hi;
        const hitsControl =
          g.control !== undefined && g.control >= lo && g.control <= hi;
        return !hitsTarget && !hitsControl;
      });
      return [
        ...filtered,
        { id: createGateId(), type, control, target, column: col },
      ];
    });
    setActivePreset(null);
    setError(null);
  };

  const handleSelectPaletteGate = (type: GateType) => {
    setPendingTwoQubit(null);
    if (isTwoQubitGate(type) && numQubits < 2) {
      setError(`${type} requires at least 2 qubits. Add another qubit first.`);
      return;
    }
    setError(null);
    setSelectedGateType((prev) => (prev === type ? null : type));
  };

  const handleCellClick = (qubit: number, col: number) => {
    if (pendingTwoQubit) {
      if (col !== pendingTwoQubit.column || qubit === pendingTwoQubit.control) {
        setPendingTwoQubit(null);
        return;
      }
      placeTwoQubitGate(
        pendingTwoQubit.type,
        pendingTwoQubit.control,
        qubit,
        col
      );
      setPendingTwoQubit(null);
      setSelectedGateType(null);
      return;
    }

    if (!selectedGateType) return;
    if (isTwoQubitGate(selectedGateType)) {
      if (numQubits < 2) {
        setError(
          `${selectedGateType} requires at least 2 qubits. Add another qubit first.`
        );
        return;
      }
      setPendingTwoQubit({
        type: selectedGateType,
        control: qubit,
        column: col,
      });
      return;
    }
    placeSingleGate(selectedGateType, qubit, col);
  };

  const handlePaletteDragStart = (e: DragEvent, type: GateType) => {
    e.dataTransfer.setData("application/x-quantum-gate-type", type);
    e.dataTransfer.effectAllowed = "copy";
    setPendingTwoQubit(null);
  };

  const handleGateDragStart = (e: DragEvent, gate: Gate) => {
    e.dataTransfer.setData("application/x-quantum-gate-id", gate.id);
    e.dataTransfer.effectAllowed = "move";
    setPendingTwoQubit(null);
  };

  const handleCellDragOver = (e: DragEvent, cellKey: string) => {
    e.preventDefault();
    if (dragOverCell !== cellKey) {
      setDragOverCell(cellKey);
    }
  };

  const handleCellDrop = (e: DragEvent, qubit: number, col: number) => {
    e.preventDefault();
    setDragOverCell(null);

    const movedId = e.dataTransfer.getData("application/x-quantum-gate-id");
    if (movedId) {
      const existing = gates.find((g) => g.id === movedId);
      if (!existing) return;

      if (isTwoQubitGate(existing.type) && existing.control !== undefined) {
        const newTarget = qubit + (existing.target - existing.control);
        if (newTarget < 0 || newTarget >= numQubits) {
          setError(
            `Cannot move ${existing.type} there because its partner qubit would be out of range.`
          );
          return;
        }
        if (
          isCellOccupied(qubit, col, existing.id) ||
          isCellOccupied(newTarget, col, existing.id)
        ) {
          setError("That slot is already occupied.");
          return;
        }
        setGates((prev) =>
          prev.map((g) =>
            g.id === existing.id
              ? { ...g, control: qubit, target: newTarget, column: col }
              : g
          )
        );
        setError(null);
        return;
      }

      if (isCellOccupied(qubit, col, existing.id)) {
        setError("That slot is already occupied.");
        return;
      }
      setGates((prev) =>
        prev.map((g) =>
          g.id === existing.id ? { ...g, target: qubit, column: col } : g
        )
      );
      setError(null);
      return;
    }

    const droppedType = e.dataTransfer.getData(
      "application/x-quantum-gate-type"
    ) as GateType;
    if (!droppedType) return;

    if (isTwoQubitGate(droppedType)) {
      if (numQubits < 2) {
        setError(
          `${droppedType} requires at least 2 qubits. Add another qubit first.`
        );
        return;
      }
      const target = qubit + 1 < numQubits ? qubit + 1 : qubit - 1;
      placeTwoQubitGate(droppedType, qubit, target, col);
      return;
    }

    placeSingleGate(droppedType, qubit, col);
  };

  const loadPreset = (preset: PresetCircuit) => {
    setNumQubits(preset.numQubits);
    setGates(preset.gates.map((g) => ({ ...g, id: createGateId() })));
    setActivePreset(preset);
    setSelectedGateType(null);
    setPendingTwoQubit(null);
    setError(null);
    resetResults();
  };

  const clearCircuit = () => {
    setGates([]);
    setError(null);
    setPendingTwoQubit(null);
    setSelectedGateType(null);
    setActivePreset(null);
    resetResults();
  };

  const handleShareLink = async () => {
    try {
      const encoded = encodeCircuitState({ numQubits, shots, gates });
      const url = `${window.location.origin}${window.location.pathname}?circuit=${encodeURIComponent(encoded)}`;
      window.history.replaceState(null, "", url);
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setError("Could not copy share link to clipboard.");
    }
  };

  const runCircuit = async () => {
    if (gates.length === 0) return;
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    try {
      const [runRes, stepsRes] = await Promise.all([
        fetch(`${API_URL}/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ num_qubits: numQubits, shots, gates }),
        }),
        fetch(`${API_URL}/run-steps`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ num_qubits: numQubits, gates }),
        }),
      ]);

      const data = await runRes.json().catch(() => null);
      if (!runRes.ok) {
        const message =
          data && typeof data.error === "string"
            ? data.error
            : `Simulation request failed (HTTP ${runRes.status}).`;
        setError(message);
        return;
      }

      setResult(data?.counts || data?.probabilities || data);
      setStatevector(Array.isArray(data?.statevector) ? data.statevector : null);
      setBlochVectors(
        Array.isArray(data?.bloch_vectors) ? data.bloch_vectors : null
      );

      if (stepsRes.ok) {
        const stepsData = await stepsRes.json().catch(() => null);
        if (Array.isArray(stepsData?.steps)) {
          setSteps(stepsData.steps);
          setActiveStepIndex(null);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not reach backend at ${API_URL}: ${err.message}`
          : `Could not reach backend at ${API_URL}.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 lg:p-12 max-w-7xl mx-auto flex flex-col gap-10">
      <Navbar />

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

      <PresetBar
        activePreset={activePreset}
        onSelect={loadPreset}
        onDismiss={() => setActivePreset(null)}
      />

      <section className="grid lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <GatePalette
            selectedGateType={selectedGateType}
            rotationAngle={rotationAngle}
            onSelectGate={handleSelectPaletteGate}
            onAngleChange={setRotationAngle}
            onDragStart={handlePaletteDragStart}
          />

          <div className="glass p-8 flex flex-col gap-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-3">
              <Info size={14} className="text-teal-400" /> Control Panel
            </h2>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-muted">
                Shots
              </span>
              <div className="grid grid-cols-4 gap-2">
                {SHOT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setShots(option)}
                    className={`h-9 rounded-lg text-xs font-mono font-bold border transition-all ${
                      shots === option
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted hover:text-foreground hover:bg-foreground/5"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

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

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  disabled={gates.length === 0}
                  className="h-11 border border-border hover:bg-foreground/5 text-muted hover:text-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Code2 size={15} /> Export
                </button>
                <button
                  type="button"
                  onClick={handleShareLink}
                  disabled={gates.length === 0}
                  className="h-11 border border-border hover:bg-foreground/5 text-muted hover:text-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {shareCopied ? (
                    <>
                      <Check size={15} className="text-teal-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Share2 size={15} /> Share
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-6">
          <CircuitGrid
            numQubits={numQubits}
            numColumns={numColumns}
            gates={gates}
            selectedGateType={selectedGateType}
            pendingTwoQubit={pendingTwoQubit}
            highlightedColumn={activeStep ? activeStep.column : null}
            dragOverCell={dragOverCell}
            onUpdateQubits={updateQubitCount}
            onCancelPlacement={() => {
              setSelectedGateType(null);
              setPendingTwoQubit(null);
            }}
            onCellClick={handleCellClick}
            onCellDragOver={handleCellDragOver}
            onCellDragLeave={(key) =>
              setDragOverCell((cur) => (cur === key ? null : cur))
            }
            onCellDrop={handleCellDrop}
            onGateDragStart={handleGateDragStart}
            onRemoveGate={(id) =>
              setGates((prev) => prev.filter((g) => g.id !== id))
            }
          />

          <AnimatePresence>
            {displayedCounts && (
              <ResultsPanel
                counts={displayedCounts}
                numQubits={numQubits}
                statevector={displayedStatevector}
                blochVectors={displayedBlochVectors}
                steps={steps}
                activeStepIndex={activeStepIndex}
                activeStep={activeStep}
                isPlaying={isPlaying}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onPrevStep={() => {
                  setIsPlaying(false);
                  setActiveStepIndex((prev) =>
                    prev === null ? steps.length - 1 : Math.max(0, prev - 1)
                  );
                }}
                onNextStep={() => {
                  setIsPlaying(false);
                  setActiveStepIndex((prev) =>
                    prev === null ? 0 : Math.min(steps.length - 1, prev + 1)
                  );
                }}
                onTogglePlay={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    if (
                      activeStepIndex === null ||
                      activeStepIndex >= steps.length - 1
                    ) {
                      setActiveStepIndex(0);
                    }
                    setIsPlaying(true);
                  }
                }}
                onScrubStep={(idx) => {
                  setIsPlaying(false);
                  setActiveStepIndex(idx);
                }}
                onShowFinal={() => {
                  setIsPlaying(false);
                  setActiveStepIndex(null);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </section>

      <CodeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        gates={gates}
        numQubits={numQubits}
        shots={shots}
      />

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
