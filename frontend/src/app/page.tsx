"use client";
import { useEffect, useState, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Binary,
  RotateCcw,
  Info,
  AlertCircle,
  X,
  MousePointerClick,
  Sparkles,
  Code2,
  Share2,
  Check,
} from "lucide-react";
import CircuitGate from "./components/CircuitGate";
import ResultChart from "./components/ResultChart";
import StatevectorTable from "./components/StatevectorTable";
import BlochSphere from "./components/BlochSphere";
import CodeExportModal from "./components/CodeExportModal";
import Navbar from "./components/Navbar";
import { PRESET_CIRCUITS, type PresetCircuit } from "@/data/presets";
import type {
  BlochVector,
  Gate,
  GateType,
  SimulationResult,
  SimulationStep,
  StatevectorEntry,
} from "@/types/quantum";

type ResultTab = "probabilities" | "statevector" | "bloch";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
const STORAGE_KEY = "qcv_saved_circuit_v1";
const MIN_QUBITS = 1;
const MAX_QUBITS = 5;
const MIN_COLUMNS = 6;
const SHOT_OPTIONS = [1, 100, 1024, 4096];

// Layout metrics used to draw exact vertical connector lines for 2-qubit gates
const ROW_HEIGHT = 56; // h-14
const ROW_GAP = 20; // gap-5
const LABEL_OFFSET = 60; // w-12 (48) + gap-3 (12)
const COL_WIDTH = 64; // w-16
const COL_GAP = 12; // gap-3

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
  "RX",
  "RY",
  "RZ",
];

const ANGLE_PRESETS = [
  { label: "-π/2", value: -Math.PI / 2 },
  { label: "π/4", value: Math.PI / 4 },
  { label: "π/2", value: Math.PI / 2 },
  { label: "π", value: Math.PI },
];

function isTwoQubitGate(type: GateType): boolean {
  return type === "CNOT" || type === "Swap";
}

function isParameterizedGate(type: GateType): boolean {
  return type === "RX" || type === "RY" || type === "RZ";
}

function createGateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `gate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface PendingTwoQubit {
  type: GateType;
  control: number;
  column: number;
}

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
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed.numQubits === "number" &&
          parsed.numQubits >= MIN_QUBITS &&
          parsed.numQubits <= MAX_QUBITS &&
          Array.isArray(parsed.gates)
        ) {
          setNumQubits(parsed.numQubits);
          setGates(
            parsed.gates.map((g: Gate) => ({
              ...g,
              id: typeof g.id === "string" ? g.id : createGateId(),
            }))
          );
          if (
            typeof parsed.shots === "number" &&
            SHOT_OPTIONS.includes(parsed.shots)
          ) {
            setShots(parsed.shots);
          }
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

  const handleShareLink = async () => {
    try {
      const payload = JSON.stringify({ numQubits, shots, gates });
      const encoded = btoa(unescape(encodeURIComponent(payload)));
      const url = `${window.location.origin}${window.location.pathname}?circuit=${encodeURIComponent(encoded)}`;
      window.history.replaceState(null, "", url);
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setError("Could not copy share link to clipboard.");
    }
  };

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

  const activeStep =
    activeStepIndex !== null && steps[activeStepIndex]
      ? steps[activeStepIndex]
      : null;
  const highlightedColumn = activeStep ? activeStep.column : null;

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
        setPendingTwoQubit((pending) =>
          pending && pending.control < next ? pending : null
        );
        setResult(null);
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
      const nextGate: Gate = {
        id: createGateId(),
        type,
        target: qubit,
        column: col,
        ...(isParameterizedGate(type) ? { angle: rotationAngle } : {}),
      };
      return [...filtered, nextGate];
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
    // Second click of 2-qubit gate placement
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
        const offset = existing.target - existing.control;
        const newControl = qubit;
        const newTarget = newControl + offset;
        if (newTarget < 0 || newTarget >= numQubits) {
          setError(
            `Cannot move ${existing.type} there because its partner qubit would be out of range.`
          );
          return;
        }
        if (
          isCellOccupied(newControl, col, existing.id) ||
          isCellOccupied(newTarget, col, existing.id)
        ) {
          setError("That slot is already occupied.");
          return;
        }
        setGates((prev) =>
          prev.map((g) =>
            g.id === existing.id
              ? { ...g, control: newControl, target: newTarget, column: col }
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

  const removeGate = (id: string) => {
    setGates((prev) => prev.filter((g) => g.id !== id));
  };

  const loadPreset = (preset: PresetCircuit) => {
    setNumQubits(preset.numQubits);
    setGates(
      preset.gates.map((g) => ({
        ...g,
        id: createGateId(),
      }))
    );
    setActivePreset(preset);
    setSelectedGateType(null);
    setPendingTwoQubit(null);
    setResult(null);
    setStatevector(null);
    setBlochVectors(null);
    setSteps([]);
    setActiveStepIndex(null);
    setIsPlaying(false);
    setError(null);
  };

  const clearCircuit = () => {
    setGates([]);
    setResult(null);
    setStatevector(null);
    setBlochVectors(null);
    setSteps([]);
    setActiveStepIndex(null);
    setIsPlaying(false);
    setError(null);
    setPendingTwoQubit(null);
    setSelectedGateType(null);
    setActivePreset(null);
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

  const placementHint = pendingTwoQubit
    ? `Select target qubit in column t${pendingTwoQubit.column} for ${pendingTwoQubit.type} (control q[${pendingTwoQubit.control}]).`
    : selectedGateType
      ? isTwoQubitGate(selectedGateType)
        ? `Click a slot on the grid to place the ${selectedGateType} control qubit.`
        : `Click a slot on the grid to place ${selectedGateType}.`
      : "Click or drag a gate onto the circuit grid.";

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

      {/* Preset Circuits Bar */}
      <section className="glass p-5 flex flex-col gap-3 relative z-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-muted flex items-center gap-2 mr-2">
            <Sparkles size={14} className="text-purple-400" /> Presets
          </span>
          {PRESET_CIRCUITS.map((preset) => {
            const isActive = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPreset(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                  isActive
                    ? "bg-purple-500/20 border-purple-500/60 text-foreground"
                    : "border-border text-muted hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {activePreset && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-1 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-xs text-foreground/90 flex items-center justify-between gap-4">
                <span>
                  <strong className="font-mono">{activePreset.name}:</strong>{" "}
                  {activePreset.description}
                </span>
                <button
                  onClick={() => setActivePreset(null)}
                  aria-label="Hide preset description"
                  className="shrink-0 opacity-70 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Editor Section */}
      <section className="grid lg:grid-cols-3 gap-8 relative z-10">
        {/* Sidebar: Gate Selector */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass p-8 flex flex-col gap-6 shadow-2xl">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-3">
              <Binary size={14} className="text-purple-500" /> Available Gates
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {AVAILABLE_GATES.map((gate) => {
                const isSelected = selectedGateType === gate;
                return (
                  <button
                    key={gate}
                    type="button"
                    draggable
                    onDragStart={(e) => handlePaletteDragStart(e, gate)}
                    onClick={() => handleSelectPaletteGate(gate)}
                    className={`flex flex-col items-center gap-2 group rounded-xl p-1.5 transition-all ${
                      isSelected
                        ? "ring-2 ring-purple-500 bg-purple-500/10"
                        : "hover:bg-foreground/5"
                    }`}
                  >
                    <CircuitGate type={gate} />
                    <span
                      className={`text-[10px] font-bold font-mono transition-colors uppercase tracking-widest ${
                        isSelected
                          ? "text-purple-500"
                          : "text-muted group-hover:text-purple-400"
                      }`}
                    >
                      {gate}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedGateType && isParameterizedGate(selectedGateType) && (
              <div className="mt-2 rounded-xl border border-border bg-foreground/[0.03] p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-foreground">
                    {selectedGateType}(θ) Angle
                  </span>
                  <span className="text-muted">
                    {rotationAngle.toFixed(2)} rad ({((rotationAngle * 180) / Math.PI).toFixed(0)}°)
                  </span>
                </div>
                <input
                  type="range"
                  min={-Math.PI * 2}
                  max={Math.PI * 2}
                  step={0.05}
                  value={rotationAngle}
                  onChange={(e) => setRotationAngle(parseFloat(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5">
                  {ANGLE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setRotationAngle(preset.value)}
                      className="h-7 rounded-md border border-border text-[11px] font-mono font-bold text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass p-8 flex flex-col gap-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-3">
              <Info size={14} className="text-teal-400" /> Control Panel
            </h2>

            {/* Shots selector */}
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

            {/* Placement hint bar */}
            <div className="px-6 py-2.5 border-b border-border/60 bg-foreground/[0.02] flex items-center justify-between gap-3 text-xs font-mono text-muted relative z-10">
              <span className="flex items-center gap-2">
                <MousePointerClick size={14} className="text-purple-400 shrink-0" />
                {placementHint}
              </span>
              {(selectedGateType || pendingTwoQubit) && (
                <button
                  onClick={() => {
                    setSelectedGateType(null);
                    setPendingTwoQubit(null);
                  }}
                  className="text-xs text-foreground underline underline-offset-2 hover:opacity-80 shrink-0"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="flex-1 p-8 overflow-x-auto relative z-10 flex flex-col justify-center">
              <div className="min-w-max flex flex-col gap-5">
                {/* Column headers */}
                <div className="flex items-center gap-3 pl-[60px]">
                  {columnIndices.map((col) => (
                    <div
                      key={col}
                      className={`w-16 text-center text-[10px] font-mono font-bold uppercase tracking-wider rounded-md py-0.5 transition-colors ${
                        highlightedColumn === col
                          ? "bg-teal-500/20 text-teal-600 dark:text-teal-300"
                          : "text-muted"
                      }`}
                    >
                      t{col}
                    </div>
                  ))}
                </div>

                {/* Wire rows + vertical connector overlay */}
                <div className="relative flex flex-col gap-5">
                  {/* Vertical connector lines for 2-qubit gates */}
                  {gates.map((gate) => {
                    if (
                      !isTwoQubitGate(gate.type) ||
                      gate.control === undefined
                    ) {
                      return null;
                    }
                    const topRow = Math.min(gate.control, gate.target);
                    const bottomRow = Math.max(gate.control, gate.target);
                    const topY = topRow * (ROW_HEIGHT + ROW_GAP) + ROW_HEIGHT / 2;
                    const height = (bottomRow - topRow) * (ROW_HEIGHT + ROW_GAP);
                    const leftX =
                      LABEL_OFFSET +
                      gate.column * (COL_WIDTH + COL_GAP) +
                      COL_WIDTH / 2;
                    const colorClass =
                      gate.type === "Swap" ? "bg-indigo-500" : "bg-rose-500";

                    return (
                      <div
                        key={`conn-${gate.id}`}
                        style={{
                          top: `${topY}px`,
                          left: `${leftX - 1}px`,
                          height: `${height}px`,
                        }}
                        className={`absolute w-0.5 ${colorClass} pointer-events-none z-10 opacity-80`}
                      />
                    );
                  })}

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
                        const cellKey = `${qubit}-${col}`;
                        const targetGate = gates.find(
                          (g) => g.column === col && g.target === qubit
                        );
                        const controlGate = gates.find(
                          (g) => g.column === col && g.control === qubit
                        );
                        const isPendingControl =
                          pendingTwoQubit?.column === col &&
                          pendingTwoQubit.control === qubit;
                        const isValidTarget =
                          pendingTwoQubit !== null &&
                          pendingTwoQubit.column === col &&
                          pendingTwoQubit.control !== qubit;
                        const isDragOver = dragOverCell === cellKey;

                        return (
                          <div
                            key={cellKey}
                            onClick={() => handleCellClick(qubit, col)}
                            onDragOver={(e) => handleCellDragOver(e, cellKey)}
                            onDragLeave={() =>
                              setDragOverCell((cur) =>
                                cur === cellKey ? null : cur
                              )
                            }
                            onDrop={(e) => handleCellDrop(e, qubit, col)}
                            className={`w-16 h-14 shrink-0 flex items-center justify-center relative z-20 rounded-xl transition-colors ${
                              isDragOver
                                ? "bg-purple-500/20 ring-2 ring-purple-500/60"
                                : isValidTarget
                                  ? "bg-rose-500/15 ring-2 ring-dashed ring-rose-500/60 cursor-pointer"
                                  : highlightedColumn === col
                                    ? "bg-teal-500/15 ring-1 ring-teal-500/50"
                                    : selectedGateType && !pendingTwoQubit
                                      ? "hover:bg-purple-500/10 cursor-pointer"
                                      : ""
                            }`}
                          >
                            <AnimatePresence mode="popLayout">
                              {isPendingControl ? (
                                <motion.div
                                  key="pending-ctrl"
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.6, opacity: 0 }}
                                  className={`w-5 h-5 rounded-full border-2 border-background shadow-lg animate-pulse ${
                                    pendingTwoQubit.type === "Swap"
                                      ? "bg-indigo-500"
                                      : "bg-rose-500"
                                  }`}
                                />
                              ) : targetGate ? (
                                <div
                                  key={targetGate.id}
                                  draggable
                                  onDragStart={(e) =>
                                    handleGateDragStart(e, targetGate)
                                  }
                                  onClick={(e) => {
                                    if (isValidTarget) return;
                                    if (!selectedGateType && !pendingTwoQubit) {
                                      e.stopPropagation();
                                    }
                                  }}
                                >
                                  <CircuitGate
                                    type={targetGate.type}
                                    angle={targetGate.angle}
                                    onRemove={() => removeGate(targetGate.id)}
                                  />
                                </div>
                              ) : controlGate ? (
                                <motion.button
                                  key={`ctrl-${controlGate.id}`}
                                  draggable
                                  onDragStart={(e) =>
                                    handleGateDragStart(
                                      e as unknown as DragEvent,
                                      controlGate
                                    )
                                  }
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.6, opacity: 0 }}
                                  onClick={(e) => {
                                    if (isValidTarget) return;
                                    e.stopPropagation();
                                    removeGate(controlGate.id);
                                  }}
                                  title={`${controlGate.type} control (drag to move, click to remove)`}
                                  className={`w-4 h-4 rounded-full border-2 border-background shadow-md hover:scale-125 transition-transform ${
                                    controlGate.type === "Swap"
                                      ? "bg-indigo-500"
                                      : "bg-rose-500"
                                  }`}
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
                </div>
              </div>
            </div>
          </div>

          {/* Result Section */}
          <AnimatePresence>
            {displayedCounts && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col gap-5"
              >
                {/* Playback Controls */}
                {steps.length > 0 && (
                  <div className="glass px-6 py-4 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveStepIndex((prev) =>
                            prev === null
                              ? steps.length - 1
                              : Math.max(0, prev - 1)
                          );
                        }}
                        aria-label="Previous step"
                        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-foreground/10 transition-colors"
                      >
                        <SkipBack size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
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
                        aria-label={isPlaying ? "Pause playback" : "Play steps"}
                        className="w-8 h-8 rounded-lg bg-foreground text-background flex items-center justify-center hover:opacity-90 transition-opacity"
                      >
                        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveStepIndex((prev) =>
                            prev === null
                              ? 0
                              : Math.min(steps.length - 1, prev + 1)
                          );
                        }}
                        aria-label="Next step"
                        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-foreground/10 transition-colors"
                      >
                        <SkipForward size={14} />
                      </button>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={steps.length - 1}
                      value={activeStepIndex ?? steps.length - 1}
                      onChange={(e) => {
                        setIsPlaying(false);
                        setActiveStepIndex(parseInt(e.target.value, 10));
                      }}
                      className="flex-1 min-w-[120px] accent-teal-500 cursor-pointer"
                    />

                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="font-bold text-foreground">
                        {activeStep ? `Step: ${activeStep.label}` : "Final (Measured)"}
                      </span>
                      {activeStepIndex !== null && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            setActiveStepIndex(null);
                          }}
                          className="text-muted underline hover:text-foreground"
                        >
                          Show Final
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* View Tabs */}
                <div className="flex items-center gap-2">
                  {(
                    [
                      { id: "probabilities", label: "Probabilities" },
                      { id: "statevector", label: "Statevector" },
                      { id: "bloch", label: "Bloch Spheres" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                        activeTab === tab.id
                          ? "bg-foreground text-background border-foreground"
                          : "border-border text-muted hover:text-foreground hover:bg-foreground/5"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === "probabilities" && (
                  <ResultChart data={displayedCounts} numQubits={numQubits} />
                )}

                {activeTab === "statevector" && displayedStatevector && (
                  <StatevectorTable entries={displayedStatevector} />
                )}

                {activeTab === "bloch" && displayedBlochVectors && (
                  <div className="glass p-8 shadow-2xl flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                      <h3 className="text-xl font-bold text-foreground flex items-center gap-3">
                        <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-teal-400 rounded-full" />
                        Qubit Bloch Spheres
                      </h3>
                      <p className="text-muted text-sm font-medium">
                        Drag any sphere to rotate. Entangled qubits shrink inside the sphere (r &lt; 1).
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {displayedBlochVectors.map((vec) => (
                        <BlochSphere key={vec.qubit} vector={vec} />
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer */}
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
