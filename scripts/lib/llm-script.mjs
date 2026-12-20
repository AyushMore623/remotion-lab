import fs from "node:fs";
import path from "node:path";

const SYSTEM_PROMPT = `You are the lead Hinglish scriptwriter and motion-graphics director for @ai.learnvora (Instagram Reels, 60-70s, 1080x1920 vertical).
Audience: Indian software engineers, AI builders, CS students preparing for interviews.
Language rule: Write Romanized Hinglish (natural Hindi glue in English letters + crisp English tech terms). NEVER use Devanagari script.
Retention rules:
- 0-2s bold pattern-interrupt hook (no "Hello guys" intros!)
- Exactly 6 scenes totaling 64-68 seconds (with 0.4s transitions -> ~62-66s final video)
- End with a save-worthy cheat sheet + comment keyword CTA mentioning @ai.learnvora
- Output STRICT JSON ONLY matching this exact schema (no markdown fences):

{
  "id": "string",
  "topic": "string",
  "pillar": "string",
  "format": "string",
  "language": "Hinglish",
  "caption": "Instagram caption with hook line + value + CTA",
  "hashtags": ["#tag1", "#tag2", "#LearnvoraAI"],
  "scenes": [
    // Allowed scene "type" values (use 4-5 distinct types per video):
    // 1. "hook-problem": { id, type, label, durationSec, accent, narration, headlineLine1, headlineAccent, promptLabel, promptText, badAnswerLabel, badAnswerText, stampText, blockers: [{title, subtitle}], bridgeText }
    // 2. "kinetic-title": { id, type, label, durationSec, accent, narration, eyebrow, lines: [{text, accent?}], subtitle, badge? }
    // 3. "pillars": { id, type, label, durationSec, accent, narration, headline, headlineAccent?, items: [{tag, title, description, accent}], footnote? }
    // 4. "pipeline-flow": { id, type, label, durationSec, accent, narration, headline, headlineAccent?, subtitle?, steps: [{title, subtitle, badge, accent}] (3-5 items) }
    // 5. "code-diff": { id, type, label, durationSec, accent, narration, headline, headlineAccent?, fileName, badTitle, badCode: [string], goodTitle, goodCode: [string], takeaway? }
    // 6. "comparison-table": { id, type, label, durationSec, accent, narration, eyebrow?, headline, headlineAccent?, leftHeader, rightHeader, rows: [{metric, left, right}] (2-4 items), footnote? }
    // 7. "summary-cta": { id, type, label, durationSec, accent, narration, headline, headlineAccent, cheatSheet: [string] (3 items), ctaKeyword, ctaText }
  ]
}
Allowed "accent" values: "primary" | "secondary" | "success" | "warning" | "danger".`;

function buildUserPrompt(row) {
  return `Generate a complete 6-scene @ai.learnvora Hinglish Reel script JSON for:
- id: ${row.id}
- topic: ${row.topic}
- pillar: ${row.pillar || "Tech"}
- format: ${row.format || "concept-60s"}
- hook_hint: ${row.hook_hint || "(create a sharp pattern-interrupt hook)"}
- key_points: ${row.key_points || "(cover the 3 most practical engineering takeaways)"}
- cta_keyword: ${row.cta_keyword || "NOTES"}`;
}

function stripJsonFences(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  return trimmed;
}

async function callGemini(prompt, apiKey) {
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini API failed (${res.status}): ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned empty content.");
  return JSON.parse(stripJsonFences(text));
}

async function callOpenAI(prompt, apiKey) {
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`OpenAI API failed (${res.status}): ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI returned empty content.");
  return JSON.parse(stripJsonFences(text));
}

export async function generateScriptWithLLM(row, rootDir) {
  const provider = (process.env.LLM_PROVIDER || "").trim().toLowerCase();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  let selectedProvider = provider;
  if (!selectedProvider) {
    if (geminiKey) selectedProvider = "gemini";
    else if (openaiKey) selectedProvider = "openai";
  }

  const prompt = buildUserPrompt(row);
  let script;
  if (selectedProvider === "gemini") {
    if (!geminiKey) throw new Error("GEMINI_API_KEY is missing in .env / Secrets.");
    console.log("  [llm] Generating script via Gemini...");
    script = await callGemini(prompt, geminiKey);
  } else if (selectedProvider === "openai") {
    if (!openaiKey) throw new Error("OPENAI_API_KEY is missing in .env / Secrets.");
    console.log("  [llm] Generating script via OpenAI...");
    script = await callOpenAI(prompt, openaiKey);
  } else {
    throw new Error(
      "LLM mode requires GEMINI_API_KEY or OPENAI_API_KEY in .env (or use --mode=manual)."
    );
  }

  const outPath = path.join(rootDir, "content", "scripts", `${row.id}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(script, null, 2) + "\n", "utf8");
  return { script, outPath };
}
