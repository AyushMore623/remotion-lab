#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { verifyPublicVideoUrl } from "./lib/cloudinary.mjs";
import { loadEnv } from "./lib/env.mjs";
import { publishReelFromUrl, verifyInstagramAccount } from "./lib/instagram.mjs";

const ROOT = process.cwd();
loadEnv(ROOT);
const OUT_REELS = path.join(ROOT, "out", "reels");
const STATE_DIR = path.join(ROOT, "content", "state");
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

function loadManifest(id) {
  const statePath = path.join(STATE_DIR, `${id}.json`);
  const outPath = path.join(OUT_REELS, id, "manifest.json");
  if (fs.existsSync(outPath)) {
    return { manifest: JSON.parse(fs.readFileSync(outPath, "utf8")), outPath, statePath };
  }
  if (fs.existsSync(statePath)) {
    return { manifest: JSON.parse(fs.readFileSync(statePath, "utf8")), outPath, statePath };
  }
  throw new Error(`No manifest found for "${id}". Run approve.mjs --id=${id} --send first.`);
}

function saveManifest(manifest, outPath, statePath) {
  const payload = JSON.stringify(
    { ...manifest, updatedAt: new Date().toISOString() },
    null,
    2
  ) + "\n";
  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, payload, "utf8");
  }
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, payload, "utf8");
}

async function notifyTelegramText(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: false,
    }),
  }).catch(() => {});
}

async function run() {
  if (args.verify === "true") {
    const account = await verifyInstagramAccount();
    console.log(
      `[ig] Token valid! Connected account: @${account.username} (id=${account.id}, media_count=${account.media_count})`
    );
    return;
  }

  const id = args.id;
  if (!id) {
    throw new Error(
      "Usage: node scripts/publish.mjs --id=<topic-id> [--dry-run | --verify | --force]"
    );
  }

  const { manifest, outPath, statePath } = loadManifest(id);

  if (manifest.status === "posted" && args.force !== "true") {
    console.log(`[skip] "${id}" is already marked posted (${manifest.igPermalink || manifest.igMediaId}).`);
    return;
  }

  if (manifest.status !== "approved" && args.force !== "true") {
    throw new Error(
      `Safety block: "${id}" has status "${manifest.status}". Approve it on Telegram first (or pass --force).`
    );
  }

  if (!manifest.cloudinaryUrl) {
    throw new Error(`Manifest for "${id}" has no cloudinaryUrl. Run approve.mjs --id=${id} --send first.`);
  }

  const captionPath = path.join(OUT_REELS, id, "caption.txt");
  const scriptPath = path.join(ROOT, "content", "scripts", `${id}.json`);
  let caption = "";
  if (fs.existsSync(captionPath)) {
    caption = fs.readFileSync(captionPath, "utf8").trim();
  } else if (fs.existsSync(scriptPath)) {
    const s = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
    caption = `${s.caption}\n\n${(s.hashtags ?? []).join(" ")}`.trim();
  } else {
    caption = manifest.caption || manifest.topic || "";
  }

  console.log(`\n=== @ai.learnvora Instagram Publisher ===`);
  console.log(`Topic : [${id}] ${manifest.topic || id}`);
  console.log(`Status: ${manifest.status}`);
  console.log(`Video : ${manifest.cloudinaryUrl}`);

  const urlCheck = await verifyPublicVideoUrl(manifest.cloudinaryUrl);
  if (!urlCheck.ok) {
    throw new Error(`Cloudinary URL unreachable (HTTP ${urlCheck.status}): ${manifest.cloudinaryUrl}`);
  }
  console.log(`URL OK: HTTP ${urlCheck.status} (${urlCheck.contentType}, ${urlCheck.sizeMB ?? "?"} MB)`);

  const account = await verifyInstagramAccount();
  console.log(`IG OK : @${account.username} (media_count=${account.media_count})`);

  if (args["dry-run"] === "true") {
    console.log(`\nCaption preview (${caption.length} chars):\n---\n${caption}\n---`);
    console.log("\nDry run complete — NO post published.");
    return;
  }

  const published = await publishReelFromUrl({
    videoUrl: manifest.cloudinaryUrl,
    caption,
    shareToFeed: true,
  });

  saveManifest(
    {
      ...manifest,
      status: "posted",
      igCreationId: published.creationId,
      igMediaId: published.mediaId,
      igPermalink: published.permalink,
      postedAt: new Date().toISOString(),
    },
    outPath,
    statePath
  );
  updateTopicStatus(id, "posted");

  const linkLine = published.permalink ? `\n${published.permalink}` : "";
  await notifyTelegramText(
    `🎉 Published to @${account.username}!\n[${id}] ${manifest.topic || ""}${linkLine}`
  );

  console.log(`\n[DONE] Published! Media ID: ${published.mediaId}${linkLine}`);
}

run().catch((err) => {
  console.error(`\n[ERROR] ${err.message}`);
  process.exit(1);
});
