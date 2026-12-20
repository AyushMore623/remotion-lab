#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { uploadVideoToCloudinary, verifyPublicVideoUrl } from "./lib/cloudinary.mjs";
import { loadEnv } from "./lib/env.mjs";
import { generateScriptWithLLM } from "./lib/llm-script.mjs";
import { sendPreviewToTelegram } from "./lib/telegram.mjs";
import { hydrateVoiceover } from "./lib/voice-elevenlabs.mjs";

const ROOT = process.cwd();
loadEnv(ROOT);
const TOPICS_CSV = path.join(ROOT, "content", "topics.csv");
const BRAND_JSON = path.join(ROOT, "config", "brand.json");
const OUT_REELS = path.join(ROOT, "out", "reels");

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    if (!arg.startsWith("--")) return [arg, "true"];
    const eq = arg.indexOf("=");
    if (eq === -1) return [arg.slice(2), "true"];
    return [arg.slice(2, eq), arg.slice(eq + 1)];
  })
);

// RFC-4180 CSV parser supporting quoted fields and commas inside quotes
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(field);
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((v) => v.length > 0)) rows.push(row);
  }

  const headers = rows[0].map((h) => h.trim());
  return {
    headers,
    records: rows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = (cols[idx] ?? "").trim();
      });
      return obj;
    }),
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function writeCsv(filePath, headers, records) {
  const lines = [headers.join(",")];
  for (const r of records) {
    lines.push(headers.map((h) => escapeCsvCell(r[h])).join(","));
  }
  fs.writeFileSync(filePath, lines.join("\n") + "\n", "utf8");
}

function validateScript(script, brand) {
  const errors = [];
  const required = ["id", "topic", "pillar", "format", "caption", "scenes"];
  for (const key of required) {
    if (!script[key]) errors.push(`Missing required field: ${key}`);
  }
  if (!Array.isArray(script.scenes) || script.scenes.length < 3) {
    errors.push("Script must contain at least 3 scenes.");
  }

  const validTypes = new Set([
    "hook-problem",
    "kinetic-title",
    "pillars",
    "pipeline-flow",
    "code-diff",
    "comparison-table",
    "summary-cta",
  ]);
  for (const s of script.scenes ?? []) {
    if (!validTypes.has(s.type)) errors.push(`Invalid scene type: ${s.type}`);
    if (!s.narration || s.narration.trim().length < 5) {
      errors.push(`Scene "${s.id}" needs non-empty narration text.`);
    }
    if (typeof s.durationSec !== "number" || s.durationSec < 3 || s.durationSec > 25) {
      errors.push(`Scene "${s.id}" durationSec must be between 3 and 25.`);
    }
  }

  const transitionSec = brand.video.transitionFrames / brand.video.fps;
  const totalSec =
    (script.scenes ?? []).reduce((a, s) => a + s.durationSec, 0) -
    Math.max(0, (script.scenes?.length ?? 1) - 1) * transitionSec;

  if (totalSec < brand.targetDurationSec.min - 5 || totalSec > brand.targetDurationSec.max + 5) {
    console.warn(
      `[warn] Duration ${totalSec.toFixed(1)}s is outside target window ${brand.targetDurationSec.min}-${brand.targetDurationSec.max}s`
    );
  }
  if (errors.length > 0) {
    throw new Error(`Script validation failed:\n- ${errors.join("\n- ")}`);
  }
  return totalSec;
}

