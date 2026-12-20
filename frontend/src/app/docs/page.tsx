import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { PRESET_CIRCUITS } from "@/data/presets";
import { GATE_DOCS } from "@/data/gateDocs";
import HowItWorksSection from "./components/HowItWorksSection";
import CalculationsSection from "./components/CalculationsSection";
import PresetsSection from "./components/PresetsSection";
import GatesSection from "./components/GatesSection";

const NAV_ITEMS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#calculations", label: "Calculations" },
  { href: "#presets", label: `Presets (${PRESET_CIRCUITS.length})` },
  { href: "#gates", label: `Available Gates (${GATE_DOCS.length})` },
];

export default function DocsPage() {
  return (
    <main className="min-h-screen p-8 lg:p-12 max-w-6xl mx-auto flex flex-col gap-12">
      <header className="flex flex-col gap-5 border-b border-border pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-muted hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft size={14} /> Back to Circuit Editor
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <BookOpen className="text-black" size={22} />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Project{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
              Documentation
            </span>
          </h1>
        </div>
        <p className="text-muted text-sm md:text-base max-w-3xl leading-relaxed">
          Complete guide to how the Quantum Circuit Visualizer works under the
          hood, how every calculation is performed using Qiskit, and what each
          built-in preset and quantum gate does.
        </p>

        <nav className="flex flex-wrap gap-2 pt-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-lg border border-border text-xs font-mono font-bold text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <HowItWorksSection />
      <CalculationsSection />
      <PresetsSection />
      <GatesSection />

      <footer className="mt-auto py-8 border-t border-border flex items-center justify-between text-muted text-sm">
        <p>&copy; 2026 Quantum Circuit Visualizer.</p>
        <Link href="/" className="hover:text-foreground transition-colors">
          Open Simulator
        </Link>
      </footer>
    </main>
  );
}
