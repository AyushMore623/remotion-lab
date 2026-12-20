import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Resolves Cloudinary credentials from individual env vars,
 * falling back to parsing CLOUDINARY_URL (cloudinary://api_key:api_secret@cloud_name).
 */
export function getCloudinaryConfig() {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || "";
  let apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  let apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  const url = process.env.CLOUDINARY_URL?.trim() || "";

  if ((!cloudName || !apiKey || !apiSecret) && url.startsWith("cloudinary://")) {
    const parsed = new URL(url);
    apiKey = apiKey || decodeURIComponent(parsed.username);
    apiSecret = apiSecret || decodeURIComponent(parsed.password);
    cloudName = cloudName || parsed.hostname;
  }

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL) in .env."
    );
  }

  const folder = process.env.CLOUDINARY_FOLDER?.trim() || "learnvora-reels";
  return { cloudName, apiKey, apiSecret, folder };
}

/**
 * Signs parameters using Cloudinary SHA-1 signature spec:
 * sorted k=v pairs joined with '&' + apiSecret.
 */
function signParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

/**
 * Uploads an MP4 video to Cloudinary using a signed multipart upload.
 * Returns a public HTTPS MP4 URL suitable for Meta Instagram Graph API.
 */
export async function uploadVideoToCloudinary({ filePath, publicId }) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Video file not found: ${filePath}`);
  }

  const { cloudName, apiKey, apiSecret, folder } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const safeId = publicId.replace(/[^a-zA-Z0-9_-]/g, "-");

  const signable = {
    folder,
    overwrite: "true",
    public_id: safeId,
    timestamp: String(timestamp),
  };
  const signature = signParams(signable, apiSecret);

  const fileBytes = fs.readFileSync(filePath);
  const form = new FormData();
  form.append(
    "file",
    new Blob([fileBytes], { type: "video/mp4" }),
    path.basename(filePath)
  );
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("public_id", safeId);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    cloudName
  )}/video/upload`;

  const res = await fetch(endpoint, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      `Cloudinary upload failed (${res.status}): ${errBody.slice(0, 350)}`
    );
  }

  const data = await res.json();
  // Ensure HTTPS delivery URL ending in .mp4 for Instagram Graph API compatibility
  const rawUrl = data.secure_url || "";
  const mp4Url = rawUrl.endsWith(".mp4")
    ? rawUrl
    : rawUrl.replace(/\.[^/.]+$/, ".mp4");

  return {
    secureUrl: mp4Url,
    publicId: data.public_id,
    bytes: data.bytes,
    duration: data.duration,
    width: data.width,
    height: data.height,
  };
}

export async function verifyPublicVideoUrl(url) {
  const res = await fetch(url, { method: "HEAD" });
  return {
    ok: res.ok,
    status: res.status,
    contentType: res.headers.get("content-type") || "",
    sizeMB: res.headers.get("content-length")
      ? Number((Number(res.headers.get("content-length")) / 1024 / 1024).toFixed(2))
      : null,
  };
}
