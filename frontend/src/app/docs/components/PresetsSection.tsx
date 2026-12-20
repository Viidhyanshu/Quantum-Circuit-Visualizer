import { Sparkles } from "lucide-react";
import { PRESET_CIRCUITS } from "@/data/presets";

export default function PresetsSection() {
  return (
    <section id="presets" className="flex flex-col gap-6 scroll-mt-8">
      <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
        <Sparkles size={20} className="text-purple-400" /> Built-In Presets (
        {PRESET_CIRCUITS.length})
      </h2>

      <div className="grid md:grid-cols-2 gap-4">
        {PRESET_CIRCUITS.map((preset) => (
          <div
            key={preset.id}
            className="glass p-5 rounded-2xl flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold font-mono text-sm text-foreground">
                {preset.name}
              </h3>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted px-2 py-0.5 rounded-full border border-border">
                {preset.numQubits} qubits · {preset.gates.length} gates
              </span>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              {preset.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
