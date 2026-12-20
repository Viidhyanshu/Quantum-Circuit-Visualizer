import Link from "next/link";
import {
  ArrowLeft,
  Binary,
  BookOpen,
  Calculator,
  Cpu,
  Layers,
  Sparkles,
} from "lucide-react";
import { PRESET_CIRCUITS } from "@/data/presets";
import { GATE_DOCS } from "@/data/gateDocs";
import CircuitGate from "@/app/components/CircuitGate";

const CATEGORIES = ["Single-Qubit", "Two-Qubit", "Parameterized"] as const;

export default function DocsPage() {
  return (
    <main className="min-h-screen p-8 lg:p-12 max-w-6xl mx-auto flex flex-col gap-12">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-border pb-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft size={14} /> Back to Circuit Editor
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <BookOpen className="text-black" size={22} />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Project{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
              Documentation
            </span>
          </h1>
        </div>
        <p className="text-muted text-sm md:text-base max-w-3xl leading-relaxed">
          Complete guide to how the Quantum Circuit Visualizer works under the
          hood, how every calculation is performed using Qiskit, and what each
          built-in preset and quantum gate does.
        </p>

        <nav className="flex flex-wrap gap-2 pt-1">
          {[
            { href: "#how-it-works", label: "How It Works" },
            { href: "#calculations", label: "Calculations" },
            { href: "#presets", label: `Presets (${PRESET_CIRCUITS.length})` },
            { href: "#gates", label: `Available Gates (${GATE_DOCS.length})` },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-lg border border-border text-xs font-mono font-bold text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {/* Section 1: How the Web App Works */}
      <section id="how-it-works" className="flex flex-col gap-6 scroll-mt-8">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
          <Layers size={20} className="text-purple-400" /> How the Web App Works
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: "1",
              title: "Build Circuit",
              body: "Place gates onto 1–5 qubit wires (q[0]…q[N−1]) across time-step columns (t0, t1, …) via click-to-place, drag-and-drop, or one-click presets.",
            },
            {
              step: "2",
              title: "API Request",
              body: "Clicking Execute Circuit sends POST /run and POST /run-steps to the Flask backend with num_qubits, shots, and the structured gates list.",
            },
            {
              step: "3",
              title: "Qiskit Simulation",
              body: "The backend validates inputs, sorts gates by column, builds a QuantumCircuit, computes exact Statevector + Bloch vectors, and samples measurement shots.",
            },
            {
              step: "4",
              title: "Visualize & Export",
              body: "Inspect Probabilities, Statevector amplitudes/phases, and interactive Bloch Spheres. Scrub columns with playback controls or export Qiskit / OpenQASM 3.0 code.",
            },
          ].map((card) => (
            <div
              key={card.step}
              className="glass p-5 rounded-2xl flex flex-col gap-2"
            >
              <span className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-500 font-mono font-bold text-xs flex items-center justify-center">
                {card.step}
              </span>
              <h3 className="font-bold text-sm text-foreground">{card.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="glass p-6 rounded-2xl flex flex-col gap-3 text-sm text-muted leading-relaxed">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Cpu size={16} className="text-teal-400" /> Backend Endpoints
          </h3>
          <ul className="space-y-1.5 font-mono text-xs">
            <li>
              <strong className="text-foreground">GET /health</strong> — returns
              server status and installed Qiskit version.
            </li>
            <li>
              <strong className="text-foreground">POST /run</strong> — validates{" "}
              <code>num_qubits</code> (1–5), <code>shots</code> (1–100,000), and{" "}
              <code>gates</code>; returns <code>counts</code>,{" "}
              <code>statevector</code>, and <code>bloch_vectors</code>.
            </li>
            <li>
              <strong className="text-foreground">POST /run-steps</strong> —
              simulates the circuit column by column and returns the initial{" "}
              <code>|0…0⟩</code> state plus intermediate states after each active
              column for playback.
            </li>
          </ul>
        </div>
      </section>

      {/* Section 2: How Calculations Are Done */}
      <section id="calculations" className="flex flex-col gap-6 scroll-mt-8">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
          <Calculator size={20} className="text-teal-400" /> How Calculations
          Are Performed
        </h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass p-6 rounded-2xl flex flex-col gap-2">
            <h3 className="font-bold text-sm text-foreground">
              1. Deterministic Column Execution
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Every gate is normalized and sorted by{" "}
              <code className="text-foreground">(column, original_index)</code>{" "}
              before being applied to <code>QuantumCircuit(num_qubits)</code>.
              Gates placed in the same column act at the same time step.
            </p>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col gap-2">
            <h3 className="font-bold text-sm text-foreground">
              2. Bitstring Ordering (Little-Endian)
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Qiskit uses little-endian bit ordering:{" "}
              <code className="text-foreground">q[0]</code> is the{" "}
              <strong>rightmost</strong> bit. For a 2-qubit state{" "}
              <code className="text-foreground">|q1 q0⟩</code>, flipping only{" "}
              <code>q[0]</code> yields <code>|01⟩</code>, while flipping only{" "}
              <code>q[1]</code> yields <code>|10⟩</code>.
            </p>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col gap-2">
            <h3 className="font-bold text-sm text-foreground">
              3. Statevector, Probability &amp; Phase
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Before adding measurements, the simulator computes{" "}
              <code className="text-foreground">
                Statevector.from_instruction(qc)
              </code>
              . For each basis amplitude <code>α = a + bi</code>:
              <br />• Magnitude: <code>|α| = √(a² + b²)</code>
              <br />• Probability: <code>P = |α|²</code>
              <br />• Phase: <code>φ = atan2(b, a)</code> (in radians &amp;
              degrees)
            </p>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col gap-2">
            <h3 className="font-bold text-sm text-foreground">
              4. Bloch Spheres &amp; Entanglement
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              For each qubit <code>k</code>, the backend traces out all other
              qubits via <code className="text-foreground">partial_trace</code>{" "}
              to obtain its reduced density matrix <code>ρ</code>, then computes{" "}
              <code>x = ⟨X⟩</code>, <code>y = ⟨Y⟩</code>, <code>z = ⟨Z⟩</code>.
              Pure qubits sit on the surface (<code>r = 1</code>), while
              entangled qubits shrink inside the sphere (<code>r &lt; 1</code>).
            </p>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col gap-2 md:col-span-2">
            <h3 className="font-bold text-sm text-foreground">
              5. Measurement Sampling (Shots)
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              After copying the circuit and appending{" "}
              <code className="text-foreground">qc.measure_all()</code>, the
              circuit is transpiled for Qiskit Aer&apos;s{" "}
              <code className="text-foreground">qasm_simulator</code> and run{" "}
              <strong>N shots</strong> (1, 100, 1024, or 4096). With 1 shot you
              see a single probabilistic collapse; with more shots the histogram
              converges to the exact Born-rule probabilities{" "}
              <code>|α|²</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Presets */}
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

      {/* Section 4: Available Gates */}
      <section id="gates" className="flex flex-col gap-6 scroll-mt-8">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
          <Binary size={20} className="text-purple-500" /> Available Gates (
          {GATE_DOCS.length})
        </h2>

        {CATEGORIES.map((category) => {
          const gates = GATE_DOCS.filter((g) => g.category === category);
          return (
            <div key={category} className="flex flex-col gap-3">
              <h3 className="text-xs font-bold font-mono uppercase tracking-[0.2em] text-muted">
                {category} ({gates.length})
              </h3>
              <div className="grid md:grid-cols-2 gap-3">
                {gates.map((gate) => (
                  <div
                    key={gate.type}
                    className="glass p-4 rounded-2xl flex items-start gap-4"
                  >
                    <div className="shrink-0">
                      <CircuitGate type={gate.type} />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-foreground">
                          {gate.name}
                        </span>
                        <code className="text-[11px] font-mono text-teal-600 dark:text-teal-400">
                          {gate.qiskit}
                        </code>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        {gate.action}
                      </p>
                      {gate.matrix && (
                        <code className="text-[10px] font-mono text-muted/80 mt-0.5 break-all">
                          U = {gate.matrix}
                        </code>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <footer className="mt-auto py-8 border-t border-border flex items-center justify-between text-muted text-sm">
        <p>&copy; 2026 Quantum Circuit Visualizer.</p>
        <Link href="/" className="hover:text-foreground transition-colors">
          Open Simulator
        </Link>
      </footer>
    </main>
  );
}
