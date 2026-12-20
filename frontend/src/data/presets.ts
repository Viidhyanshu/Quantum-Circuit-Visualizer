import type { Gate } from "@/types/quantum";

export interface PresetCircuit {
  id: string;
  name: string;
  numQubits: number;
  description: string;
  gates: Omit<Gate, "id">[];
}

export const PRESET_CIRCUITS: PresetCircuit[] = [
  {
    id: "bell-phi-plus",
    name: "Bell State (Φ⁺)",
    numQubits: 2,
    description:
      "Creates the maximally entangled state (|00⟩ + |11⟩) / √2. Measuring both qubits always produces correlated outcomes (00 or 11, ~50% each).",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "CNOT", control: 0, target: 1, column: 1 },
    ],
  },
  {
    id: "ghz-3",
    name: "GHZ State (3q)",
    numQubits: 3,
    description:
      "Three-qubit entanglement (|000⟩ + |111⟩) / √2. All three qubits collapse to either all 0s or all 1s with equal probability.",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "CNOT", control: 0, target: 1, column: 1 },
      { type: "CNOT", control: 1, target: 2, column: 2 },
    ],
  },
  {
    id: "superdense-coding",
    name: "Superdense Coding",
    numQubits: 2,
    description:
      "Encodes 2 classical bits ('11') into a single qubit using a shared Bell pair and decodes it back via CNOT + H, deterministically yielding |11⟩.",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "CNOT", control: 0, target: 1, column: 1 },
      { type: "Z", target: 0, column: 2 },
      { type: "X", target: 0, column: 3 },
      { type: "CNOT", control: 0, target: 1, column: 4 },
      { type: "H", target: 0, column: 5 },
    ],
  },
  {
    id: "quantum-teleportation",
    name: "Quantum Teleportation",
    numQubits: 3,
    description:
      "Prepares q[0] in |1⟩ and teleports its state to q[2] using an entangled Bell pair on q[1]–q[2] and coherent correction gates.",
    gates: [
      { type: "X", target: 0, column: 0 },
      { type: "H", target: 1, column: 0 },
      { type: "CNOT", control: 1, target: 2, column: 1 },
      { type: "CNOT", control: 0, target: 1, column: 2 },
      { type: "H", target: 0, column: 3 },
      { type: "CNOT", control: 1, target: 2, column: 4 },
      { type: "H", target: 2, column: 5 },
      { type: "CNOT", control: 0, target: 2, column: 6 },
      { type: "H", target: 2, column: 7 },
    ],
  },
  {
    id: "deutsch-jozsa",
    name: "Deutsch–Jozsa (Balanced)",
    numQubits: 3,
    description:
      "Demonstrates quantum parallelism with a balanced oracle. The input qubits (q[0], q[1]) interfere constructively onto a non-zero state in a single query.",
    gates: [
      { type: "X", target: 2, column: 0 },
      { type: "H", target: 0, column: 1 },
      { type: "H", target: 1, column: 1 },
      { type: "H", target: 2, column: 1 },
      { type: "CNOT", control: 0, target: 2, column: 2 },
      { type: "CNOT", control: 1, target: 2, column: 3 },
      { type: "H", target: 0, column: 4 },
      { type: "H", target: 1, column: 4 },
    ],
  },
  {
    id: "bell-psi-minus",
    name: "Bell State (Ψ⁻)",
    numQubits: 2,
    description:
      "Creates the singlet state (|01⟩ − |10⟩) / √2. Both qubits are always anti-correlated (one is 0 whenever the other is 1).",
    gates: [
      { type: "X", target: 1, column: 0 },
      { type: "H", target: 0, column: 1 },
      { type: "Z", target: 0, column: 2 },
      { type: "CNOT", control: 0, target: 1, column: 3 },
    ],
  },
  {
    id: "uniform-superposition-3q",
    name: "Superposition (3q)",
    numQubits: 3,
    description:
      "Applies Hadamard to all 3 qubits, creating an equal superposition across all 8 basis states (|000⟩ through |111⟩, 12.5% each).",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "H", target: 1, column: 0 },
      { type: "H", target: 2, column: 0 },
    ],
  },
  {
    id: "grover-2q",
    name: "Grover's Search (|11⟩)",
    numQubits: 2,
    description:
      "Classic 2-qubit Grover algorithm. The oracle marks |11⟩ and the diffusion operator amplifies it to 100% probability in one step.",
    gates: [
      // Equal superposition
      { type: "H", target: 0, column: 0 },
      { type: "H", target: 1, column: 0 },
      // Oracle (CZ marking |11>)
      { type: "H", target: 1, column: 1 },
      { type: "CNOT", control: 0, target: 1, column: 2 },
      { type: "H", target: 1, column: 3 },
      // Diffusion operator
      { type: "H", target: 0, column: 4 },
      { type: "H", target: 1, column: 4 },
      { type: "X", target: 0, column: 5 },
      { type: "X", target: 1, column: 5 },
      { type: "H", target: 1, column: 6 },
      { type: "CNOT", control: 0, target: 1, column: 7 },
      { type: "H", target: 1, column: 8 },
      { type: "X", target: 0, column: 9 },
      { type: "X", target: 1, column: 9 },
      { type: "H", target: 0, column: 10 },
      { type: "H", target: 1, column: 10 },
    ],
  },
  {
    id: "phase-kickback",
    name: "Phase Kickback",
    numQubits: 2,
    description:
      "Shows how a CNOT acting on a target in |−⟩ kicks a −1 phase back onto the control qubit, flipping q[0] from |0⟩ to |1⟩ after the final H.",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "X", target: 1, column: 0 },
      { type: "H", target: 1, column: 1 },
      { type: "CNOT", control: 0, target: 1, column: 2 },
      { type: "H", target: 0, column: 3 },
      { type: "H", target: 1, column: 3 },
    ],
  },
  {
    id: "swap-demo",
    name: "Swap Demo",
    numQubits: 2,
    description:
      "Flips q[0] to |1⟩ and swaps it with q[1], moving the excitation cleanly to q[1] (measured as |10⟩).",
    gates: [
      { type: "X", target: 0, column: 0 },
      { type: "Swap", control: 0, target: 1, column: 1 },
    ],
  },
  {
    id: "bell-phi-minus",
    name: "Bell State (Φ⁻)",
    numQubits: 2,
    description:
      "Creates the phase-flipped Bell pair (|00⟩ − |11⟩) / √2. Counts match Φ⁺ (50/50 |00⟩ and |11⟩), while the Statevector tab reveals the −1 phase on |11⟩.",
    gates: [
      { type: "X", target: 0, column: 0 },
      { type: "H", target: 0, column: 1 },
      { type: "CNOT", control: 0, target: 1, column: 2 },
    ],
  },
  {
    id: "bernstein-vazirani",
    name: "Bernstein–Vazirani (101)",
    numQubits: 4,
    description:
      "Recovers the hidden 3-bit string s = 101 in a single oracle query. Measuring the input qubits (q[0]–q[2]) always yields 101.",
    gates: [
      { type: "X", target: 3, column: 0 },
      { type: "H", target: 0, column: 1 },
      { type: "H", target: 1, column: 1 },
      { type: "H", target: 2, column: 1 },
      { type: "H", target: 3, column: 1 },
      { type: "CNOT", control: 0, target: 3, column: 2 },
      { type: "CNOT", control: 2, target: 3, column: 3 },
      { type: "H", target: 0, column: 4 },
      { type: "H", target: 1, column: 4 },
      { type: "H", target: 2, column: 4 },
    ],
  },
  {
    id: "iswap-entangler",
    name: "iSwap Entangler",
    numQubits: 2,
    description:
      "Uses the iSwap gate on |+0⟩ to swap amplitudes with a relative +i phase, demonstrating imaginary amplitudes in the Statevector tab.",
    gates: [
      { type: "H", target: 0, column: 0 },
      { type: "iSwap", control: 0, target: 1, column: 1 },
    ],
  },
];
