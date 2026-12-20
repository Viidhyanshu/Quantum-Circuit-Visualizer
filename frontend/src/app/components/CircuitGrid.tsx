"use client";
import type { DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, MousePointerClick, Plus } from "lucide-react";
import type { Gate, GateType } from "@/types/quantum";
import { MAX_QUBITS, MIN_QUBITS, isTwoQubitGate } from "@/utils/circuit";
import CircuitGate from "./CircuitGate";

// Layout metrics used to draw exact vertical connector lines for 2-qubit gates
const ROW_HEIGHT = 56; // h-14
const ROW_GAP = 20; // gap-5
const LABEL_OFFSET = 60; // w-12 (48) + gap-3 (12)
const COL_WIDTH = 64; // w-16
const COL_GAP = 12; // gap-3

export interface PendingTwoQubit {
  type: GateType;
  control: number;
  column: number;
}

interface CircuitGridProps {
  numQubits: number;
  numColumns: number;
  gates: Gate[];
  selectedGateType: GateType | null;
  pendingTwoQubit: PendingTwoQubit | null;
  highlightedColumn: number | null;
  dragOverCell: string | null;
  onUpdateQubits: (delta: number) => void;
  onCancelPlacement: () => void;
  onCellClick: (qubit: number, col: number) => void;
  onCellDragOver: (e: DragEvent, cellKey: string) => void;
  onCellDragLeave: (cellKey: string) => void;
  onCellDrop: (e: DragEvent, qubit: number, col: number) => void;
  onGateDragStart: (e: DragEvent, gate: Gate) => void;
  onRemoveGate: (id: string) => void;
}

export default function CircuitGrid({
  numQubits,
  numColumns,
  gates,
  selectedGateType,
  pendingTwoQubit,
  highlightedColumn,
  dragOverCell,
  onUpdateQubits,
  onCancelPlacement,
  onCellClick,
  onCellDragOver,
  onCellDragLeave,
  onCellDrop,
  onGateDragStart,
  onRemoveGate,
}: CircuitGridProps) {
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
              onClick={() => onUpdateQubits(-1)}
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
              onClick={() => onUpdateQubits(1)}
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
            onClick={onCancelPlacement}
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
            {gates.map((gate) => {
              if (!isTwoQubitGate(gate.type) || gate.control === undefined) {
                return null;
              }
              const topRow = Math.min(gate.control, gate.target);
              const bottomRow = Math.max(gate.control, gate.target);
              const topY = topRow * (ROW_HEIGHT + ROW_GAP) + ROW_HEIGHT / 2;
              const height = (bottomRow - topRow) * (ROW_HEIGHT + ROW_GAP);
              const leftX =
                LABEL_OFFSET + gate.column * (COL_WIDTH + COL_GAP) + COL_WIDTH / 2;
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

            {qubitIndices.map((qubit) => (
              <div key={qubit} className="relative flex items-center gap-3 h-14">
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
                      onClick={() => onCellClick(qubit, col)}
                      onDragOver={(e) => onCellDragOver(e, cellKey)}
                      onDragLeave={() => onCellDragLeave(cellKey)}
                      onDrop={(e) => onCellDrop(e, qubit, col)}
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
                            onDragStart={(e) => onGateDragStart(e, targetGate)}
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
                              onRemove={() => onRemoveGate(targetGate.id)}
                            />
                          </div>
                        ) : controlGate ? (
                          <motion.button
                            key={`ctrl-${controlGate.id}`}
                            draggable
                            onDragStart={(e) =>
                              onGateDragStart(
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
                              onRemoveGate(controlGate.id);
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
  );
}
