import { Calculator } from "lucide-react";

export default function CalculationsSection() {
  return (
    <section id="calculations" className="flex flex-col gap-6 scroll-mt-8">
      <h2 className="text-xl font-bold text-foreground flex items-center gap-2.5">
        <Calculator size={20} className="text-teal-400" /> How Calculations Are
        Performed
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
            qubits via <code className="text-foreground">partial_trace</code> to
            obtain its reduced density matrix <code>ρ</code>, then computes{" "}
            <code>x = ⟨X⟩</code>, <code>y = ⟨Y⟩</code>, <code>z = ⟨Z⟩</code>.
            Pure qubits sit on the surface (<code>r = 1</code>), while entangled
            qubits shrink inside the sphere (<code>r &lt; 1</code>).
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
            converges to the exact Born-rule probabilities <code>|α|²</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
