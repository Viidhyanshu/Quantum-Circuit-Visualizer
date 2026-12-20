import type { Gate, GateType } from "@/types/quantum";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
export const STORAGE_KEY = "qcv_saved_circuit_v1";

export const MIN_QUBITS = 1;
export const MAX_QUBITS = 5;
export const MIN_COLUMNS = 6;
export const SHOT_OPTIONS = [1, 100, 1024, 4096];

export const AVAILABLE_GATES: GateType[] = [
  "H",
  "X",
  "Y",
  "Z",
  "S",
  "T",
  "I",
  "Sdg",
  "Tdg",
  "SX",
  "SXdg",
  "CNOT",
  "CZ",
  "CY",
  "CH",
  "CS",
  "CSX",
  "DCX",
  "ECR",
  "Swap",
  "iSwap",
  "RX",
  "RY",
  "RZ",
  "P",
];

export const ANGLE_PRESETS = [
  { label: "-π/2", value: -Math.PI / 2 },
  { label: "π/4", value: Math.PI / 4 },
  { label: "π/2", value: Math.PI / 2 },
  { label: "π", value: Math.PI },
];

export interface PersistedCircuit {
  numQubits: number;
  shots: number;
  gates: Gate[];
}

export function isTwoQubitGate(type: GateType): boolean {
  return (
    type === "CNOT" ||
    type === "Swap" ||
    type === "CZ" ||
    type === "CY" ||
    type === "CH" ||
    type === "CS" ||
    type === "CSX" ||
    type === "DCX" ||
    type === "ECR" ||
    type === "iSwap"
  );
}

export function isParameterizedGate(type: GateType): boolean {
  return type === "RX" || type === "RY" || type === "RZ" || type === "P";
}

export function createGateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `gate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function encodeCircuitState(state: PersistedCircuit): string {
  const payload = JSON.stringify(state);
  return btoa(unescape(encodeURIComponent(payload)));
}

export function parsePersistedCircuit(raw: string): PersistedCircuit | null {
  const parsed = JSON.parse(raw);
  if (
    !parsed ||
    typeof parsed.numQubits !== "number" ||
    parsed.numQubits < MIN_QUBITS ||
    parsed.numQubits > MAX_QUBITS ||
    !Array.isArray(parsed.gates)
  ) {
    return null;
  }

  return {
    numQubits: parsed.numQubits,
    shots:
      typeof parsed.shots === "number" && SHOT_OPTIONS.includes(parsed.shots)
        ? parsed.shots
        : 1024,
    gates: parsed.gates.map((g: Gate) => ({
      ...g,
      id: typeof g.id === "string" ? g.id : createGateId(),
    })),
  };
}
