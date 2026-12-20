import fs from "node:fs";
import path from "node:path";

function getTelegramConfig() {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim() || "";
  if (!botToken || !chatId) {
    throw new Error(
      "Telegram credentials missing. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env (or GitHub Secrets)."
    );
  }
  return {
    botToken,
    chatId,
    baseUrl: `https://api.telegram.org/bot${botToken}`,
  };
}

async function tgCall(method, body, isFormData = false) {
  const { baseUrl } = getTelegramConfig();
  const res = await fetch(`${baseUrl}/${method}`, {
    method: "POST",
    headers: isFormData ? undefined : { "Content-Type": "application/json" },
    body: isFormData ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(
      `Telegram ${method} failed (${res.status}): ${JSON.stringify(data).slice(0, 300)}`
    );
  }
  return data.result;
}

/**
 * Sends a Reel preview video + 1-click Approve/Reject inline buttons to Telegram.
 * Also sends a follow-up text message with the full Instagram caption & Cloudinary URL.
 */
export async function sendPreviewToTelegram({
  id,
  topic,
  mp4Path,
  captionText,
  cloudinaryUrl,
  durationSec,
}) {
  const { chatId } = getTelegramConfig();

  const shortHeader = [
    `🎬 @ai.learnvora Reel Preview`,
    `ID: ${id}`,
    topic ? `Topic: ${topic}` : null,
    durationSec ? `Duration: ${Number(durationSec).toFixed(1)}s | 1080×1920` : null,
    ``,
    `Tap below to Approve or Reject:`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: "✅ Approve & Publish", callback_data: `approve:${id}` },
        { text: "❌ Reject", callback_data: `reject:${id}` },
      ],
    ],
  };

  let sent;
  const stats = mp4Path && fs.existsSync(mp4Path) ? fs.statSync(mp4Path) : null;
  const fileSizeMB = stats ? stats.size / (1024 * 1024) : 0;

  // Telegram Bot API direct video uploads max out at 50 MB
  if (stats && fileSizeMB <= 48) {
    const form = new FormData();
    form.append("chat_id", chatId);
    form.append(
      "video",
      new Blob([fs.readFileSync(mp4Path)], { type: "video/mp4" }),
      path.basename(mp4Path)
    );
    form.append("caption", shortHeader.slice(0, 1020));
    form.append("supports_streaming", "true");
    form.append("reply_markup", JSON.stringify(replyMarkup));
    sent = await tgCall("sendVideo", form, true);
  } else if (cloudinaryUrl) {
    sent = await tgCall("sendVideo", {
      chat_id: chatId,
      video: cloudinaryUrl,
      caption: shortHeader.slice(0, 1020),
      supports_streaming: true,
      reply_markup: replyMarkup,
    });
  } else {
    throw new Error(
      `Preview MP4 missing or exceeds Telegram 50MB limit (${fileSizeMB.toFixed(1)}MB) and no Cloudinary URL provided.`
    );
  }

  // Send full caption + hashtags + hosted URL in a separate message
  const detailsParts = [];
  if (cloudinaryUrl) detailsParts.push(`☁️ Hosted URL:\n${cloudinaryUrl}`);
  if (captionText) detailsParts.push(`📝 Instagram Caption:\n${captionText}`);
  if (detailsParts.length > 0) {
    await tgCall("sendMessage", {
      chat_id: chatId,
      text: detailsParts.join("\n\n").slice(0, 4000),
      disable_web_page_preview: true,
      reply_to_message_id: sent.message_id,
    });
  }

  return {
    messageId: sent.message_id,
    chatId,
  };
}

/**
 * Polls Telegram getUpdates for a callback button tap matching approve:<id> or reject:<id>.
 * Only accepts taps from the configured TELEGRAM_CHAT_ID.
 */
export async function pollApprovalDecision({ id, timeoutSec = 0 }) {
  const { chatId } = getTelegramConfig();
  const targetApprove = `approve:${id}`;
  const targetReject = `reject:${id}`;
  const deadline = Date.now() + timeoutSec * 1000;

  let offset = 0;

  while (true) {
    const waitSeconds = Math.max(0, Math.min(20, Math.floor((deadline - Date.now()) / 1000)));
    const updates = await tgCall("getUpdates", {
      offset,
      timeout: timeoutSec > 0 ? waitSeconds : 0,
      allowed_updates: ["callback_query"],
    });

    for (const upd of updates) {
      offset = Math.max(offset, upd.update_id + 1);
      const cb = upd.callback_query;
      if (!cb) continue;

      const cbChatId = String(cb.message?.chat?.id ?? cb.from?.id ?? "");
      if (cbChatId !== String(chatId)) continue;

      if (cb.data === targetApprove || cb.data === targetReject) {
        const decision = cb.data === targetApprove ? "approved" : "rejected";
        const label =
          decision === "approved"
            ? "✅ Approved! Ready to publish to @ai.learnvora."
            : "❌ Rejected. Reel will NOT be posted.";

        await tgCall("answerCallbackQuery", {
          callback_query_id: cb.id,
          text: decision === "approved" ? "Approved!" : "Rejected!",
        });

        await tgCall("sendMessage", {
          chat_id: chatId,
          text: `[${id}] ${label}`,
          reply_to_message_id: cb.message?.message_id,
        });

        return {
          decision,
          decidedAt: new Date().toISOString(),
          updateId: upd.update_id,
        };
      }
    }

    if (Date.now() >= deadline) {
      return { decision: "pending", decidedAt: null };
    }
  }
}
