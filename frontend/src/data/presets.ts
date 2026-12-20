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
];
