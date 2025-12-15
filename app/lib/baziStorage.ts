// Local Storage helper for BaZi readings

import type { BaziReadingV1 } from "./types";

const STORAGE_KEY = "bazi.readings.v1";

export function loadReadings(): BaziReadingV1[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveReading(reading: BaziReadingV1): void {
  if (typeof window === "undefined") return;

  const readings = loadReadings();
  // Add to front (most recent first), avoid duplicates by createdAt
  const existing = readings.findIndex((r) => r.createdAt === reading.createdAt);
  if (existing >= 0) {
    readings[existing] = reading;
  } else {
    readings.unshift(reading);
  }
  // Keep last 50 readings
  const trimmed = readings.slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export function deleteReading(createdAt: string): void {
  if (typeof window === "undefined") return;

  const readings = loadReadings();
  const filtered = readings.filter((r) => r.createdAt !== createdAt);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function exportReadingsAsJson(): string {
  const readings = loadReadings();
  return JSON.stringify(readings, null, 2);
}

export function copyReadingToClipboard(reading: BaziReadingV1): Promise<void> {
  return navigator.clipboard.writeText(JSON.stringify(reading, null, 2));
}

