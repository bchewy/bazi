"use client";

import { useState } from "react";
import type { BaziReadingV1, Prospect, ProspectIndex } from "@/app/lib/types";

interface ProspectCardsProps {
  reading: BaziReadingV1;
  onClose: () => void;
  onDelete: () => void;
  onCopy: () => void;
}

const PROSPECT_ICONS: Record<ProspectIndex, string> = {
  1: "🎭", // Personality
  2: "💕", // Relationships
  3: "💼", // Career
  4: "💰", // Wealth
  5: "🏃", // Health
  6: "🏠", // Family
  7: "🤝", // Friends
  8: "📚", // Education
  9: "🎨", // Creativity
  10: "✈️", // Travel
  11: "🧘", // Spirituality
  12: "🍀", // Luck
};

const PROSPECT_COLORS: Record<ProspectIndex, string> = {
  1: "from-purple-600 to-indigo-700",
  2: "from-pink-600 to-rose-700",
  3: "from-blue-600 to-cyan-700",
  4: "from-yellow-600 to-amber-700",
  5: "from-green-600 to-emerald-700",
  6: "from-orange-600 to-red-700",
  7: "from-teal-600 to-cyan-700",
  8: "from-indigo-600 to-violet-700",
  9: "from-fuchsia-600 to-pink-700",
  10: "from-sky-600 to-blue-700",
  11: "from-violet-600 to-purple-700",
  12: "from-lime-600 to-green-700",
};

function RatingBar({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className={`h-2 w-3 rounded-sm ${
            i < rating ? "bg-amber-400" : "bg-zinc-700"
          }`}
        />
      ))}
    </div>
  );
}

function ProspectCard({ prospect, isRevealed, onReveal }: { prospect: Prospect; isRevealed: boolean; onReveal: () => void }) {
  const icon = PROSPECT_ICONS[prospect.idx];
  const gradient = PROSPECT_COLORS[prospect.idx];

  if (!isRevealed) {
    return (
      <button
        onClick={onReveal}
        className={`group relative h-48 rounded-2xl bg-gradient-to-br ${gradient} p-0.5 transition-all hover:scale-105 hover:shadow-xl hover:shadow-black/30`}
      >
        <div className="flex h-full w-full flex-col items-center justify-center rounded-[14px] bg-zinc-950/80 backdrop-blur-sm">
          <span className="text-4xl mb-2 group-hover:animate-bounce">{icon}</span>
          <span className="text-zinc-300 font-medium">{prospect.title}</span>
          <span className="text-zinc-500 text-xs mt-1">Tap to reveal</span>
        </div>
      </button>
    );
  }

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-0.5`}>
      <div className="h-full rounded-[14px] bg-zinc-950/90 p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{icon}</span>
            <h3 className="font-semibold text-white">{prospect.title}</h3>
          </div>
          <RatingBar rating={prospect.rating} />
        </div>

        <p className="text-zinc-300 text-sm leading-relaxed">{prospect.summary}</p>

        {prospect.details.length > 0 && (
          <ul className="text-zinc-400 text-xs space-y-1">
            {prospect.details.slice(0, 3).map((d, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-500">•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-green-500">Do</span>
            <ul className="text-zinc-400 text-xs mt-1">
              {prospect.advice.do.slice(0, 2).map((a, i) => (
                <li key={i}>+ {a}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-red-400">Avoid</span>
            <ul className="text-zinc-400 text-xs mt-1">
              {prospect.advice.avoid.slice(0, 2).map((a, i) => (
                <li key={i}>- {a}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProspectCards({ reading, onClose, onDelete, onCopy }: ProspectCardsProps) {
  const [revealed, setRevealed] = useState<Set<ProspectIndex>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const revealCard = (idx: ProspectIndex) => {
    setRevealed((prev) => new Set([...prev, idx]));
  };

  const revealAll = () => {
    setShowAll(true);
    setRevealed(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as ProspectIndex[]));
  };

  const { pillars, overall } = reading;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Header with pillars */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-amber-100">Your BaZi Reading</h1>
        <p className="text-zinc-400">
          {reading.input.birthDate} at {reading.input.birthTime} ({reading.input.timezone})
        </p>

        {/* Four Pillars */}
        <div className="flex justify-center gap-4 flex-wrap">
          {[
            { label: "Year 年柱", value: pillars.year },
            { label: "Month 月柱", value: pillars.month },
            { label: "Day 日柱", value: pillars.day },
            { label: "Hour 时柱", value: pillars.hour },
          ].map((p) => (
            <div
              key={p.label}
              className="px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-center"
            >
              <div className="text-xs text-zinc-500 mb-1">{p.label}</div>
              <div className="text-lg font-semibold text-amber-200">{p.value}</div>
            </div>
          ))}
        </div>

        <p className="text-zinc-600 text-xs italic">{pillars.confidenceNote}</p>
      </div>

      {/* Overall archetype */}
      <div className="p-6 bg-gradient-to-r from-amber-900/20 to-orange-900/20 border border-amber-800/30 rounded-2xl text-center space-y-4">
        <div className="text-4xl">✨</div>
        <h2 className="text-2xl font-bold text-amber-100">{overall.archetype}</h2>
        <p className="text-amber-200/80 text-lg italic">"{overall.oneLineFortune}"</p>
        <div className="flex justify-center gap-8 flex-wrap text-sm">
          <div>
            <div className="text-zinc-400 text-xs mb-1">Strengths</div>
            <div className="flex flex-wrap gap-2 justify-center">
              {overall.strengths.map((s, i) => (
                <span key={i} className="px-2 py-1 bg-green-900/30 text-green-300 rounded-full text-xs">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="text-zinc-400 text-xs mb-1">Growth Edges</div>
            <div className="flex flex-wrap gap-2 justify-center">
              {overall.growthEdges.map((g, i) => (
                <span key={i} className="px-2 py-1 bg-amber-900/30 text-amber-300 rounded-full text-xs">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prospect Cards Grid */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-zinc-200">12 Prospects</h2>
          {!showAll && (
            <button
              onClick={revealAll}
              className="text-sm text-amber-500 hover:text-amber-400"
            >
              Reveal All
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {reading.prospects.map((prospect) => (
            <ProspectCard
              key={prospect.idx}
              prospect={prospect}
              isRevealed={showAll || revealed.has(prospect.idx)}
              onReveal={() => revealCard(prospect.idx)}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4 pt-4 border-t border-zinc-800">
        <button
          onClick={onCopy}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-sm transition-colors"
        >
          📋 Copy JSON
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-medium rounded-xl text-sm transition-colors"
        >
          ✨ New Reading
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 bg-zinc-800 hover:bg-red-900 text-zinc-400 hover:text-red-300 rounded-xl text-sm transition-colors"
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