async function run() {
  const brand = JSON.parse(fs.readFileSync(BRAND_JSON, "utf8"));
  const { headers, records } = parseCsv(fs.readFileSync(TOPICS_CSV, "utf8"));

  if (args.list === "true") {
    console.table(
      records.map((r) => ({
        id: r.id,
        pillar: r.pillar,
        format: r.format,
        status: r.status,
        script: r.script_path || "(needs LLM/manual)",
      }))
    );
    return;
  }

  const mode = args.mode || process.env.SCRIPT_MODE || "manual";
  const voiceMode = args.voice || "auto";
  const target = args.id
    ? records.find((r) => r.id === args.id)
    : records.find((r) => r.status === "queued");

  if (!target) {
    console.log("No matching queued topic found in content/topics.csv.");
    return;
  }

  console.log(`\n=== @ai.learnvora Pipeline (Phase 2) ===`);
  console.log(`Topic : [${target.id}] ${target.topic}`);
  console.log(`Pillar: ${target.pillar} | Format: ${target.format} | Script: ${mode} | Voice: ${voiceMode}`);

  let scriptPath = target.script_path
    ? path.resolve(ROOT, target.script_path)
    : path.join(ROOT, "content", "scripts", `${target.id}.json`);

  let rawScript;
  if (mode === "llm") {
    const generated = await generateScriptWithLLM(target, ROOT);
    rawScript = generated.script;
    scriptPath = generated.outPath;
    console.log(`Generated script -> ${path.relative(ROOT, scriptPath)}`);
    if (!target.script_path) {
      target.script_path = path.relative(ROOT, scriptPath).replace(/\\/g, "/");
    }
  } else {
    if (!fs.existsSync(scriptPath)) {
      throw new Error(
        `Manual script not found at ${scriptPath}.\nCreate content/scripts/${target.id}.json (see sys-redis-01.json) or run with --mode=llm.`
      );
    }
    rawScript = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
  }

  validateScript(rawScript, brand);

  fs.mkdirSync(OUT_REELS, { recursive: true });
  const runDir = path.join(OUT_REELS, target.id);
  fs.mkdirSync(runDir, { recursive: true });

  // Export Instagram caption + hashtags sidecar
  const captionFile = path.join(runDir, "caption.txt");
  const fullCaption = `${rawScript.caption}\n\n${(rawScript.hashtags ?? []).join(" ")}`;
  fs.writeFileSync(captionFile, fullCaption, "utf8");
  console.log(`Caption saved -> ${path.relative(ROOT, captionFile)}`);

  if (args["dry-run"] === "true") {
    const totalSec = validateScript(rawScript, brand);
    console.log(`Valid : ${rawScript.scenes.length} scenes | ~${totalSec.toFixed(1)}s @ ${brand.video.fps}fps`);
    console.log("Dry run complete (skipped voiceover & render).");
    return;
  }

  // Hydrate voiceover (ElevenLabs / mock / skip) + dynamic duration stretching
  const hydrated = await hydrateVoiceover(rawScript, {
    rootDir: ROOT,
    voiceMode,
  });
  const script = hydrated.script;
  console.log(`Voice : ${hydrated.message}`);

  const totalSec = validateScript(script, brand);
  console.log(`Valid : ${script.scenes.length} scenes | ~${totalSec.toFixed(1)}s @ ${brand.video.fps}fps`);

  const resolvedScriptPath = path.join(runDir, "resolved-script.json");
  fs.writeFileSync(resolvedScriptPath, JSON.stringify(script, null, 2) + "\n", "utf8");

  const fps = brand.video.fps;
  const trans = brand.video.transitionFrames;
  // Compute one mid-scene QA frame per scene
  let cursor = 0;
  const qaFrames = script.scenes.map((scene, idx) => {
    const dur = Math.round(scene.durationSec * fps);
    const pick = Math.round(cursor + dur * 0.72);
    cursor += dur - (idx < script.scenes.length - 1 ? trans : 0);
    return pick;
  });

  const relPropsPath = path.relative(ROOT, resolvedScriptPath).replace(/\\/g, "/");
  const relStillsDir = path.relative(ROOT, path.join(runDir, "stills")).replace(/\\/g, "/");
  const relOutMp4 = path.relative(ROOT, path.join(runDir, `${target.id}.mp4`)).replace(/\\/g, "/");

  if (args["skip-stills"] !== "true") {
    console.log(`Rendering ${qaFrames.length} QA stills (frames: ${qaFrames.join(",")})...`);
    const stillRes = spawnSync(
      process.platform === "win32" ? "npx.cmd" : "npx",
      [
        "remotion",
        "render",
        "LearnvoraReel",
        relStillsDir,
        `--frames=${qaFrames.join(",")}`,
        "--image-format=png",
        "--muted",
        `--props=${relPropsPath}`,
      ],
      { stdio: "inherit", shell: process.platform === "win32" }
    );
    if (stillRes.status !== 0) process.exit(stillRes.status ?? 1);
  }

  if (args["stills-only"] === "true") {
    console.log(`QA stills ready in ${relStillsDir}`);
    return;
  }

  console.log(`Rendering MP4 -> ${relOutMp4}...`);
  const renderRes = spawnSync(
    process.platform === "win32" ? "npx.cmd" : "npx",
    [
      "remotion",
      "render",
      "LearnvoraReel",
      relOutMp4,
      "--codec=h264",
      "--audio-codec=aac",
      `--props=${relPropsPath}`,
    ],
    { stdio: "inherit", shell: process.platform === "win32" }
  );
  if (renderRes.status !== 0) process.exit(renderRes.status ?? 1);

  if (args["mark-draft"] === "true") {
    target.status = "draft_ready";
    writeCsv(TOPICS_CSV, headers, records);
    console.log(`Updated ${target.id} status -> draft_ready in content/topics.csv`);
  }

  let cloudinaryUrl = "";
  let manifestData = {
    id: target.id,
    topic: target.topic,
    mp4Path: relOutMp4,
    durationSec: Number(totalSec.toFixed(2)),
    status: "draft_ready",
    updatedAt: new Date().toISOString(),
  };

  if (args.upload === "true" || args.notify === "true") {
    console.log(`[cloudinary] Uploading ${relOutMp4}...`);
    const uploaded = await uploadVideoToCloudinary({
      filePath: path.join(runDir, `${target.id}.mp4`),
      publicId: target.id,
    });
    cloudinaryUrl = uploaded.secureUrl;
    const check = await verifyPublicVideoUrl(cloudinaryUrl);
    console.log(
      `[cloudinary] Hosted -> ${cloudinaryUrl} (HTTP ${check.status}, ${check.sizeMB ?? "?"} MB)`
    );
    manifestData.cloudinaryUrl = cloudinaryUrl;
    manifestData.cloudinaryPublicId = uploaded.publicId;
  }

  if (args.notify === "true") {
    console.log(`[telegram] Sending preview with 1-click approval buttons...`);
    const tg = await sendPreviewToTelegram({
      id: target.id,
      topic: target.topic,
      mp4Path: path.join(runDir, `${target.id}.mp4`),
      captionText: fullCaption,
      cloudinaryUrl,
      durationSec: totalSec,
    });
    manifestData.telegramMessageId = tg.messageId;
    manifestData.status = "pending_approval";
    target.status = "pending_approval";
    writeCsv(TOPICS_CSV, headers, records);
    console.log(`[telegram] Preview sent (msg #${tg.messageId}) -> status=pending_approval`);
  }

  const manifestPayload = JSON.stringify(manifestData, null, 2) + "\n";
  fs.writeFileSync(path.join(runDir, "manifest.json"), manifestPayload, "utf8");
  const stateDir = path.join(ROOT, "content", "state");
  fs.mkdirSync(stateDir, { recursive: true });
  fs.writeFileSync(path.join(stateDir, `${target.id}.json`), manifestPayload, "utf8");

  console.log(`\nDone! Preview MP4: ${relOutMp4}`);
}

run().catch((err) => {
  console.error(`\n[ERROR] ${err.message}`);
  process.exit(1);
});
