const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function getInstagramConfig() {
  const igUserId = process.env.IG_USER_ID?.trim() || "";
  const accessToken = process.env.IG_ACCESS_TOKEN?.trim() || "";
  const graphVersion = process.env.IG_GRAPH_VERSION?.trim() || "v22.0";

  if (!igUserId || !accessToken) {
    throw new Error(
      "Instagram credentials missing. Set IG_USER_ID and IG_ACCESS_TOKEN in .env (or GitHub Secrets)."
    );
  }

  return {
    igUserId,
    accessToken,
    graphVersion,
    baseUrl: `https://graph.facebook.com/${graphVersion}`,
  };
}

async function graphFetch(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const msg = data.error?.message || JSON.stringify(data).slice(0, 300);
    const code = data.error?.code ? ` (code ${data.error.code})` : "";
    throw new Error(`Instagram Graph API failed [${res.status}]${code}: ${msg}`);
  }
  return data;
}

/**
 * Verifies token validity and confirms the target Instagram Business/Creator account.
 */
export async function verifyInstagramAccount() {
  const { igUserId, accessToken, baseUrl } = getInstagramConfig();
  const params = new URLSearchParams({
    fields: "id,username,media_count",
    access_token: accessToken,
  });
  return graphFetch(`${baseUrl}/${encodeURIComponent(igUserId)}?${params}`);
}

/**
 * Step 1 of Meta Reels Publishing: create a media container pointing at a public HTTPS MP4 URL.
 */
export async function createReelContainer({
  videoUrl,
  caption,
  shareToFeed = true,
}) {
  const { igUserId, accessToken, baseUrl } = getInstagramConfig();
  const body = new URLSearchParams({
    media_type: "REELS",
    video_url: videoUrl,
    caption: caption.slice(0, 2200),
    share_to_feed: shareToFeed ? "true" : "false",
    access_token: accessToken,
  });

  const data = await graphFetch(`${baseUrl}/${encodeURIComponent(igUserId)}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!data.id) {
    throw new Error(`Container creation returned no id: ${JSON.stringify(data)}`);
  }
  return data.id;
}

/**
 * Step 2: poll container processing status until FINISHED.
 */
export async function waitForContainerReady({
  containerId,
  maxWaitSec = 180,
  intervalSec = 6,
}) {
  const { accessToken, baseUrl } = getInstagramConfig();
  const deadline = Date.now() + maxWaitSec * 1000;

  while (Date.now() < deadline) {
    const params = new URLSearchParams({
      fields: "status_code,status",
      access_token: accessToken,
    });
    const info = await graphFetch(
      `${baseUrl}/${encodeURIComponent(containerId)}?${params}`
    );
    const code = info.status_code;
    console.log(`  [ig] Container ${containerId} status: ${code}`);

    if (code === "FINISHED") return info;
    if (code === "ERROR" || code === "EXPIRED") {
      throw new Error(
        `Reel container ${containerId} failed with ${code}: ${info.status || "unknown"}`
      );
    }

    await sleep(intervalSec * 1000);
  }

  throw new Error(
    `Timed out waiting for Reel container ${containerId} after ${maxWaitSec}s.`
  );
}

/**
 * Step 3: publish the finished container live to Instagram Reels.
 */
export async function publishReelContainer({ containerId }) {
  const { igUserId, accessToken, baseUrl } = getInstagramConfig();
  const body = new URLSearchParams({
    creation_id: containerId,
    access_token: accessToken,
  });

  const data = await graphFetch(
    `${baseUrl}/${encodeURIComponent(igUserId)}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    }
  );
  if (!data.id) {
    throw new Error(`media_publish returned no id: ${JSON.stringify(data)}`);
  }
  return data.id;
}

export async function getPublishedPermalink({ mediaId }) {
  const { accessToken, baseUrl } = getInstagramConfig();
  const params = new URLSearchParams({
    fields: "id,permalink,timestamp",
    access_token: accessToken,
  });
  return graphFetch(`${baseUrl}/${encodeURIComponent(mediaId)}?${params}`);
}

export async function publishReelFromUrl({
  videoUrl,
  caption,
  shareToFeed = true,
}) {
  console.log("  [ig] Creating Reels media container...");
  const creationId = await createReelContainer({
    videoUrl,
    caption,
    shareToFeed,
  });
  await waitForContainerReady({ containerId: creationId });

  console.log("  [ig] Publishing container live...");
  const mediaId = await publishReelContainer({ containerId: creationId });

  let permalink = null;
  try {
    const info = await getPublishedPermalink({ mediaId });
    permalink = info.permalink || null;
  } catch {
    permalink = null;
  }

  return { creationId, mediaId, permalink };
}
