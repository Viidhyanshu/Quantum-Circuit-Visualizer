"use client";
import type { DragEvent } from "react";
import { Binary } from "lucide-react";
import type { GateType } from "@/types/quantum";
import {
  ANGLE_PRESETS,
  AVAILABLE_GATES,
  isParameterizedGate,
} from "@/utils/circuit";
import CircuitGate from "./CircuitGate";

interface GatePaletteProps {
  selectedGateType: GateType | null;
  rotationAngle: number;
  onSelectGate: (type: GateType) => void;
  onAngleChange: (angle: number) => void;
  onDragStart: (e: DragEvent, type: GateType) => void;
}

export default function GatePalette({
  selectedGateType,
  rotationAngle,
  onSelectGate,
  onAngleChange,
  onDragStart,
}: GatePaletteProps) {
  return (
    <section className="glass p-5 flex flex-col gap-4 shadow-xl relative z-10">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted flex items-center gap-2 mr-2 shrink-0">
          <Binary size={14} className="text-purple-500" /> Available Gates
        </h2>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 flex-1 min-w-0">
          {AVAILABLE_GATES.map((gate) => {
            const isSelected = selectedGateType === gate;
            return (
              <button
                key={gate}
                type="button"
                draggable
                onDragStart={(e) => onDragStart(e, gate)}
                onClick={() => onSelectGate(gate)}
                className={`shrink-0 flex flex-col items-center gap-1.5 group rounded-xl p-1.5 transition-all ${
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
      </div>

      {selectedGateType && isParameterizedGate(selectedGateType) && (
        <div className="rounded-xl border border-border bg-foreground/[0.03] px-4 py-3 flex flex-wrap items-center gap-4">
          <span className="text-xs font-mono font-bold text-foreground shrink-0">
            {selectedGateType}(θ): {rotationAngle.toFixed(2)} rad (
            {((rotationAngle * 180) / Math.PI).toFixed(0)}°)
          </span>
          <input
            type="range"
            min={-Math.PI * 2}
            max={Math.PI * 2}
            step={0.05}
            value={rotationAngle}
            onChange={(e) => onAngleChange(parseFloat(e.target.value))}
            className="flex-1 min-w-[160px] accent-purple-500 cursor-pointer"
          />
          <div className="flex items-center gap-1.5">
            {ANGLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onAngleChange(preset.value)}
                className="px-2.5 h-7 rounded-md border border-border text-[11px] font-mono font-bold text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
