# `@ai.learnvora` Daily Reels Pipeline (Phase 1)

Brand-locked **Obsidian Tech** (`#06080F` / `#22D3EE` / `#818CF8` / `#34D399`) Hinglish explainer engine targeting **60–70s** vertical Reels (`1080×1920`, `30fps`, H.264 + AAC).

## Quick Commands (Zero API Keys Required!)

```powershell
# 1. List topic queue
node scripts/pipeline.mjs --list

# 2. Validate a script without rendering
node scripts/pipeline.mjs --id=ai-rag-01 --dry-run

# 3. Render one QA still per scene (fast visual check)
node scripts/pipeline.mjs --id=sys-redis-01 --stills-only

# 4. Render full 65s MP4 + sidecar caption.txt
node scripts/pipeline.mjs --id=sys-redis-01 --skip-stills

# 5. Open Remotion Studio to inspect/tweak visually
npm run dev
```

Pass `--mark-draft` to automatically flip a row's `status` from `queued` to `draft_ready` in `content/topics.csv`.

## Files

| Path | Purpose |
| :--- | :--- |
| `config/brand.json` | Single source of truth for `@ai.learnvora` colors, handle, safe area, fonts & audio |
| `content/topics.csv` | Curated topic queue (edit in Excel / Google Sheets / VS Code) |
| `content/scripts/*.json` | Manual Reel scripts (Phase 1 default — bypasses LLM API!) |
| `src/engine/schema.ts` | Strict Zod schema for `ReelScript` + 7 reusable scene types |
| `src/engine/ReelEngine.tsx` | Master Remotion composition (renders any valid JSON script) |
| `src/engine/scenes/*` | 7 reusable brand-locked templates (`hook-problem`, `kinetic-title`, `pillars`, `pipeline-flow`, `code-diff`, `comparison-table`, `summary-cta`) |
| `scripts/pipeline.mjs` | CLI runner (CSV parsing → validation → QA stills → MP4 → `caption.txt`) |
| `.env.example` | Placeholder secrets for Phases 2–4 |

## Phase 2 Commands (ElevenLabs Voiceover + Word Sync + Optional LLM)

```powershell
# Manual script + real ElevenLabs Hinglish voiceover + word-synced karaoke captions
node scripts/pipeline.mjs --id=ai-rag-01 --mode=manual --voice=elevenlabs --mark-draft

# Auto-generate script via Gemini/OpenAI + ElevenLabs voiceover from next queued CSV topic
node scripts/pipeline.mjs --mode=llm --voice=elevenlabs --mark-draft

# Test dynamic word-timestamp hydration locally without burning API credits
node scripts/pipeline.mjs --id=ai-rag-01 --voice=mock --stills-only

# Skip voiceover completely (Phase 1 music-only mode)
node scripts/pipeline.mjs --id=ai-rag-01 --voice=skip
```

Voiceover clips are **SHA-256 cached per scene** inside `public/audio/voice/<id>/`, so tweaking one scene never re-bills unchanged scenes. Background music automatically ducks to `16%` whenever voiceover is active.

## Phase 3 Commands (Cloudinary Hosting + Telegram 1-Click Approval)

```powershell
# Upload already-rendered Reel to Cloudinary + send Telegram preview with Approve/Reject buttons
node scripts/approve.mjs --id=ai-rag-01 --send

# Check Telegram once for your button tap (updates manifest.json & content/topics.csv)
node scripts/approve.mjs --id=ai-rag-01 --check

# Wait up to 120 seconds for your button tap right from your phone
node scripts/approve.mjs --id=ai-rag-01 --wait=120

# View all Reel approval manifests
node scripts/approve.mjs --list

# Full Phase 1+2+3 in one command!
node scripts/pipeline.mjs --mode=llm --voice=elevenlabs --upload --notify
```

## Phase 4 Commands (Instagram Graph API + GitHub Actions Daily Automation)

```powershell
# Verify Instagram token & connected Business/Creator handle (no post)
node scripts/publish.mjs --verify

# Full preflight check for an approved Reel (checks manifest, Cloudinary HTTP 200, IG token, caption)
node scripts/publish.mjs --id=ai-rag-01 --dry-run

# Publish approved Reel live to @ai.learnvora
node scripts/publish.mjs --id=ai-rag-01
```

### GitHub Actions Workflows

| Workflow | Schedule | What it does |
| :--- | :--- | :--- |
| `.github/workflows/daily-reel.yml` | Daily `10:00 AM IST` (`04:30 UTC`) + manual dispatch | Picks next `queued` row in `content/topics.csv` → LLM script → ElevenLabs voice → renders MP4 → uploads to Cloudinary → sends Telegram preview with 1-click Approve/Reject → commits `content/topics.csv`, `content/scripts/`, and `content/state/` |
| `.github/workflows/publish-approved.yml` | Every `15 min` + manual dispatch | Polls Telegram button taps for tracked `content/state/*.json` items → publishes any `approved` Reel to Instagram Graph API → sends live Reel link to Telegram → commits updated `posted` status |

### GitHub Repository Secrets Checklist

Add these under **Repo → Settings → Secrets and variables → Actions** (never commit `.env`!):
- `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` *(optional: `ELEVENLABS_MODEL_ID`)*
- `GEMINI_API_KEY` *(or `OPENAI_API_KEY`, plus optional `LLM_PROVIDER`)*
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(or `CLOUDINARY_URL`)*
- `IG_USER_ID`, `IG_ACCESS_TOKEN` *(optional: `IG_GRAPH_VERSION`)*

Also enable **Settings → Actions → General → Workflow permissions → Read and write permissions** so the bot can commit updated queue/state back to the repo.
