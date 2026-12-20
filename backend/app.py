import qiskit
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from quantum.schema import (
    DEFAULT_QUBITS,
    DEFAULT_SHOTS,
    MAX_QUBITS,
    MAX_SHOTS,
    MIN_QUBITS,
    MIN_SHOTS,
    normalize_gates,
)
from quantum.simulator import run_circuit, run_circuit_steps

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})


def _is_valid_int(value, min_val, max_val):
    return (
        isinstance(value, int)
        and not isinstance(value, bool)
        and min_val <= value <= max_val
    )


def _parse_circuit_request(require_shots=True):
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None, (jsonify({"error": "Request body must be a JSON object."}), 400)

    num_qubits = data.get("num_qubits", DEFAULT_QUBITS)
    if not _is_valid_int(num_qubits, MIN_QUBITS, MAX_QUBITS):
        return None, (
            jsonify(
                {
                    "error": f"'num_qubits' must be an integer between {MIN_QUBITS} and {MAX_QUBITS}."
                }
            ),
            400,
        )

    shots = data.get("shots", DEFAULT_SHOTS)
    if require_shots and not _is_valid_int(shots, MIN_SHOTS, MAX_SHOTS):
        return None, (
            jsonify(
                {
                    "error": f"'shots' must be an integer between {MIN_SHOTS} and {MAX_SHOTS}."
                }
            ),
            400,
        )

    if "gates" not in data:
        return None, (jsonify({"error": "Missing required field 'gates'."}), 400)

    try:
        normalized_gates = normalize_gates(data["gates"], num_qubits)
    except ValueError as exc:
        return None, (jsonify({"error": str(exc)}), 400)

    return (normalized_gates, num_qubits, shots), None


@app.errorhandler(HTTPException)
def handle_http_exception(exc):
    return jsonify({"error": exc.description}), exc.code


@app.errorhandler(Exception)
def handle_unexpected_exception(exc):
    app.logger.exception("Unhandled server error: %s", exc)
    return jsonify({"error": "Internal server error."}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "qiskit_version": qiskit.__version__,
        }
    )


@app.route("/run", methods=["POST"])
def run():
    parsed, error_response = _parse_circuit_request(require_shots=True)
    if error_response:
        return error_response
    normalized_gates, num_qubits, shots = parsed
    return jsonify(run_circuit(normalized_gates, num_qubits=num_qubits, shots=shots))


@app.route("/run-steps", methods=["POST"])
def run_steps():
    parsed, error_response = _parse_circuit_request(require_shots=False)
    if error_response:
        return error_response
    normalized_gates, num_qubits, _ = parsed
    return jsonify(run_circuit_steps(normalized_gates, num_qubits=num_qubits))


if __name__ == "__main__":
    app.run(port=5001, debug=True)
