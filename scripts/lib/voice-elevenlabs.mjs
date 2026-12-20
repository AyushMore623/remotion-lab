import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Converts ElevenLabs character-level alignment into word-level timestamps
 * matching Remotion's WordTimestampSchema ({ word, startMs, endMs }).
 */
export function alignmentToWordTimestamps(alignment) {
  const chars = alignment?.characters ?? [];
  const starts = alignment?.character_start_times_seconds ?? [];
  const ends = alignment?.character_end_times_seconds ?? [];

  const words = [];
  let buf = "";
  let wordStart = null;
  let wordEnd = 0;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const isSpace = /\s/.test(ch);
    if (isSpace) {
      if (buf.length > 0 && wordStart !== null) {
        words.push({
          word: buf,
          startMs: Math.round(wordStart * 1000),
          endMs: Math.round(wordEnd * 1000),
        });
        buf = "";
        wordStart = null;
      }
      continue;
    }
    if (wordStart === null) wordStart = starts[i] ?? wordEnd;
    buf += ch;
    wordEnd = ends[i] ?? starts[i] ?? wordEnd;
  }

  if (buf.length > 0 && wordStart !== null) {
    words.push({
      word: buf,
      startMs: Math.round(wordStart * 1000),
      endMs: Math.round(wordEnd * 1000),
    });
  }

  return words;
}

/**
 * Generates deterministic mock word timestamps for testing Phase 2 hydration
 * and dynamic scene duration stretching with zero API calls.
 */
function buildMockWords(narration, padStartMs = 220) {
  const tokens = narration.trim().split(/\s+/).filter(Boolean);
  let cursor = padStartMs;
  const words = [];
  for (const word of tokens) {
    const cleanLen = Math.max(2, word.replace(/[^a-zA-Z0-9]/g, "").length);
    const durMs = Math.round(145 + cleanLen * 38 + (/[.,!?]$/.test(word) ? 170 : 0));
    words.push({
      word,
      startMs: cursor,
      endMs: cursor + durMs,
    });
    cursor += durMs + 35;
  }
  const totalSec = Number(Math.max(4.5, (cursor + 450) / 1000).toFixed(2));
  return { words, totalSec };
}

async function synthesizeSceneElevenLabs({
  text,
  voiceId,
  modelId,
  apiKey,
  outMp3Path,
  outAlignPath,
}) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}/with-timestamps`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: {
        stability: 0.48,
        similarity_boost: 0.8,
        style: 0.25,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `ElevenLabs API failed (${response.status}): ${errText.slice(0, 300)}`
    );
  }

  const data = await response.json();
  if (!data.audio_base64) {
    throw new Error("ElevenLabs response missing audio_base64 field.");
  }

  const audioBuffer = Buffer.from(data.audio_base64, "base64");
  fs.writeFileSync(outMp3Path, audioBuffer);

  const alignment = data.alignment ?? data.normalized_alignment ?? null;
  const words = alignment ? alignmentToWordTimestamps(alignment) : [];
  fs.writeFileSync(outAlignPath, JSON.stringify({ words }, null, 2), "utf8");
  return words;
}

/**
 * Hydrates a ReelScript with per-scene voiceover audio & word timestamps.
 * Caches each scene by SHA-256 hash of (voiceId, modelId, narration) so editing
 * one scene never re-bills unchanged scenes.
 */
export async function hydrateVoiceover(script, { rootDir, voiceMode = "auto" }) {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim();
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";

  const resolvedMode =
    voiceMode === "auto"
      ? apiKey && voiceId
        ? "elevenlabs"
        : "skip"
      : voiceMode;

  if (resolvedMode === "skip") {
    return {
      script,
      voiceModeUsed: "skip",
      message: "Voiceover skipped (estimated caption timing active).",
    };
  }

  if (resolvedMode === "mock") {
    const scenes = script.scenes.map((scene) => {
      const { words, totalSec } = buildMockWords(scene.narration);
      return {
        ...scene,
        durationSec: Math.max(scene.durationSec, totalSec),
        words,
      };
    });
    return {
      script: { ...script, scenes },
      voiceModeUsed: "mock",
      message: "Mock word-level timestamps applied (zero API calls).",
    };
  }

  if (resolvedMode !== "elevenlabs") {
    throw new Error(`Unknown --voice mode: ${voiceMode}. Use auto, elevenlabs, mock, or skip.`);
  }

  if (!apiKey || !voiceId) {
    throw new Error(
      "ElevenLabs mode requires ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env (or GitHub Secrets)."
    );
  }

  const voiceDir = path.join(rootDir, "public", "audio", "voice", script.id);
  fs.mkdirSync(voiceDir, { recursive: true });

  const hydratedScenes = [];
  let synthesized = 0;
  let cached = 0;

  for (const scene of script.scenes) {
    const hash = crypto
      .createHash("sha256")
      .update(`${voiceId}|${modelId}|${scene.narration}`)
      .digest("hex")
      .slice(0, 10);

    const baseName = `${scene.id}-${hash}`;
    const mp3Path = path.join(voiceDir, `${baseName}.mp3`);
    const alignPath = path.join(voiceDir, `${baseName}.json`);
    const publicRel = `audio/voice/${script.id}/${baseName}.mp3`;

    let words = [];
    if (fs.existsSync(mp3Path) && fs.existsSync(alignPath)) {
      words = JSON.parse(fs.readFileSync(alignPath, "utf8")).words ?? [];
      cached++;
    } else {
      console.log(`  [tts] Synthesizing scene "${scene.id}" via ElevenLabs (${modelId})...`);
      words = await synthesizeSceneElevenLabs({
        text: scene.narration,
        voiceId,
        modelId,
        apiKey,
        outMp3Path: mp3Path,
        outAlignPath: alignPath,
      });
      synthesized++;
    }

    const lastEndMs = words.length > 0 ? words[words.length - 1].endMs : scene.durationSec * 1000;
    const autoDurationSec = Number(Math.max(4.0, (lastEndMs + 550) / 1000).toFixed(2));

    hydratedScenes.push({
      ...scene,
      durationSec: autoDurationSec,
      voiceoverSrc: publicRel,
      words,
    });
  }

  return {
    script: { ...script, scenes: hydratedScenes },
    voiceModeUsed: "elevenlabs",
    message: `ElevenLabs synced (${synthesized} generated, ${cached} cached).`,
  };
}
