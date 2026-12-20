"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";

interface CircuitGateProps {
  type: string;
  angle?: number;
  onRemove?: () => void;
}

const gateStyles: Record<string, string> = {
  H: "bg-purple-500/10 border-purple-500/40 text-purple-700",
  X: "bg-blue-500/10 border-blue-500/40 text-blue-700",
  Y: "bg-green-500/10 border-green-500/40 text-green-700",
  Z: "bg-teal-500/10 border-teal-500/40 text-teal-700",
  I: "bg-zinc-500/10 border-zinc-500/40 text-zinc-700",
  S: "bg-amber-500/10 border-amber-500/40 text-amber-700",
  T: "bg-orange-500/10 border-orange-500/40 text-orange-700",
  Sdg: "bg-amber-600/10 border-amber-600/40 text-amber-800",
  Tdg: "bg-orange-600/10 border-orange-600/40 text-orange-800",
  SX: "bg-fuchsia-500/10 border-fuchsia-500/40 text-fuchsia-700",
  SXdg: "bg-fuchsia-600/10 border-fuchsia-600/40 text-fuchsia-800",
  Swap: "bg-indigo-500/10 border-indigo-500/40 text-indigo-700",
  iSwap: "bg-violet-500/10 border-violet-500/40 text-violet-700",
  DCX: "bg-slate-500/10 border-slate-500/40 text-slate-700",
  ECR: "bg-stone-500/10 border-stone-500/40 text-stone-700",
  CNOT: "bg-rose-500/10 border-rose-500/40 text-rose-700",
  CZ: "bg-pink-500/10 border-pink-500/40 text-pink-700",
  CY: "bg-lime-500/10 border-lime-500/40 text-lime-700",
  CH: "bg-red-500/10 border-red-500/40 text-red-700",
  CS: "bg-amber-500/10 border-amber-500/40 text-amber-700",
  CSX: "bg-purple-600/10 border-purple-600/40 text-purple-800",
  RX: "bg-cyan-500/10 border-cyan-500/40 text-cyan-700",
  RY: "bg-emerald-500/10 border-emerald-500/40 text-emerald-700",
  RZ: "bg-sky-500/10 border-sky-500/40 text-sky-700",
  P: "bg-yellow-500/10 border-yellow-500/40 text-yellow-700",
};

function formatAngle(rad: number): string {
  const ratio = rad / Math.PI;
  if (Math.abs(ratio) < 0.01) return "0";
  if (Math.abs(ratio - 1) < 0.01) return "π";
  if (Math.abs(ratio + 1) < 0.01) return "-π";
  if (Math.abs(ratio - 0.5) < 0.01) return "π/2";
  if (Math.abs(ratio + 0.5) < 0.01) return "-π/2";
  if (Math.abs(ratio - 0.25) < 0.01) return "π/4";
  if (Math.abs(ratio + 0.25) < 0.01) return "-π/4";
  return rad.toFixed(2);
}

export default function CircuitGate({
  type,
  angle,
  onRemove,
}: CircuitGateProps) {
  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      whileHover={{ scale: 1.05, y: -2 }}
      className={`relative group w-12 h-12 flex flex-col items-center justify-center border-2 rounded-lg font-bold text-sm backdrop-blur-md cursor-pointer transition-all ${gateStyles[type] || "bg-muted/10 border-muted/50 text-muted"}`}
    >
      <span className={angle !== undefined ? "text-xs leading-none" : ""}>
        {type}
      </span>
      {angle !== undefined && (
        <span className="text-[9px] font-mono opacity-80 leading-tight mt-0.5">
          {formatAngle(angle)}
        </span>
      )}

      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Remove ${type} gate`}
          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X size={12} className="text-white" />
        </button>
      )}

      <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-foreground/5 pointer-events-none" />
    </motion.div>
  );
}
