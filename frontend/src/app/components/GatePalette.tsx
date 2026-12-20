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
              onDragStart={(e) => onDragStart(e, gate)}
              onClick={() => onSelectGate(gate)}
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
              {rotationAngle.toFixed(2)} rad (
              {((rotationAngle * 180) / Math.PI).toFixed(0)}°)
            </span>
          </div>
          <input
            type="range"
            min={-Math.PI * 2}
            max={Math.PI * 2}
            step={0.05}
            value={rotationAngle}
            onChange={(e) => onAngleChange(parseFloat(e.target.value))}
            className="w-full accent-purple-500 cursor-pointer"
          />
          <div className="grid grid-cols-4 gap-1.5">
            {ANGLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onAngleChange(preset.value)}
                className="h-7 rounded-md border border-border text-[11px] font-mono font-bold text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
