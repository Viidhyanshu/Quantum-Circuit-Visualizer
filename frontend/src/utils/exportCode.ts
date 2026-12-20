import type { Gate } from "@/types/quantum";

function sortGates(gates: Gate[]): Gate[] {
  return [...gates].sort((a, b) => a.column - b.column);
}

export function generateQiskitCode(
  gates: Gate[],
  numQubits: number,
  shots: number
): string {
  const ordered = sortGates(gates);
  const lines: string[] = [
    "from qiskit import QuantumCircuit, transpile",
    "from qiskit_aer import Aer",
    "",
    `qc = QuantumCircuit(${numQubits})`,
  ];

  for (const gate of ordered) {
    const t = gate.target;
    const c = gate.control;
    const angle = (gate.angle ?? 0).toFixed(4);
    switch (gate.type) {
      case "H":
        lines.push(`qc.h(${t})`);
        break;
      case "X":
        lines.push(`qc.x(${t})`);
        break;
      case "Y":
        lines.push(`qc.y(${t})`);
        break;
      case "Z":
        lines.push(`qc.z(${t})`);
        break;
      case "S":
        lines.push(`qc.s(${t})`);
        break;
      case "T":
        lines.push(`qc.t(${t})`);
        break;
      case "I":
        lines.push(`qc.id(${t})`);
        break;
      case "Sdg":
        lines.push(`qc.sdg(${t})`);
        break;
      case "Tdg":
        lines.push(`qc.tdg(${t})`);
        break;
      case "SX":
        lines.push(`qc.sx(${t})`);
        break;
      case "SXdg":
        lines.push(`qc.sxdg(${t})`);
        break;
      case "CNOT":
        lines.push(`qc.cx(${c}, ${t})`);
        break;
      case "Swap":
        lines.push(`qc.swap(${c}, ${t})`);
        break;
      case "CZ":
        lines.push(`qc.cz(${c}, ${t})`);
        break;
      case "CY":
        lines.push(`qc.cy(${c}, ${t})`);
        break;
      case "CH":
        lines.push(`qc.ch(${c}, ${t})`);
        break;
      case "CS":
        lines.push(`qc.cs(${c}, ${t})`);
        break;
      case "CSX":
        lines.push(`qc.csx(${c}, ${t})`);
        break;
      case "DCX":
        lines.push(`qc.dcx(${c}, ${t})`);
        break;
      case "ECR":
        lines.push(`qc.ecr(${c}, ${t})`);
        break;
      case "iSwap":
        lines.push(`qc.iswap(${c}, ${t})`);
        break;
      case "RX":
        lines.push(`qc.rx(${angle}, ${t})`);
        break;
      case "RY":
        lines.push(`qc.ry(${angle}, ${t})`);
        break;
      case "RZ":
        lines.push(`qc.rz(${angle}, ${t})`);
        break;
      case "P":
        lines.push(`qc.p(${angle}, ${t})`);
        break;
    }
  }

  lines.push(
    "",
    "qc.measure_all()",
    "",
    'simulator = Aer.get_backend("qasm_simulator")',
    "compiled = transpile(qc, simulator)",
    `result = simulator.run(compiled, shots=${shots}).result()`,
    "print(result.get_counts())"
  );

  return lines.join("\n");
}

export function generateOpenQasmCode(gates: Gate[], numQubits: number): string {
  const ordered = sortGates(gates);
  const lines: string[] = [
    "OPENQASM 3.0;",
    'include "stdgates.inc";',
    "",
    `qubit[${numQubits}] q;`,
    `bit[${numQubits}] c;`,
    "",
  ];

  for (const gate of ordered) {
    const t = gate.target;
    const c = gate.control;
    const angle = (gate.angle ?? 0).toFixed(4);
    switch (gate.type) {
      case "H":
        lines.push(`h q[${t}];`);
        break;
      case "X":
        lines.push(`x q[${t}];`);
        break;
      case "Y":
        lines.push(`y q[${t}];`);
        break;
      case "Z":
        lines.push(`z q[${t}];`);
        break;
      case "S":
        lines.push(`s q[${t}];`);
        break;
      case "T":
        lines.push(`t q[${t}];`);
        break;
      case "I":
        lines.push(`id q[${t}];`);
        break;
      case "Sdg":
        lines.push(`sdg q[${t}];`);
        break;
      case "Tdg":
        lines.push(`tdg q[${t}];`);
        break;
      case "SX":
        lines.push(`sx q[${t}];`);
        break;
      case "SXdg":
        lines.push(`sxdg q[${t}];`);
        break;
      case "CNOT":
        lines.push(`cx q[${c}], q[${t}];`);
        break;
      case "Swap":
        lines.push(`swap q[${c}], q[${t}];`);
        break;
      case "CZ":
        lines.push(`cz q[${c}], q[${t}];`);
        break;
      case "CY":
        lines.push(`cy q[${c}], q[${t}];`);
        break;
      case "CH":
        lines.push(`ch q[${c}], q[${t}];`);
        break;
      case "CS":
        lines.push(`cs q[${c}], q[${t}];`);
        break;
      case "CSX":
        lines.push(`csx q[${c}], q[${t}];`);
        break;
      case "DCX":
        lines.push(`dcx q[${c}], q[${t}];`);
        break;
      case "ECR":
        lines.push(`ecr q[${c}], q[${t}];`);
        break;
      case "iSwap":
        lines.push(`iswap q[${c}], q[${t}];`);
        break;
      case "RX":
        lines.push(`rx(${angle}) q[${t}];`);
        break;
      case "RY":
        lines.push(`ry(${angle}) q[${t}];`);
        break;
      case "RZ":
        lines.push(`rz(${angle}) q[${t}];`);
        break;
      case "P":
        lines.push(`p(${angle}) q[${t}];`);
        break;
    }
  }

  lines.push("", "c = measure q;");
  return lines.join("\n");
}
