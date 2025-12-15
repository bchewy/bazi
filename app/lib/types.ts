// BaZi Reading Game Types

export type ProspectIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface Prospect {
  idx: ProspectIndex;
  title: string;
  rating: number; // 1-10
  summary: string; // 1-2 sentences
  details: string[]; // bullet-ish lines
  advice: {
    do: string[];
    avoid: string[];
  };
}

export interface Pillars {
  year: string;
  month: string;
  day: string;
  hour: string;
  confidenceNote: string; // since LLM-only
}

export interface BaziInput {
  birthYear: number;
  birthMonth: number; // 1-12
  birthDay: number; // 1-31
  birthTime: string; // HH:mm
  timezone: string; // IANA timezone
}

export interface BaziReadingV1 {
  version: "bazi_reading_v1";
  createdAt: string; // ISO timestamp
  input: {
    birthYear: number;
    birthDate: string; // YYYY-MM-DD
    birthTime: string; // HH:mm
    timezone: string; // IANA
  };
  pillars: Pillars;
  prospects: Prospect[];
  overall: {
    archetype: string;
    strengths: string[];
    growthEdges: string[];
    oneLineFortune: string;
  };
}

// Available models
export const AVAILABLE_MODELS = [
  { id: "gpt-5-mini", label: "GPT-5 Mini (Fast)", description: "Quick readings" },
  { id: "gpt-5.2", label: "GPT-5.2 (Best)", description: "Most detailed" },
  { id: "gpt-4o", label: "GPT-4o", description: "Balanced" },
] as const;

export type ModelId = (typeof AVAILABLE_MODELS)[number]["id"];

// API request/response types
export interface BaziApiRequest {
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthTime: string;
  timezone: string;
  model?: ModelId;
}

export interface BaziApiResponse {
  reading: BaziReadingV1;
}

export interface BaziApiError {
  error: string;
  detail?: string;
}

// Prospect titles/labels
export const PROSPECT_TITLES: Record<ProspectIndex, { en: string; zh: string }> = {
  1: { en: "Personality", zh: "性格" },
  2: { en: "Relationships", zh: "感情" },
  3: { en: "Career", zh: "事业" },
  4: { en: "Wealth", zh: "财运" },
  5: { en: "Health", zh: "健康" },
  6: { en: "Family", zh: "家庭" },
  7: { en: "Friends", zh: "友情" },
  8: { en: "Education", zh: "学业" },
  9: { en: "Creativity", zh: "创造力" },
  10: { en: "Travel", zh: "出行" },
  11: { en: "Spirituality", zh: "心灵" },
  12: { en: "Luck", zh: "运势" },
};

