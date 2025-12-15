"use client";

import { useState, useEffect } from "react";
import type { BaziApiRequest, BaziReadingV1, ModelId } from "@/app/lib/types";
import { AVAILABLE_MODELS } from "@/app/lib/types";

interface BaziWizardProps {
  onComplete: (reading: BaziReadingV1) => void;
  onCancel?: () => void;
}

type WizardStep = "year" | "date" | "time" | "loading";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 125 }, (_, i) => CURRENT_YEAR - i);
const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function BaziWizard({ onComplete, onCancel }: BaziWizardProps) {
  const [step, setStep] = useState<WizardStep>("year");
  const [birthYear, setBirthYear] = useState<number>(1990);
  const [birthMonth, setBirthMonth] = useState<number>(1);
  const [birthDay, setBirthDay] = useState<number>(1);
  const [birthTime, setBirthTime] = useState<string>("12:00");
  const [timezone, setTimezone] = useState<string>("");
  const [model, setModel] = useState<ModelId>("gpt-5-mini");
  const [error, setError] = useState<string>("");
  const [cooldown, setCooldown] = useState<boolean>(false);

  // Auto-detect timezone on mount
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setTimezone(tz);
    } catch {
      setTimezone("UTC");
    }
  }, []);

  const daysInMonth = getDaysInMonth(birthYear, birthMonth);

  // Adjust day if month/year changes
  useEffect(() => {
    if (birthDay > daysInMonth) {
      setBirthDay(daysInMonth);
    }
  }, [birthMonth, birthYear, daysInMonth, birthDay]);

  const handleNext = () => {
    setError("");
    if (step === "year") {
      setStep("date");
    } else if (step === "date") {
      setStep("time");
    }
  };

  const handleBack = () => {
    setError("");
    if (step === "date") {
      setStep("year");
    } else if (step === "time") {
      setStep("date");
    }
  };

  const handleSubmit = async () => {
    if (cooldown) {
      setError("Please wait a moment before casting another reading...");
      return;
    }

    setError("");
    setStep("loading");
    setCooldown(true);

    const payload: BaziApiRequest = {
      birthYear,
      birthMonth,
      birthDay,
      birthTime,
      timezone,
      model,
    };

    console.log("[BaziWizard] Submitting request:", payload);

    try {
      const res = await fetch("/api/bazi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("[BaziWizard] Response status:", res.status);

      const data = await res.json();
      console.log("[BaziWizard] Response data:", data);

      if (!res.ok) {
        throw new Error(data.detail || data.error || "Failed to get reading");
      }

      console.log("[BaziWizard] Reading complete, calling onComplete");
      onComplete(data.reading);
    } catch (err) {
      console.error("[BaziWizard] Error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("time");
    } finally {
      // 10 second cooldown
      setTimeout(() => setCooldown(false), 10000);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {["year", "date", "time"].map((s, i) => (
          <div
            key={s}
            className={`h-2 w-12 rounded-full transition-colors ${
              step === "loading"
                ? "bg-amber-400 animate-pulse"
                : ["year", "date", "time"].indexOf(step) >= i
                  ? "bg-amber-500"
                  : "bg-zinc-700"
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
        {step === "year" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-amber-100 mb-2">
                What year were you born?
              </h2>
              <p className="text-zinc-400 text-sm">
                Your birth year determines your Year Pillar (年柱)
              </p>
            </div>

            <div className="flex justify-center">
              <select
                value={birthYear}
                onChange={(e) => setBirthYear(Number(e.target.value))}
                className="w-40 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-center text-2xl font-mono text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-black font-medium rounded-xl transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {step === "date" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-amber-100 mb-2">
                What's your birth date?
              </h2>
              <p className="text-zinc-400 text-sm">
                Month and day determine your Month (月柱) and Day (日柱) Pillars
              </p>
            </div>

            <div className="flex justify-center gap-4">
              <select
                value={birthMonth}
                onChange={(e) => setBirthMonth(Number(e.target.value))}
                className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={birthDay}
                onChange={(e) => setBirthDay(Number(e.target.value))}
                className="w-20 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-center text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-center text-zinc-500 text-sm">
              {MONTHS.find((m) => m.value === birthMonth)?.label} {birthDay}, {birthYear}
            </p>

            <div className="flex justify-between">
              <button
                onClick={handleBack}
                className="px-6 py-2.5 text-zinc-400 hover:text-zinc-200 font-medium transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-black font-medium rounded-xl transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {step === "time" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-amber-100 mb-2">
                What time were you born?
              </h2>
              <p className="text-zinc-400 text-sm">
                Birth time determines your Hour Pillar (时柱)
              </p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-2xl font-mono text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />

              <div className="w-full">
                <label className="block text-zinc-400 text-sm mb-1.5">Timezone</label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="e.g., America/New_York"
                  className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="w-full">
                <label className="block text-zinc-400 text-sm mb-1.5">AI Model</label>
                <div className="grid gap-2">
                  {AVAILABLE_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModel(m.id)}
                      className={`w-full px-4 py-2.5 rounded-xl text-left text-sm transition-colors ${
                        model === m.id
                          ? "bg-amber-600/20 border-2 border-amber-500 text-amber-100"
                          : "bg-zinc-800 border border-zinc-700 text-zinc-300 hover:border-zinc-600"
                      }`}
                    >
                      <span className="font-medium">{m.label}</span>
                      <span className="text-zinc-500 ml-2">— {m.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-900/30 border border-red-800 rounded-xl text-red-300 text-sm text-center">
                {error}
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={handleBack}
                className="px-6 py-2.5 text-zinc-400 hover:text-zinc-200 font-medium transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={cooldown}
                className="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-black font-semibold rounded-xl transition-all shadow-lg shadow-amber-900/30"
              >
                ✨ Cast My Reading
              </button>
            </div>
          </div>
        )}

        {step === "loading" && (
          <div className="py-12 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-900/30 animate-pulse">
              <span className="text-3xl">🔮</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-amber-100 mb-2">
                Consulting the stars...
              </h2>
              <p className="text-zinc-400 text-sm">
                Analyzing your Four Pillars of Destiny
              </p>
            </div>
            <div className="flex justify-center gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {onCancel && step !== "loading" && (
        <button
          onClick={onCancel}
          className="w-full mt-4 py-2 text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  );
}

