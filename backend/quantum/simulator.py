from qiskit import QuantumCircuit, transpile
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
    elif gate_type == "CNOT":
        qc.cx(gate["control"], target)
    elif gate_type == "Swap":
        qc.swap(gate["control"], target)
    elif gate_type == "RX":
        qc.rx(gate["angle"], target)
    elif gate_type == "RY":
        qc.ry(gate["angle"], target)
    elif gate_type == "RZ":
        qc.rz(gate["angle"], target)
    else:
        raise ValueError(f"Unsupported gate type: '{gate_type}'.")


def run_circuit(gates, num_qubits=DEFAULT_QUBITS, shots=DEFAULT_SHOTS):
    """
    Build and simulate a quantum circuit.

    Accepts either legacy string gates (["H", "CNOT"]) or structured gate dicts
    with target, optional control, column, and optional angle fields.
    Gates are sorted deterministically by (column, original_index) before execution.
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

    qc.measure_all()

    simulator = Aer.get_backend("qasm_simulator")
    qc_compiled = transpile(qc, simulator)
    job = simulator.run(qc_compiled, shots=shots)
    result = job.result()

    return result.get_counts()
