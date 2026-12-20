import type { GateType } from "@/types/quantum";

export interface GateDoc {
  type: GateType;
  name: string;
  category: "Single-Qubit" | "Two-Qubit" | "Parameterized";
  qiskit: string;
  action: string;
  matrix?: string;
}

export const GATE_DOCS: GateDoc[] = [
  // Single-Qubit (11)
  {
    type: "H",
    name: "Hadamard",
    category: "Single-Qubit",
    qiskit: "qc.h(q)",
    action: "Creates equal superposition: maps |0⟩ → (|0⟩+|1⟩)/√2 and |1⟩ → (|0⟩−|1⟩)/√2.",
    matrix: "1/√2 [[1, 1], [1, -1]]",
  },
  {
    type: "X",
    name: "Pauli-X (NOT)",
    category: "Single-Qubit",
    qiskit: "qc.x(q)",
    action: "Quantum bit flip (180° rotation around the X-axis): swaps |0⟩ and |1⟩.",
    matrix: "[[0, 1], [1, 0]]",
  },
  {
    type: "Y",
    name: "Pauli-Y",
    category: "Single-Qubit",
    qiskit: "qc.y(q)",
    action: "Combined bit and phase flip (180° rotation around the Y-axis): |0⟩ → i|1⟩, |1⟩ → −i|0⟩.",
    matrix: "[[0, -i], [i, 0]]",
  },
  {
    type: "Z",
    name: "Pauli-Z",
    category: "Single-Qubit",
    qiskit: "qc.z(q)",
    action: "Phase flip (180° rotation around the Z-axis): leaves |0⟩ unchanged and maps |1⟩ → −|1⟩.",
    matrix: "[[1, 0], [0, -1]]",
  },
  {
    type: "S",
    name: "S Gate (Phase √Z)",
    category: "Single-Qubit",
    qiskit: "qc.s(q)",
    action: "Adds a +90° (+π/2) phase shift to |1⟩: maps |1⟩ → i|1⟩.",
    matrix: "[[1, 0], [0, i]]",
  },
  {
    type: "T",
    name: "T Gate (π/8 Gate)",
    category: "Single-Qubit",
    qiskit: "qc.t(q)",
    action: "Adds a +45° (+π/4) phase shift to |1⟩. Essential for universal quantum computation.",
    matrix: "[[1, 0], [0, e^(iπ/4)]]",
  },
  {
    type: "I",
    name: "Identity",
    category: "Single-Qubit",
    qiskit: "qc.id(q)",
    action: "Leaves the qubit state completely unchanged (no-op / time delay placeholder).",
    matrix: "[[1, 0], [0, 1]]",
  },
  {
    type: "Sdg",
    name: "S-Dagger (S†)",
    category: "Single-Qubit",
    qiskit: "qc.sdg(q)",
    action: "Inverse of S: adds a −90° (−π/2) phase shift to |1⟩ (maps |1⟩ → −i|1⟩).",
    matrix: "[[1, 0], [0, -i]]",
  },
  {
    type: "Tdg",
    name: "T-Dagger (T†)",
    category: "Single-Qubit",
    qiskit: "qc.tdg(q)",
    action: "Inverse of T: adds a −45° (−π/4) phase shift to |1⟩.",
    matrix: "[[1, 0], [0, e^(-iπ/4)]]",
  },
  {
    type: "SX",
    name: "√X Gate (Sqrt-X)",
    category: "Single-Qubit",
    qiskit: "qc.sx(q)",
    action: "90° rotation around the X-axis. Applying SX twice equals a Pauli-X gate. Native on IBM hardware.",
    matrix: "1/2 [[1+i, 1-i], [1-i, 1+i]]",
  },
  {
    type: "SXdg",
    name: "√X-Dagger (SX†)",
    category: "Single-Qubit",
    qiskit: "qc.sxdg(q)",
    action: "Inverse of SX (−90° rotation around the X-axis). Applying SX then SXdg returns Identity.",
    matrix: "1/2 [[1-i, 1+i], [1+i, 1-i]]",
  },

  // Two-Qubit (10)
  {
    type: "CNOT",
    name: "Controlled-NOT (CX)",
    category: "Two-Qubit",
    qiskit: "qc.cx(c, t)",
    action: "Flips the target qubit if and only if the control qubit is |1⟩. Primary gate for creating entanglement.",
  },
  {
    type: "CZ",
    name: "Controlled-Z",
    category: "Two-Qubit",
    qiskit: "qc.cz(c, t)",
    action: "Applies a −1 phase flip solely to the |11⟩ state. Symmetric between control and target.",
  },
  {
    type: "CY",
    name: "Controlled-Y",
    category: "Two-Qubit",
    qiskit: "qc.cy(c, t)",
    action: "Applies a Pauli-Y gate to the target qubit when the control qubit is |1⟩.",
  },
  {
    type: "CH",
    name: "Controlled-Hadamard",
    category: "Two-Qubit",
    qiskit: "qc.ch(c, t)",
    action: "Applies a Hadamard gate to the target qubit when the control qubit is |1⟩.",
  },
  {
    type: "CS",
    name: "Controlled-S",
    category: "Two-Qubit",
    qiskit: "qc.cs(c, t)",
    action: "Applies a +i (+π/2) phase shift solely to the |11⟩ basis state.",
  },
  {
    type: "CSX",
    name: "Controlled-√X",
    category: "Two-Qubit",
    qiskit: "qc.csx(c, t)",
    action: "Applies the SX (√X) gate to the target qubit when the control qubit is |1⟩.",
  },
  {
    type: "DCX",
    name: "Double-CNOT",
    category: "Two-Qubit",
    qiskit: "qc.dcx(a, b)",
    action: "Two back-to-back CNOT gates in opposite directions: CX(a, b) followed by CX(b, a).",
  },
  {
    type: "ECR",
    name: "Echoed Cross-Resonance",
    category: "Two-Qubit",
    qiskit: "qc.ecr(c, t)",
    action: "Maximally entangling native two-qubit gate used on modern IBM Heron/Eagle quantum processors.",
  },
  {
    type: "Swap",
    name: "SWAP",
    category: "Two-Qubit",
    qiskit: "qc.swap(a, b)",
    action: "Exchanges the quantum states of two qubits: |01⟩ ↔ |10⟩.",
  },
  {
    type: "iSwap",
    name: "iSWAP",
    category: "Two-Qubit",
    qiskit: "qc.iswap(a, b)",
    action: "Swaps |01⟩ and |10⟩ while multiplying both swapped amplitudes by +i. Native on superconducting hardware.",
  },

  // Parameterized (4)
  {
    type: "RX",
    name: "Rotation-X",
    category: "Parameterized",
    qiskit: "qc.rx(θ, q)",
    action: "Rotates the qubit state by angle θ radians around the X-axis of the Bloch sphere.",
    matrix: "[[cos(θ/2), -i sin(θ/2)], [-i sin(θ/2), cos(θ/2)]]",
  },
  {
    type: "RY",
    name: "Rotation-Y",
    category: "Parameterized",
    qiskit: "qc.ry(θ, q)",
    action: "Rotates the qubit state by angle θ radians around the Y-axis of the Bloch sphere.",
    matrix: "[[cos(θ/2), -sin(θ/2)], [sin(θ/2), cos(θ/2)]]",
  },
  {
    type: "RZ",
    name: "Rotation-Z",
    category: "Parameterized",
    qiskit: "qc.rz(θ, q)",
    action: "Rotates the qubit state by angle θ radians around the Z-axis (changes relative phase).",
    matrix: "[[e^(-iθ/2), 0], [0, e^(iθ/2)]]",
  },
  {
    type: "P",
    name: "Phase Gate",
    category: "Parameterized",
    qiskit: "qc.p(θ, q)",
    action: "Leaves |0⟩ unchanged and multiplies |1⟩ by e^(iθ). Generalizes Z (π), S (π/2), and T (π/4).",
    matrix: "[[1, 0], [0, e^(iθ)]]",
  },
];
