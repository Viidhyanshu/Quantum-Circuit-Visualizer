import math

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import Pauli, Statevector, partial_trace
from qiskit_aer import Aer

from quantum.schema import (
    DEFAULT_QUBITS,
    DEFAULT_SHOTS,
    normalize_gates,
)


def _apply_gate(qc, gate):
    gate_type = gate["type"]
    target = gate["target"]

    if gate_type == "H":
        qc.h(target)
    elif gate_type == "X":
        qc.x(target)
    elif gate_type == "Y":
        qc.y(target)
    elif gate_type == "Z":
        qc.z(target)
    elif gate_type == "S":
        qc.s(target)
    elif gate_type == "T":
        qc.t(target)
    elif gate_type == "I":
        qc.id(target)
    elif gate_type == "Sdg":
        qc.sdg(target)
    elif gate_type == "Tdg":
        qc.tdg(target)
    elif gate_type == "SX":
        qc.sx(target)
    elif gate_type == "SXdg":
        qc.sxdg(target)
    elif gate_type == "CNOT":
        qc.cx(gate["control"], target)
    elif gate_type == "Swap":
        qc.swap(gate["control"], target)
    elif gate_type == "CZ":
        qc.cz(gate["control"], target)
    elif gate_type == "CY":
        qc.cy(gate["control"], target)
    elif gate_type == "CH":
        qc.ch(gate["control"], target)
    elif gate_type == "CS":
        qc.cs(gate["control"], target)
    elif gate_type == "CSX":
        qc.csx(gate["control"], target)
    elif gate_type == "DCX":
        qc.dcx(gate["control"], target)
    elif gate_type == "ECR":
        qc.ecr(gate["control"], target)
    elif gate_type == "iSwap":
        qc.iswap(gate["control"], target)
    elif gate_type == "RX":
        qc.rx(gate["angle"], target)
    elif gate_type == "RY":
        qc.ry(gate["angle"], target)
    elif gate_type == "RZ":
        qc.rz(gate["angle"], target)
    elif gate_type == "P":
        qc.p(gate["angle"], target)
    else:
        raise ValueError(f"Unsupported gate type: '{gate_type}'.")


def _serialize_statevector(sv, num_qubits):
    entries = []
    for idx, amp in enumerate(sv.data):
        real = float(np.real(amp))
        imag = float(np.imag(amp))
        magnitude = float(abs(amp))
        probability = float(magnitude * magnitude)
        phase_rad = float(math.atan2(imag, real)) if magnitude > 1e-12 else 0.0
        entries.append(
            {
                "state": format(idx, f"0{num_qubits}b"),
                "real": round(real, 6),
                "imag": round(imag, 6),
                "magnitude": round(magnitude, 6),
                "probability": round(probability, 6),
                "phase": round(phase_rad, 6),
            }
        )
    return entries


def _compute_bloch_vectors(sv, num_qubits):
    pauli_x = Pauli("X")
    pauli_y = Pauli("Y")
    pauli_z = Pauli("Z")
    vectors = []

    for qubit in range(num_qubits):
        if num_qubits == 1:
            x = float(np.real(sv.expectation_value(pauli_x)))
            y = float(np.real(sv.expectation_value(pauli_y)))
            z = float(np.real(sv.expectation_value(pauli_z)))
        else:
            traced_out = [i for i in range(num_qubits) if i != qubit]
            rho = partial_trace(sv, traced_out)
            x = float(np.real(rho.expectation_value(pauli_x)))
            y = float(np.real(rho.expectation_value(pauli_y)))
            z = float(np.real(rho.expectation_value(pauli_z)))

        radius = math.sqrt(x * x + y * y + z * z)
        vectors.append(
            {
                "qubit": qubit,
                "x": round(x, 6),
                "y": round(y, 6),
                "z": round(z, 6),
                "radius": round(radius, 6),
                "mixed": radius < 0.99,
            }
        )
    return vectors


def run_circuit(gates, num_qubits=DEFAULT_QUBITS, shots=DEFAULT_SHOTS):
    """
    Build and simulate a quantum circuit.

    Returns measurement counts along with the exact statevector amplitudes/phases
    and reduced density matrix Bloch vectors for each qubit.
    """
    normalized_gates = normalize_gates(gates, num_qubits)
    sorted_gates = [
        gate
        for _, gate in sorted(
            enumerate(normalized_gates),
            key=lambda item: (item[1]["column"], item[0]),
        )
    ]

    qc = QuantumCircuit(num_qubits)
    for gate in sorted_gates:
        _apply_gate(qc, gate)

    sv = Statevector.from_instruction(qc)
    statevector_data = _serialize_statevector(sv, num_qubits)
    bloch_vectors = _compute_bloch_vectors(sv, num_qubits)

    qc_measured = qc.copy()
    qc_measured.measure_all()

    simulator = Aer.get_backend("qasm_simulator")
    qc_compiled = transpile(qc_measured, simulator)
    job = simulator.run(qc_compiled, shots=shots)
    result = job.result()

    return {
        "counts": result.get_counts(),
        "statevector": statevector_data,
        "bloch_vectors": bloch_vectors,
    }


def run_circuit_steps(gates, num_qubits=DEFAULT_QUBITS):
    """
    Simulate a circuit column by column and return intermediate states.

    Step -1 represents the initial |0...0> state before any gates run.
    Subsequent entries correspond to the state after each active column in order.
    """
    normalized_gates = normalize_gates(gates, num_qubits)
    sorted_gates = [
        gate
        for _, gate in sorted(
            enumerate(normalized_gates),
            key=lambda item: (item[1]["column"], item[0]),
        )
    ]

    qc = QuantumCircuit(num_qubits)
    initial_sv = Statevector.from_instruction(qc)
    steps = [
        {
            "column": -1,
            "label": "Initial",
            "statevector": _serialize_statevector(initial_sv, num_qubits),
            "bloch_vectors": _compute_bloch_vectors(initial_sv, num_qubits),
        }
    ]

    columns = sorted({g["column"] for g in sorted_gates})
    for col in columns:
        for gate in sorted_gates:
            if gate["column"] == col:
                _apply_gate(qc, gate)
        sv = Statevector.from_instruction(qc)
        steps.append(
            {
                "column": col,
                "label": f"t{col}",
                "statevector": _serialize_statevector(sv, num_qubits),
                "bloch_vectors": _compute_bloch_vectors(sv, num_qubits),
            }
        )

    return {"steps": steps}
