SINGLE_QUBIT_GATES = {"H", "X", "Y", "Z", "S", "T", "I", "Sdg", "Tdg", "SX", "SXdg"}
TWO_QUBIT_GATES = {"CNOT", "Swap", "CZ", "CY", "CH", "CS", "CSX", "DCX", "ECR", "iSwap"}
PARAMETERIZED_GATES = {"RX", "RY", "RZ", "P"}
ALL_GATES = SINGLE_QUBIT_GATES | TWO_QUBIT_GATES | PARAMETERIZED_GATES

MIN_QUBITS = 1
MAX_QUBITS = 5
DEFAULT_QUBITS = 2

MIN_SHOTS = 1
MAX_SHOTS = 100000
DEFAULT_SHOTS = 1024


def normalize_gates(raw_gates, num_qubits):
    """
    Validate and normalize a list of gates into structured dicts.

    Supports both:
    - Legacy format: ["H", "CNOT", ...]
    - Structured format:
      {
        "id": "optional-string",
        "type": "H" | "X" | ... | "CNOT" | "Swap" | "RX" | "RY" | "RZ",
        "target": 0,
        "control": 0,   # required for CNOT and Swap
        "column": 0,    # optional time-step index
        "angle": 1.57   # required for RX, RY, RZ
      }
    """
    if not isinstance(raw_gates, list):
        raise ValueError("'gates' must be a list.")

    normalized = []
    for idx, gate in enumerate(raw_gates):
        if isinstance(gate, str):
            gate_type = gate
            if gate_type not in ALL_GATES:
                raise ValueError(f"Gate at index {idx} has unknown type '{gate_type}'.")
            if gate_type in PARAMETERIZED_GATES:
                raise ValueError(
                    f"Gate '{gate_type}' at index {idx} requires an 'angle' value."
                )
            entry = {
                "id": f"legacy-{idx}",
                "type": gate_type,
                "target": 1 if gate_type in TWO_QUBIT_GATES and num_qubits > 1 else 0,
                "column": idx,
            }
            if gate_type in TWO_QUBIT_GATES:
                if num_qubits < 2:
                    raise ValueError(
                        f"Two-qubit gate '{gate_type}' requires at least 2 qubits."
                    )
                entry["control"] = 0
            normalized.append(entry)
            continue

        if not isinstance(gate, dict):
            raise ValueError(f"Gate at index {idx} must be a string or an object.")

        gate_type = gate.get("type")
        if not isinstance(gate_type, str) or gate_type not in ALL_GATES:
            raise ValueError(f"Gate at index {idx} has unknown type '{gate_type}'.")

        target = gate.get("target")
        if not isinstance(target, int) or isinstance(target, bool):
            raise ValueError(f"Gate '{gate_type}' at index {idx} must have an integer 'target'.")
        if target < 0 or target >= num_qubits:
            raise ValueError(
                f"Gate '{gate_type}' target {target} is out of range for {num_qubits} qubits."
            )

        column = gate.get("column", idx)
        if not isinstance(column, int) or isinstance(column, bool) or column < 0:
            raise ValueError(
                f"Gate '{gate_type}' at index {idx} must have a non-negative integer 'column'."
            )

        gate_id = gate.get("id", f"gate-{idx}")
        if not isinstance(gate_id, str):
            raise ValueError(f"Gate '{gate_type}' at index {idx} must have a string 'id'.")

        entry = {
            "id": gate_id,
            "type": gate_type,
            "target": target,
            "column": column,
        }

        if gate_type in TWO_QUBIT_GATES:
            if num_qubits < 2:
                raise ValueError(
                    f"Two-qubit gate '{gate_type}' requires at least 2 qubits."
                )
            control = gate.get("control")
            if not isinstance(control, int) or isinstance(control, bool):
                raise ValueError(
                    f"Gate '{gate_type}' at index {idx} must have an integer 'control'."
                )
            if control < 0 or control >= num_qubits:
                raise ValueError(
                    f"Gate '{gate_type}' control {control} is out of range for {num_qubits} qubits."
                )
            if control == target:
                raise ValueError(
                    f"Gate '{gate_type}' at index {idx} cannot have control equal to target ({target})."
                )
            entry["control"] = control

        if gate_type in PARAMETERIZED_GATES:
            angle = gate.get("angle")
            if not isinstance(angle, (int, float)) or isinstance(angle, bool):
                raise ValueError(
                    f"Gate '{gate_type}' at index {idx} must have a numeric 'angle'."
                )
            entry["angle"] = float(angle)

        normalized.append(entry)

    return normalized
