"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Code2, Copy, X } from "lucide-react";
import type { Gate } from "@/types/quantum";
import {
  generateOpenQasmCode,
  generateQiskitCode,
} from "@/utils/exportCode";

interface CodeExportModalProps {
  open: boolean;
  onClose: () => void;
  gates: Gate[];
  numQubits: number;
  shots: number;
}

export default function CodeExportModal({
  open,
  onClose,
  gates,
  numQubits,
  shots,
}: CodeExportModalProps) {
  const [format, setFormat] = useState<"qiskit" | "qasm">("qiskit");
  const [copied, setCopied] = useState(false);

  const code =
    format === "qiskit"
      ? generateQiskitCode(gates, numQubits, shots)
      : generateOpenQasmCode(gates, numQubits);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass bg-background w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <Code2 size={18} className="text-purple-400" />
                Export Circuit Code
              </div>
              <button
                onClick={onClose}
                aria-label="Close export modal"
                className="p-1.5 rounded-lg hover:bg-foreground/10 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="px-6 pt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormat("qiskit");
                    setCopied(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                    format === "qiskit"
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted hover:text-foreground"
                  }`}
                >
                  Qiskit (Python)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormat("qasm");
                    setCopied(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                    format === "qasm"
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted hover:text-foreground"
                  }`}
                >
                  OpenQASM 3.0
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold border border-border flex items-center gap-1.5 hover:bg-foreground/10 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-teal-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy
                  </>
                )}
              </button>
            </div>

            <div className="p-6 overflow-auto flex-1">
              <pre className="rounded-xl border border-border bg-foreground/[0.04] p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
                <code>{code}</code>
              </pre>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
