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
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    num_qubits = data.get("num_qubits", DEFAULT_QUBITS)
    if (
        not isinstance(num_qubits, int)
        or isinstance(num_qubits, bool)
        or num_qubits < MIN_QUBITS
        or num_qubits > MAX_QUBITS
    ):
        return (
            jsonify(
                {
                    "error": f"'num_qubits' must be an integer between {MIN_QUBITS} and {MAX_QUBITS}."
                }
            ),
            400,
        )

    shots = data.get("shots", DEFAULT_SHOTS)
    if (
        not isinstance(shots, int)
        or isinstance(shots, bool)
        or shots < MIN_SHOTS
        or shots > MAX_SHOTS
    ):
        return (
            jsonify(
                {
                    "error": f"'shots' must be an integer between {MIN_SHOTS} and {MAX_SHOTS}."
                }
            ),
            400,
        )

    if "gates" not in data:
        return jsonify({"error": "Missing required field 'gates'."}), 400

    try:
        normalized_gates = normalize_gates(data["gates"], num_qubits)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    result = run_circuit(normalized_gates, num_qubits=num_qubits, shots=shots)
    return jsonify(result)


@app.route("/run-steps", methods=["POST"])
def run_steps():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    num_qubits = data.get("num_qubits", DEFAULT_QUBITS)
    if (
        not isinstance(num_qubits, int)
        or isinstance(num_qubits, bool)
        or num_qubits < MIN_QUBITS
        or num_qubits > MAX_QUBITS
    ):
        return (
            jsonify(
                {
                    "error": f"'num_qubits' must be an integer between {MIN_QUBITS} and {MAX_QUBITS}."
                }
            ),
            400,
        )

    if "gates" not in data:
        return jsonify({"error": "Missing required field 'gates'."}), 400

    try:
        normalized_gates = normalize_gates(data["gates"], num_qubits)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    result = run_circuit_steps(normalized_gates, num_qubits=num_qubits)
    return jsonify(result)


if __name__ == "__main__":
    app.run(port=5001, debug=True)
