import { BRAND } from "./brand";
import type { ReelScene, ReelScript, WordTimestamp } from "./schema";

export const TRANSITION_FRAMES = BRAND.video.transitionFrames;

export function sceneDurationFrames(
  scene: ReelScene,
  fps: number = BRAND.video.fps
): number {
  return Math.max(fps * 3, Math.round(scene.durationSec * fps));
}

export function calculateReelTotalFrames(
  script: ReelScript,
  fps: number = BRAND.video.fps
): number {
  const sum = script.scenes.reduce(
    (acc, scene) => acc + sceneDurationFrames(scene, fps),
    0
  );
  const overlaps = Math.max(0, script.scenes.length - 1) * TRANSITION_FRAMES;
  return Math.max(fps * 5, sum - overlaps);
}

/**
 * Returns real ElevenLabs word timestamps when present (Phase 2),
 * or evenly-weighted estimated word timestamps (Phase 1 dev fallback).
 */
export function getSceneWordTimings(scene: ReelScene): WordTimestamp[] {
  if (scene.words && scene.words.length > 0) {
    return scene.words;
  }

  const tokens = scene.narration
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return [];

  // Leave slight visual breath at start and end of each scene
  const startPadMs = 250;
  const endPadMs = 350;
  const usableMs = Math.max(800, scene.durationSec * 1000 - startPadMs - endPadMs);

  const weights = tokens.map((word) => {
    let w = Math.max(2, word.replace(/[^a-zA-Z0-9]/g, "").length);
    if (/[.,!?]$/.test(word)) w += 2.2;
    return w;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = startPadMs;
  return tokens.map((word, idx) => {
    const dur = (weights[idx] / totalWeight) * usableMs;
    const entry: WordTimestamp = {
      word,
      startMs: Math.round(cursor),
      endMs: Math.round(cursor + dur),
    };
    cursor += dur;
    return entry;
  });
}
