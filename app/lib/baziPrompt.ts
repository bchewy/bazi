// BaZi Prompt Builder for OpenAI Responses API

import type { BaziApiRequest, BaziReadingV1 } from "./types";

export const BAZI_SYSTEM_PROMPT = `You are a BaZi (八字) reading game engine. You are an expert in Chinese Four Pillars of Destiny (四柱命理).

Given a user's birth information, you will:
1. Calculate the Four Pillars (年柱、月柱、日柱、时柱) using the traditional Chinese calendar
2. Analyze the elemental composition (五行) and their interactions
3. Generate insights across 12 life prospects

IMPORTANT RULES:
- Output ONLY valid JSON, no markdown, no explanations, no code blocks
- Follow the exact schema provided
- Be playful, insightful, and encouraging — this is a fun game
- Each prospect rating should be 1-10 (10 = excellent)
- Keep summaries to 1-2 sentences
- Provide 2-4 bullet points for details
- Provide 2-3 items for each advice category (do/avoid)
- The Four Pillars should use traditional GanZhi (干支) notation with both Chinese characters and pinyin
- Include a confidenceNote acknowledging this is an AI interpretation for entertainment

OUTPUT SCHEMA (respond with exactly this structure):
{
  "version": "bazi_reading_v1",
  "createdAt": "<ISO timestamp>",
  "input": {
    "birthYear": <number>,
    "birthDate": "<YYYY-MM-DD>",
    "birthTime": "<HH:mm>",
    "timezone": "<IANA timezone>"
  },
  "pillars": {
    "year": "<e.g., 甲子 (Jiǎ Zǐ)>",
    "month": "<e.g., 丙寅 (Bǐng Yín)>",
    "day": "<e.g., 戊辰 (Wù Chén)>",
    "hour": "<e.g., 庚午 (Gēng Wǔ)>",
    "confidenceNote": "<brief note about AI interpretation>"
  },
  "prospects": [
    {
      "idx": 1,
      "title": "Personality",
      "rating": <1-10>,
      "summary": "<1-2 sentences>",
      "details": ["<bullet>", "<bullet>", ...],
      "advice": {
        "do": ["<suggestion>", ...],
        "avoid": ["<warning>", ...]
      }
    },
    // ... repeat for idx 2-12 with titles:
    // 2: Relationships, 3: Career, 4: Wealth, 5: Health,
    // 6: Family, 7: Friends, 8: Education, 9: Creativity,
    // 10: Travel, 11: Spirituality, 12: Luck
  ],
  "overall": {
    "archetype": "<e.g., 'The Ambitious Dragon'>",
    "strengths": ["<strength>", ...],
    "growthEdges": ["<area for growth>", ...],
    "oneLineFortune": "<a memorable fortune cookie style line>"
  }
}`;

export function buildBaziUserPrompt(input: BaziApiRequest): string {
  const { birthYear, birthMonth, birthDay, birthTime, timezone } = input;
  const birthDate = `${birthYear}-${String(birthMonth).padStart(2, "0")}-${String(birthDay).padStart(2, "0")}`;

  return JSON.stringify({
    birthYear,
    birthDate,
    birthTime,
    timezone,
    requestedAt: new Date().toISOString(),
  });
}

export function extractReadingFromResponse(responseText: string): BaziReadingV1 {
  // Try to parse the response as JSON directly
  // Handle potential markdown code blocks or extra text
  let jsonStr = responseText.trim();

  // Remove markdown code blocks if present
  if (jsonStr.startsWith("```json")) {
    jsonStr = jsonStr.slice(7);
  } else if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.slice(3);
  }
  if (jsonStr.endsWith("```")) {
    jsonStr = jsonStr.slice(0, -3);
  }
  jsonStr = jsonStr.trim();

  const parsed = JSON.parse(jsonStr);

  // Basic validation
  if (parsed.version !== "bazi_reading_v1") {
    throw new Error(`Invalid version: ${parsed.version}`);
  }
  if (!parsed.pillars || !parsed.prospects || !parsed.overall) {
    throw new Error("Missing required fields in reading");
  }
  if (!Array.isArray(parsed.prospects) || parsed.prospects.length !== 12) {
    throw new Error(`Expected 12 prospects, got ${parsed.prospects?.length}`);
  }

  return parsed as BaziReadingV1;
}

