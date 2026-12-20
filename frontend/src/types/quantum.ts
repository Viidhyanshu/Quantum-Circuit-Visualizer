export type SingleQubitGateType =
  | "H"
  | "X"
  | "Y"
  | "Z"
  | "S"
  | "T"
  | "I"
  | "Sdg"
  | "Tdg"
  | "SX"
  | "SXdg";

export type TwoQubitGateType =
  | "CNOT"
  | "Swap"
  | "CZ"
  | "CY"
  | "CH"
  | "CS"
  | "CSX"
  | "DCX"
  | "ECR"
  | "iSwap";

export type ParameterizedGateType = "RX" | "RY" | "RZ" | "P";

export type GateType =
  | SingleQubitGateType
  | TwoQubitGateType
  | ParameterizedGateType;

export interface Gate {
  id: string;
  type: GateType;
  target: number;
  control?: number;
  column: number;
  angle?: number;
}

export type MeasurementCounts = Record<string, number>;

export interface StatevectorEntry {
  state: string;
  real: number;
  imag: number;
  magnitude: number;
  probability: number;
  phase: number;
}

export interface BlochVector {
  qubit: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  mixed: boolean;
}

export interface SimulationRequest {
  num_qubits: number;
  shots: number;
  gates: Gate[];
}

export interface SimulationResponse {
  counts: MeasurementCounts;
  statevector: StatevectorEntry[];
  bloch_vectors: BlochVector[];
}

export interface SimulationStep {
  column: number;
  label: string;
  statevector: StatevectorEntry[];
  bloch_vectors: BlochVector[];
}

export type SimulationResult = MeasurementCounts;
