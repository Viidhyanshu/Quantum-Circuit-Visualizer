"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { PRESET_CIRCUITS, type PresetCircuit } from "@/data/presets";

interface PresetBarProps {
  activePreset: PresetCircuit | null;
  onSelect: (preset: PresetCircuit) => void;
  onDismiss: () => void;
}

export default function PresetBar({
  activePreset,
  onSelect,
  onDismiss,
}: PresetBarProps) {
  return (
    <section className="glass p-5 flex flex-col gap-3 relative z-10">
      <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-muted flex items-center gap-2 shrink-0 sm:pt-1.5">
          <Sparkles size={14} className="text-purple-400" /> Presets
        </span>
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {PRESET_CIRCUITS.map((preset) => {
            const isActive = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => (isActive ? onDismiss() : onSelect(preset))}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all inline-flex items-center gap-1.5 ${
                  isActive
                    ? "bg-purple-500/20 border-purple-500/60 text-foreground"
                    : "border-border text-muted hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                {preset.name}
                {isActive && <X size={13} className="shrink-0 opacity-80" />}
              </button>
            );
          })}
        </div>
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
                onClick={onDismiss}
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
  );
}
