export type SingleQubitGateType =
  | "H"
  | "X"
  | "Y"
  | "Z"
  | "S"
  | "T"
  | "I"
  | "Sdg"
  | "Tdg";

export type TwoQubitGateType = "CNOT" | "Swap";

export type ParameterizedGateType = "RX" | "RY" | "RZ";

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

export interface SimulationRequest {
  num_qubits: number;
  shots: number;
  gates: Gate[];
}

export type SimulationResult = MeasurementCounts;
