#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { uploadVideoToCloudinary, verifyPublicVideoUrl } from "./lib/cloudinary.mjs";
import { loadEnv } from "./lib/env.mjs";
import { pollApprovalDecision, sendPreviewToTelegram } from "./lib/telegram.mjs";

const ROOT = process.cwd();
loadEnv(ROOT);
const OUT_REELS = path.join(ROOT, "out", "reels");
const TOPICS_CSV = path.join(ROOT, "content", "topics.csv");

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    if (!arg.startsWith("--")) return [arg, "true"];
    const eq = arg.indexOf("=");
    if (eq === -1) return [arg.slice(2), "true"];
    return [arg.slice(2, eq), arg.slice(eq + 1)];
  })
);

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
      } else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(field);
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else field += ch;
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
      headers.forEach((h, idx) => (obj[h] = (cols[idx] ?? "").trim()));
      return obj;
    }),
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function updateTopicStatus(id, newStatus) {
  const { headers, records } = parseCsv(fs.readFileSync(TOPICS_CSV, "utf8"));
  const row = records.find((r) => r.id === id);
  if (!row) return;
  row.status = newStatus;
  const lines = [headers.join(",")];
  for (const r of records) {
    lines.push(headers.map((h) => escapeCsvCell(r[h])).join(","));
  }
  fs.writeFileSync(TOPICS_CSV, lines.join("\n") + "\n", "utf8");
}

function resolveBestMp4(id, explicitMp4) {
  if (explicitMp4) return path.resolve(ROOT, explicitMp4);
  const runDir = path.join(OUT_REELS, id);
  const voiced = path.join(runDir, `${id}-voiced.mp4`);
  const regular = path.join(runDir, `${id}.mp4`);
  if (fs.existsSync(voiced)) return voiced;
  if (fs.existsSync(regular)) return regular;
  throw new Error(`No rendered MP4 found for "${id}" in ${runDir}.`);
}

function readManifest(id) {
  const p = path.join(OUT_REELS, id, "manifest.json");
  const statePath = path.join(ROOT, "content", "state", `${id}.json`);
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"));
  if (fs.existsSync(statePath)) return JSON.parse(fs.readFileSync(statePath, "utf8"));
  return null;
}

function writeManifest(id, data) {
  const dir = path.join(OUT_REELS, id);
  const stateDir = path.join(ROOT, "content", "state");
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(stateDir, { recursive: true });
  const payload = JSON.stringify({ ...data, updatedAt: new Date().toISOString() }, null, 2) + "\n";
  const p = path.join(dir, "manifest.json");
  fs.writeFileSync(p, payload, "utf8");
  fs.writeFileSync(path.join(stateDir, `${id}.json`), payload, "utf8");
  return p;
}

async function run() {
  if (args.list === "true") {
    if (!fs.existsSync(OUT_REELS)) {
      console.log("No reel manifests found yet.");
      return;
    }
    const items = fs
      .readdirSync(OUT_REELS)
      .map((id) => readManifest(id))
      .filter(Boolean)
      .map((m) => ({
        id: m.id,
        status: m.status,
        durationSec: m.durationSec,
        cloudinary: m.cloudinaryUrl ? "yes" : "no",
        tgMsg: m.telegramMessageId ?? "-",
      }));
    console.table(items);
    return;
  }

  const id = args.id;
  if (!id) {
    throw new Error("Usage: node scripts/approve.mjs --id=<topic-id> [--send | --check | --wait=120]");
  }

  const existing = readManifest(id) || { id, status: "draft_ready" };

  if (args.send === "true") {
    const mp4Path = resolveBestMp4(id, args.mp4);
    const captionPath = path.join(OUT_REELS, id, "caption.txt");
    const resolvedPath = path.join(OUT_REELS, id, "resolved-script.json");
    const captionText = fs.existsSync(captionPath)
      ? fs.readFileSync(captionPath, "utf8").trim()
      : "";
    const resolved = fs.existsSync(resolvedPath)
      ? JSON.parse(fs.readFileSync(resolvedPath, "utf8"))
      : null;

    let cloudinaryUrl = existing.cloudinaryUrl || "";
    if (!cloudinaryUrl || args.reupload === "true") {
      console.log(`[cloudinary] Uploading ${path.relative(ROOT, mp4Path)}...`);
      const uploaded = await uploadVideoToCloudinary({
        filePath: mp4Path,
        publicId: `${id}`,
      });
      cloudinaryUrl = uploaded.secureUrl;
      const check = await verifyPublicVideoUrl(cloudinaryUrl);
      console.log(
        `[cloudinary] Hosted -> ${cloudinaryUrl} (HTTP ${check.status}, ${check.contentType}, ${check.sizeMB ?? "?"} MB)`
      );
      existing.cloudinaryUrl = cloudinaryUrl;
      existing.cloudinaryPublicId = uploaded.publicId;
      existing.durationSec = existing.durationSec || uploaded.duration;
    }

    console.log(`[telegram] Sending preview with 1-click Approve/Reject buttons...`);
    const tg = await sendPreviewToTelegram({
      id,
      topic: resolved?.topic || existing.topic || id,
      mp4Path,
      captionText,
      cloudinaryUrl,
      durationSec: existing.durationSec,
    });

    const manifestPath = writeManifest(id, {
      ...existing,
      id,
      topic: resolved?.topic || existing.topic || id,
      mp4Path: path.relative(ROOT, mp4Path).replace(/\\/g, "/"),
      cloudinaryUrl,
      telegramMessageId: tg.messageId,
      status: "pending_approval",
    });
    updateTopicStatus(id, "pending_approval");
    console.log(`[done] Sent to Telegram (msg #${tg.messageId}) | manifest -> ${path.relative(ROOT, manifestPath)}`);
    return;
  }

  if (args.check === "true" || args.wait) {
    const timeoutSec = args.wait ? Number(args.wait) : 0;
    console.log(`[telegram] Checking approval for "${id}" (timeout=${timeoutSec}s)...`);
    const result = await pollApprovalDecision({ id, timeoutSec });
    if (result.decision === "pending") {
      console.log(`[pending] No approval tap received yet for "${id}".`);
      return;
    }
    writeManifest(id, {
      ...existing,
      status: result.decision,
      decidedAt: result.decidedAt,
    });
    updateTopicStatus(id, result.decision);
    console.log(`[done] Decision for "${id}": ${result.decision.toUpperCase()}`);
    return;
  }

  console.log("Manifest:", existing);
}

run().catch((err) => {
  console.error(`\n[ERROR] ${err.message}`);
  process.exit(1);
});
