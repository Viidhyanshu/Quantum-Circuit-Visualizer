# Quantum Circuit Visualizer

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind--CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![Qiskit](https://img.shields.io/badge/Qiskit-Aer-6929C4?style=for-the-badge&logo=qiskit)
![Flask](https://img.shields.io/badge/Flask-API-000000?style=for-the-badge&logo=flask)

An interactive multi-qubit quantum circuit builder and simulator powered by **Next.js** and **Qiskit**. Design circuits with up to 5 qubits, step through state evolution column by column, inspect complex amplitudes and Bloch spheres, and export runnable Qiskit or OpenQASM 3.0 code.

---

## Features

- **Multi-Qubit Circuit Editor (1–5 Qubits)**: Stacked horizontal layout with `+`/`−` qubit controls, aligned time-step columns (`t0`, `t1`, …), and vertical connectors for two-qubit gates.
- **Click-to-Place & Drag-and-Drop**: Select a gate and click any `(qubit, column)` slot (with a two-click control → target picker for two-qubit gates), or drag gates from the palette and move placed gates between slots.
- **25 Supported Quantum Gates**: Single-qubit, two-qubit controlled/entangling gates, and parameterized rotation/phase gates with an angle slider (`−2π` to `2π`) and quick presets (`-π/2`, `π/4`, `π/2`, `π`).
- **12 Built-In Presets**: One-click templates including Bell states, GHZ, Grover's Search, Quantum Teleportation, Superdense Coding, Deutsch–Jozsa, and Bernstein–Vazirani, each with a toggleable description banner.
- **Three Result Views**:
  - **Probabilities**: Lexicographically sorted measurement histogram across configurable shot counts (`1`, `100`, `1024`, `4096`).
  - **Statevector**: Exact complex amplitudes (`a + bi`), probability bars, and phase angles computed before measurement.
  - **Bloch Spheres**: Interactive drag-to-rotate SVG Bloch spheres per qubit via reduced density matrices (entangled qubits automatically shrink inside the sphere with `r < 1`).
- **Step-by-Step Playback**: `Prev`, `Play/Pause`, `Next`, and a column scrubber highlight the active column on the circuit grid and animate results step by step.
- **Code Export**: Export the active circuit as runnable **Python (Qiskit)** or **OpenQASM 3.0** with one-click copy.
- **Auto-Save**: Circuits persist automatically in `localStorage`.

---

## Screenshots

### Grover's Search (`|11⟩`) — 2 Qubits, 16 Gates
Oracle marks `|11⟩` and the diffusion operator amplifies it to **100%** probability in a single iteration.

![Grover's Search circuit and measurement probabilities](docs/screenshots/grover-probabilities.png)

### Bernstein–Vazirani (`s = 101`) — 4 Qubits, 10 Gates
Recovers the hidden bitstring `101` on `q[0]–q[2]` in a single oracle query (`|0101⟩` and `|1101⟩`, 50% each with ancilla `q[3]` in `|−⟩`).

#### Measurement Probabilities
![Bernstein-Vazirani measurement probabilities](docs/screenshots/bv-probabilities.png)

#### Statevector Amplitudes & Phase
![Bernstein-Vazirani statevector table](docs/screenshots/bv-statevector.png)

#### Interactive Bloch Spheres
![Bernstein-Vazirani Bloch spheres](docs/screenshots/bv-bloch-spheres.png)

---

## Project Architecture

```text
.
├── shared/
│   └── gate_schema.json         # Shared JSON schema for circuit requests
├── backend/
│   ├── app.py                   # Flask API (/health, /run, /run-steps) + validation
│   ├── requirements.txt
│   └── quantum/
│       ├── schema.py            # Gate definitions and request normalization
│       └── simulator.py         # Qiskit simulation, statevector, Bloch vectors, steps
└── frontend/
    ├── package.json
    └── src/
        ├── types/
        │   └── quantum.ts       # TypeScript types for gates and simulation results
        ├── data/
        │   └── presets.ts       # 12 preset quantum circuits
        ├── utils/
        │   ├── circuit.ts       # Shared constants, gate checks, persistence helpers
        │   └── exportCode.ts    # Qiskit & OpenQASM 3.0 code generators
        └── app/
            ├── page.tsx         # Main application orchestration
            └── components/
                ├── Navbar.tsx
                ├── PresetBar.tsx
                ├── GatePalette.tsx
                ├── CircuitGate.tsx
                ├── CircuitGrid.tsx
                ├── ResultsPanel.tsx
                ├── ResultChart.tsx
                ├── StatevectorTable.tsx
                ├── BlochSphere.tsx
                └── CodeExportModal.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js 20+** (v18 minimum)
- **Python 3.10+** (v3.11+ recommended for Qiskit)

### 1. Start the Backend (`http://localhost:5001`)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 2. Start the Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Environment Variables (Frontend)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5001` | Base URL for the Flask backend API |

---

## API Reference

### `GET /health`
Returns server status and the installed Qiskit version.

```json
{
  "status": "ok",
  "qiskit_version": "2.2.3"
}
```

### `POST /run`
Simulates a circuit and returns measurement counts, exact statevector amplitudes/phases, and per-qubit Bloch vectors.

Request body:
```json
{
  "num_qubits": 2,
  "shots": 1024,
  "gates": [
    { "id": "g1", "type": "H", "target": 0, "column": 0 },
    { "id": "g2", "type": "CNOT", "control": 0, "target": 1, "column": 1 }
  ]
}
```

Response (`200 OK`):
```json
{
  "counts": { "00": 512, "11": 512 },
  "statevector": [
    { "state": "00", "real": 0.707107, "imag": 0.0, "magnitude": 0.707107, "probability": 0.5, "phase": 0.0 },
    ...
  ],
  "bloch_vectors": [
    { "qubit": 0, "x": 0.0, "y": 0.0, "z": 0.0, "radius": 0.0, "mixed": true },
    { "qubit": 1, "x": 0.0, "y": 0.0, "z": 0.0, "radius": 0.0, "mixed": true }
  ]
}
```

### `POST /run-steps`
Simulates the circuit column by column and returns the initial state plus the statevector and Bloch vectors after each active column.

> Legacy string-array payloads (e.g. `{ "gates": ["H", "CNOT"] }`) are still accepted by both `/run` and `/run-steps`. Invalid requests return structured `400` JSON errors.

---

## Supported Gates (25)

| Category | Gates |
| :--- | :--- |
| **Single-Qubit** | `H`, `X`, `Y`, `Z`, `S`, `T`, `I`, `Sdg`, `Tdg`, `SX`, `SXdg` |
| **Two-Qubit** | `CNOT`, `CZ`, `CY`, `CH`, `CS`, `CSX`, `DCX`, `ECR`, `Swap`, `iSwap` |
| **Parameterized** | `RX(θ)`, `RY(θ)`, `RZ(θ)`, `P(θ)` |

---

## Built-In Presets (12)

- **Bell State (`Φ⁺`)** — `(|00⟩ + |11⟩) / √2`
- **Bell State (`Φ⁻`)** — `(|00⟩ − |11⟩) / √2`
- **Bell State (`Ψ⁻`)** — `(|01⟩ − |10⟩) / √2`
- **GHZ State (3q)** — `(|000⟩ + |111⟩) / √2`
- **Superposition (3q)** — uniform superposition across 8 basis states
- **Superdense Coding** — encodes 2 classical bits in 1 qubit
- **Quantum Teleportation** — teleports `|1⟩` across a Bell pair
- **Deutsch–Jozsa (Balanced)** — balanced oracle interference
- **Bernstein–Vazirani (101)** — recovers hidden bitstring `101` in one query
- **Grover's Search (`|11⟩`)** — amplifies `|11⟩` to 100% in one iteration
- **Phase Kickback** — CNOT phase kickback onto control qubit
- **iSwap Entangler** — demonstrates imaginary (`+i`) amplitudes

---

## Built With

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide React
- **Backend**: Flask, Flask-CORS, Qiskit, Qiskit Aer, NumPy
