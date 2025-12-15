// BaZi API Route - Calls OpenAI Responses API with GPT-5.2

import { BAZI_SYSTEM_PROMPT, buildBaziUserPrompt, extractReadingFromResponse } from "@/app/lib/baziPrompt";
import type { BaziApiRequest, ModelId } from "@/app/lib/types";
import { AVAILABLE_MODELS } from "@/app/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_MODEL: ModelId = "gpt-5-mini";
const VALID_MODELS = AVAILABLE_MODELS.map((m) => m.id);

function validateInput(body: unknown): BaziApiRequest {
  if (!body || typeof body !== "object") {
    throw new Error("Invalid request body");
  }

  const { birthYear, birthMonth, birthDay, birthTime, timezone, model } = body as Record<string, unknown>;

  if (typeof birthYear !== "number" || birthYear < 1900 || birthYear > 2100) {
    throw new Error("birthYear must be a number between 1900 and 2100");
  }
  if (typeof birthMonth !== "number" || birthMonth < 1 || birthMonth > 12) {
    throw new Error("birthMonth must be a number between 1 and 12");
  }
  if (typeof birthDay !== "number" || birthDay < 1 || birthDay > 31) {
    throw new Error("birthDay must be a number between 1 and 31");
  }
  if (typeof birthTime !== "string" || !/^\d{2}:\d{2}$/.test(birthTime)) {
    throw new Error("birthTime must be in HH:mm format");
  }
  if (typeof timezone !== "string" || timezone.length === 0) {
    throw new Error("timezone must be a non-empty string");
  }

  // Validate model or use default
  const selectedModel: ModelId = 
    typeof model === "string" && VALID_MODELS.includes(model as ModelId)
      ? (model as ModelId)
      : DEFAULT_MODEL;

  return { birthYear, birthMonth, birthDay, birthTime, timezone, model: selectedModel };
}

export async function POST(req: Request) {
  console.log("[BaZi API] Received POST request");

  const apiKey = process.env.openai_api_key ?? process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error("[BaZi API] Missing API key");
    return Response.json(
      { error: "Missing OpenAI API key. Set openai_api_key in .env.local" },
      { status: 500 }
    );
  }

  console.log("[BaZi API] API key found (length:", apiKey.length, ")");

  let input: BaziApiRequest;
  try {
    const body = await req.json();
    console.log("[BaZi API] Request body:", body);
    input = validateInput(body);
  } catch (err) {
    console.error("[BaZi API] Validation error:", err);
    return Response.json(
      { error: "Invalid input", detail: err instanceof Error ? err.message : String(err) },
      { status: 400 }
    );
  }

  const userPrompt = buildBaziUserPrompt(input);
  const selectedModel = input.model ?? DEFAULT_MODEL;
  console.log("[BaZi API] Calling OpenAI with model:", selectedModel);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
    body: JSON.stringify({
      model: selectedModel,
      input: [
          {
            role: "system",
            content: [{ type: "input_text", text: BAZI_SYSTEM_PROMPT }],
          },
          {
            role: "user",
            content: [{ type: "input_text", text: userPrompt }],
          },
        ],
      }),
    });

    console.log("[BaZi API] OpenAI response status:", response.status);

    if (!response.ok) {
      const errText = await response.text();
      console.error("[BaZi API] OpenAI error:", response.status, errText);
      return Response.json(
        { error: "OpenAI API error", detail: errText },
        { status: 502 }
      );
    }

    const data = await response.json();
    console.log("[BaZi API] OpenAI response received, extracting output...");

    // Extract text from OpenAI Responses API format
    // The response contains output array with message items
    let outputText = "";
    if (data.output && Array.isArray(data.output)) {
      for (const item of data.output) {
        if (item.type === "message" && item.content) {
          for (const content of item.content) {
            if (content.type === "output_text" && content.text) {
              outputText += content.text;
            }
          }
        }
      }
    }

    if (!outputText) {
      console.error("[BaZi API] No output text in response:", JSON.stringify(data));
      return Response.json(
        { error: "No output from OpenAI", detail: JSON.stringify(data) },
        { status: 502 }
      );
    }

    console.log("[BaZi API] Parsing reading from output (length:", outputText.length, ")");
    const reading = extractReadingFromResponse(outputText);
    console.log("[BaZi API] Reading parsed successfully, archetype:", reading.overall.archetype);

    return Response.json({ reading });
  } catch (err) {
    console.error("[BaZi API] Error:", err);
    return Response.json(
      { error: "Failed to generate reading", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

