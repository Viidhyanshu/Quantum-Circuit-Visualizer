"use client";
import { motion } from "framer-motion";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import type {
  BlochVector,
  SimulationResult,
  SimulationStep,
  StatevectorEntry,
} from "@/types/quantum";
import ResultChart from "./ResultChart";
import StatevectorTable from "./StatevectorTable";
import BlochSphere from "./BlochSphere";

export type ResultTab = "probabilities" | "statevector" | "bloch";

interface ResultsPanelProps {
  counts: SimulationResult;
  numQubits: number;
  statevector: StatevectorEntry[] | null;
  blochVectors: BlochVector[] | null;
  steps: SimulationStep[];
  activeStepIndex: number | null;
  activeStep: SimulationStep | null;
  isPlaying: boolean;
  activeTab: ResultTab;
  onTabChange: (tab: ResultTab) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onTogglePlay: () => void;
  onScrubStep: (index: number) => void;
  onShowFinal: () => void;
}

const RESULT_TABS: { id: ResultTab; label: string }[] = [
  { id: "probabilities", label: "Probabilities" },
  { id: "statevector", label: "Statevector" },
  { id: "bloch", label: "Bloch Spheres" },
];

export default function ResultsPanel({
  counts,
  numQubits,
  statevector,
  blochVectors,
  steps,
  activeStepIndex,
  activeStep,
  isPlaying,
  activeTab,
  onTabChange,
  onPrevStep,
  onNextStep,
  onTogglePlay,
  onScrubStep,
  onShowFinal,
}: ResultsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col gap-5"
    >
      {steps.length > 0 && (
        <div className="glass px-6 py-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevStep}
              aria-label="Previous step"
              className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-foreground/10 transition-colors"
            >
              <SkipBack size={14} />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause playback" : "Play steps"}
              className="w-8 h-8 rounded-lg bg-foreground text-background flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              type="button"
              onClick={onNextStep}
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
            onChange={(e) => onScrubStep(parseInt(e.target.value, 10))}
            className="flex-1 min-w-[120px] accent-teal-500 cursor-pointer"
          />

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="font-bold text-foreground">
              {activeStep ? `Step: ${activeStep.label}` : "Final (Measured)"}
            </span>
            {activeStepIndex !== null && (
              <button
                type="button"
                onClick={onShowFinal}
                className="text-muted underline hover:text-foreground"
              >
                Show Final
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {RESULT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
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
        <ResultChart data={counts} numQubits={numQubits} />
      )}

      {activeTab === "statevector" && statevector && (
        <StatevectorTable entries={statevector} />
      )}

      {activeTab === "bloch" && blochVectors && (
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
            {blochVectors.map((vec) => (
              <BlochSphere key={vec.qubit} vector={vec} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
