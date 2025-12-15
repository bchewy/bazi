"use client";

import type { BaziReadingV1 } from "@/app/lib/types";

interface HistoryDrawerProps {
  readings: BaziReadingV1[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (reading: BaziReadingV1) => void;
  onExportAll: () => void;
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

export function HistoryDrawer({
  readings,
  isOpen,
  onClose,
  onSelect,
  onExportAll,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-zinc-950 border-l border-zinc-800 z-50 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-100">Reading History</h2>
          <button
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {readings.length === 0 ? (
            <div className="p-8 text-center text-zinc-500">
              <span className="text-4xl block mb-3">📜</span>
              <p>No readings yet.</p>
              <p className="text-sm mt-1">Cast your first reading to get started!</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {readings.map((reading) => (
                <button
                  key={reading.createdAt}
                  onClick={() => onSelect(reading)}
                  className="w-full p-4 text-left hover:bg-zinc-900 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-amber-200">
                        {reading.overall.archetype}
                      </div>
                      <div className="text-sm text-zinc-400 mt-0.5">
                        {reading.input.birthDate} • {reading.input.birthTime}
                      </div>
                      <div className="text-xs text-zinc-600 mt-1">
                        {formatDate(reading.createdAt)}
                      </div>
                    </div>
                    <div className="text-2xl">→</div>
                  </div>
                  <div className="mt-2 flex gap-1 flex-wrap">
                    {reading.pillars.year && (
                      <span className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400">
                        {reading.pillars.year.split(" ")[0]}
                      </span>
                    )}
                    {reading.pillars.month && (
                      <span className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400">
                        {reading.pillars.month.split(" ")[0]}
                      </span>
                    )}
                    {reading.pillars.day && (
                      <span className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400">
                        {reading.pillars.day.split(" ")[0]}
                      </span>
                    )}
                    {reading.pillars.hour && (
                      <span className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400">
                        {reading.pillars.hour.split(" ")[0]}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {readings.length > 0 && (
          <div className="p-4 border-t border-zinc-800">
            <button
              onClick={onExportAll}
              className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-sm transition-colors"
            >
              📥 Export All as JSON
            </button>
          </div>
        )}
      </div>
    </>
  );
}

