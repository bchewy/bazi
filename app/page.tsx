"use client";

import { useState, useEffect, useCallback } from "react";
import { BaziWizard } from "@/app/components/BaziWizard";
import { ProspectCards } from "@/app/components/ProspectCards";
import { HistoryDrawer } from "@/app/components/HistoryDrawer";
import {
  loadReadings,
  saveReading,
  deleteReading,
  exportReadingsAsJson,
  copyReadingToClipboard,
} from "@/app/lib/baziStorage";
import type { BaziReadingV1 } from "@/app/lib/types";

type AppView = "wizard" | "results";

export default function Home() {
  const [view, setView] = useState<AppView>("wizard");
  const [currentReading, setCurrentReading] = useState<BaziReadingV1 | null>(null);
  const [readings, setReadings] = useState<BaziReadingV1[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load readings from localStorage on mount
  useEffect(() => {
    setReadings(loadReadings());
  }, []);

  const handleReadingComplete = useCallback((reading: BaziReadingV1) => {
    setCurrentReading(reading);
    saveReading(reading);
    setReadings(loadReadings());
    setView("results");
  }, []);

  const handleNewReading = useCallback(() => {
    setCurrentReading(null);
    setView("wizard");
  }, []);

  const handleSelectFromHistory = useCallback((reading: BaziReadingV1) => {
    setCurrentReading(reading);
    setView("results");
    setHistoryOpen(false);
  }, []);

  const handleDeleteReading = useCallback(() => {
    if (!currentReading) return;
    if (!confirm("Delete this reading? This cannot be undone.")) return;

    deleteReading(currentReading.createdAt);
    setReadings(loadReadings());
    setCurrentReading(null);
    setView("wizard");
  }, [currentReading]);

  const handleCopyReading = useCallback(async () => {
    if (!currentReading) return;
    await copyReadingToClipboard(currentReading);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [currentReading]);

  const handleExportAll = useCallback(() => {
    const json = exportReadingsAsJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bazi-readings-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-30 backdrop-blur-md bg-zinc-950/80 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={handleNewReading}
            className="flex items-center gap-2 text-amber-100 hover:text-amber-50 transition-colors"
          >
            <span className="text-2xl">🔮</span>
            <span className="font-bold text-lg tracking-tight">BaZi</span>
            <span className="text-zinc-500 font-light">八字</span>
          </button>

          <button
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-200 text-sm transition-colors"
          >
            <span>📜</span>
            <span>History</span>
            {readings.length > 0 && (
              <span className="px-1.5 py-0.5 bg-amber-600 text-black text-xs font-medium rounded-full">
                {readings.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="pt-20 pb-12 px-4">
        {view === "wizard" && (
          <div className="max-w-md mx-auto py-12">
            {/* Hero */}
            <div className="text-center mb-12 space-y-4">
              <div className="text-6xl mb-4">🔮</div>
              <h1 className="text-4xl font-bold text-amber-100 tracking-tight">
                BaZi Reading
              </h1>
              <p className="text-zinc-400 max-w-sm mx-auto">
                Discover your Four Pillars of Destiny and explore insights across
                12 life prospects based on ancient Chinese astrology.
              </p>
            </div>

            <BaziWizard onComplete={handleReadingComplete} />
          </div>
        )}

        {view === "results" && currentReading && (
          <div className="py-8">
            <ProspectCards
              reading={currentReading}
              onClose={handleNewReading}
              onDelete={handleDeleteReading}
              onCopy={handleCopyReading}
            />
          </div>
        )}
      </main>

      {/* Toast for copy */}
      {copied && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 bg-green-900 text-green-100 rounded-xl text-sm shadow-lg z-50 animate-pulse">
          ✓ Copied to clipboard
        </div>
      )}

      {/* History drawer */}
      <HistoryDrawer
        readings={readings}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleSelectFromHistory}
        onExportAll={handleExportAll}
      />

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-3 text-center text-zinc-600 text-xs bg-zinc-950/80 backdrop-blur-sm border-t border-zinc-800/50">
        For entertainment only • Powered by GPT-5.2 • 八字命理
      </footer>
    </div>
  );
}
