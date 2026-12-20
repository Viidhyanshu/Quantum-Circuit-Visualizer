"use client";
import { useState } from "react";
import type { BlochVector } from "@/types/quantum";

interface BlochSphereProps {
  vector: BlochVector;
}

const RADIUS = 72;
const CENTER = 100;

function project(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number
): [number, number] {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  // Rotate around Z axis (yaw), then tilt (pitch)
  const rx = x * cosY - y * sinY;
  const ry = x * sinY + y * cosY;
  const rz = z;

  const px = rx;
  const py = rz * cosP - ry * sinP;
  return [CENTER + px * RADIUS, CENTER - py * RADIUS];
}

export default function BlochSphere({ vector }: BlochSphereProps) {
  const [yaw, setYaw] = useState(-0.65);
  const [pitch, setPitch] = useState(0.45);
  const [dragging, setDragging] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setYaw((prev) => prev + e.movementX * 0.012);
    setPitch((prev) =>
      Math.max(-Math.PI / 2, Math.min(Math.PI / 2, prev + e.movementY * 0.012))
    );
  };

  const equatorPoints = Array.from({ length: 49 }, (_, i) => {
    const theta = (i / 48) * Math.PI * 2;
    const [px, py] = project(Math.cos(theta), Math.sin(theta), 0, yaw, pitch);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");

  const meridianPoints = Array.from({ length: 49 }, (_, i) => {
    const theta = (i / 48) * Math.PI * 2;
    const [px, py] = project(Math.cos(theta), 0, Math.sin(theta), yaw, pitch);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");

  const [xPosX, xPosY] = project(1.15, 0, 0, yaw, pitch);
  const [xNegX, xNegY] = project(-1, 0, 0, yaw, pitch);
  const [yPosX, yPosY] = project(0, 1.15, 0, yaw, pitch);
  const [yNegX, yNegY] = project(0, -1, 0, yaw, pitch);
  const [zPosX, zPosY] = project(0, 0, 1.18, yaw, pitch);
  const [zNegX, zNegY] = project(0, 0, -1.18, yaw, pitch);
  const [tipX, tipY] = project(vector.x, vector.y, vector.z, yaw, pitch);

  return (
    <div className="glass p-4 flex flex-col items-center gap-2 rounded-2xl border border-border">
      <div className="w-full flex items-center justify-between text-xs font-mono">
        <span className="font-bold text-foreground">q[{vector.qubit}]</span>
        <span
          className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${
            vector.mixed
              ? "bg-amber-500/20 text-amber-600 dark:text-amber-300"
              : "bg-teal-500/20 text-teal-600 dark:text-teal-300"
          }`}
        >
          {vector.mixed ? "Mixed / Entangled" : "Pure"}
        </span>
      </div>

      <svg
        viewBox="0 0 200 200"
        className="w-44 h-44 cursor-grab active:cursor-grabbing select-none touch-none"
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        onPointerMove={handlePointerMove}
      >
        {/* Outer sphere */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="currentColor"
          fillOpacity={0.04}
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={1.25}
        />

        {/* Equator & meridian */}
        <polyline
          points={equatorPoints}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.2}
          strokeDasharray="3 3"
          strokeWidth={1}
        />
        <polyline
          points={meridianPoints}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.14}
          strokeWidth={1}
        />

        {/* Axes */}
        <line
          x1={xNegX}
          y1={xNegY}
          x2={xPosX}
          y2={xPosY}
          stroke="currentColor"
          strokeOpacity={0.3}
          strokeWidth={1}
        />
        <line
          x1={yNegX}
          y1={yNegY}
          x2={yPosX}
          y2={yPosY}
          stroke="currentColor"
          strokeOpacity={0.3}
          strokeWidth={1}
        />
        <line
          x1={zNegX}
          y1={zNegY}
          x2={zPosX}
          y2={zPosY}
          stroke="currentColor"
          strokeOpacity={0.3}
          strokeWidth={1}
        />

        {/* Axis labels */}
        <text
          x={xPosX}
          y={xPosY}
          fontSize={10}
          fill="currentColor"
          fillOpacity={0.7}
          textAnchor="middle"
          dominantBaseline="central"
        >
          +X
        </text>
        <text
          x={yPosX}
          y={yPosY}
          fontSize={10}
          fill="currentColor"
          fillOpacity={0.7}
          textAnchor="middle"
          dominantBaseline="central"
        >
          +Y
        </text>
        <text
          x={zPosX}
          y={zPosY}
          fontSize={10}
          fill="currentColor"
          fillOpacity={0.85}
          textAnchor="middle"
          dominantBaseline="central"
        >
          |0⟩
        </text>
        <text
          x={zNegX}
          y={zNegY}
          fontSize={10}
          fill="currentColor"
          fillOpacity={0.85}
          textAnchor="middle"
          dominantBaseline="central"
        >
          |1⟩
        </text>

        {/* Inner radius ring when qubit is mixed / entangled */}
        {vector.mixed && (
          <circle
            cx={CENTER}
            cy={CENTER}
            r={Math.max(4, vector.radius * RADIUS)}
            fill="#f59e0b"
            fillOpacity={0.08}
            stroke="#f59e0b"
            strokeOpacity={0.45}
            strokeDasharray="3 3"
            strokeWidth={1}
          />
        )}

        {/* State vector */}
        <line
          x1={CENTER}
          y1={CENTER}
          x2={tipX}
          y2={tipY}
          stroke={vector.mixed ? "#f59e0b" : "#a855f7"}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle
          cx={tipX}
          cy={tipY}
          r={4.5}
          fill={vector.mixed ? "#f59e0b" : "#2dd4bf"}
          stroke="white"
          strokeWidth={1.2}
        />
      </svg>

      <div className="text-[10px] font-mono text-muted text-center leading-relaxed">
        ({vector.x.toFixed(2)}, {vector.y.toFixed(2)}, {vector.z.toFixed(2)}) · r=
        {vector.radius.toFixed(2)}
        {vector.mixed && (
          <div className="text-amber-600 dark:text-amber-400">
            Vector shrunk inside sphere due to entanglement
          </div>
        )}
      </div>
    </div>
  );
}
