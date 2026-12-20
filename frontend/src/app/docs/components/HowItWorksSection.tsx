import { Cpu, Layers } from "lucide-react";

const WORKFLOW_STEPS = [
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
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="flex flex-col gap-6 scroll-mt-8">
      <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
        <Layers size={20} className="text-purple-400" /> How the Web App Works
      </h2>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {WORKFLOW_STEPS.map((card) => (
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
  );
}
