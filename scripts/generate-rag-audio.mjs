import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 81;
const TOTAL_SAMPLES = SAMPLE_RATE * DURATION_SEC;
const FPS = 30;
const BPM = 112;
const BEAT_SEC = 60 / BPM;

const outDir = path.resolve("public/audio");
fs.mkdirSync(outDir, { recursive: true });

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

// Deterministic PRNG for noise bursts / whooshes
let seed = 9021077;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0xffffffff;
}

// Helper: add a clean harmonic chime at a specific frame
function addChime(frame, freq, amp = 0.14, durSec = 0.45, pan = 0.5) {
  const start = Math.floor((frame / FPS) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len && start + i < TOTAL_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * (5.2 / durSec));
    const sig =
      (Math.sin(2 * Math.PI * freq * t) +
        0.35 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.12 * Math.sin(2 * Math.PI * freq * 3 * t)) *
      env *
      amp;
    left[start + i] += sig * (1 - pan * 0.45);
    right[start + i] += sig * (0.55 + pan * 0.45);
  }
}

// Helper: add a crisp filtered-noise transition whoosh
function addWhoosh(frame, amp = 0.12, durSec = 0.55) {
  const start = Math.floor((frame / FPS) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let lp = 0;
  for (let i = 0; i < len && start + i < TOTAL_SAMPLES; i++) {
    const p = i / len;
    const env = Math.sin(Math.PI * p) ** 1.8;
    const alpha = 0.04 + 0.35 * Math.sin(Math.PI * p);
    const n = rand() * 2 - 1;
    lp += alpha * (n - lp);
    const pan = p;
    const sig = lp * env * amp;
    left[start + i] += sig * (1 - pan * 0.5);
    right[start + i] += sig * (0.5 + pan * 0.5);
  }
}

// Helper: add a low warning thud (for hallucination stamp)
function addThud(frame, amp = 0.36, durSec = 0.5) {
  const start = Math.floor((frame / FPS) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len && start + i < TOTAL_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 7.5);
    const freq = 46 + 85 * Math.exp(-t * 18);
    const buzz =
      Math.sin(2 * Math.PI * freq * t) +
      0.22 * Math.sin(2 * Math.PI * 108 * t) * Math.exp(-t * 14);
    const sig = buzz * env * amp;
    left[start + i] += sig;
    right[start + i] += sig;
  }
}

// Chord progression (Am9 - Fmaj7 - Cmaj7 - G6) changing every 4 seconds
const CHORDS = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 261.63, 329.63, 493.88], // Cmaj7/G
  [196.0, 246.94, 293.66, 392.0], // G
];

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const fadeIn = Math.min(1, t / 1.0);
  const fadeOut = Math.min(1, Math.max(0, (80.0 - t) / 2.2));
  const master = fadeIn * fadeOut;

  // Dynamic energy arc across 80 seconds
  let energy = 0.65;
  if (t >= 11 && t < 23) energy = 0.78;
  else if (t >= 23 && t < 53) energy = 0.92;
  else if (t >= 53 && t < 68) energy = 1.0;
  else if (t >= 68) energy = 0.75;

  const beatPos = (t % BEAT_SEC) / BEAT_SEC;
  const halfBeatPos = ((t + BEAT_SEC / 2) % BEAT_SEC) / BEAT_SEC;
  const chordIdx = Math.floor(t / 4) % CHORDS.length;
  const chord = CHORDS[chordIdx];

  // Soft muted kick (skip first 1.5s for hook breath)
  const kickActive = t > 1.2 && t < 78.0 ? 1 : 0;
  const kickEnv = Math.exp(-beatPos * 12);
  const kickFreq = 46 + 72 * Math.exp(-beatPos * 26);
  const kick =
    Math.sin(2 * Math.PI * kickFreq * (t % BEAT_SEC)) *
    kickEnv *
    0.26 *
    energy *
    kickActive;

  // Gentle bass pulse
  const bassNote = chord[0] / 2;
  const bassEnv = Math.exp(-((t % (BEAT_SEC * 2)) / (BEAT_SEC * 2)) * 3.0);
  const bass =
    (Math.sin(2 * Math.PI * bassNote * t) +
      0.22 * Math.sin(2 * Math.PI * bassNote * 2 * t)) *
    bassEnv *
    0.11 *
    energy;

  // Soft warm detuned ambient pad
  let padL = 0;
  let padR = 0;
  for (let c = 0; c < chord.length; c++) {
    const f = chord[c];
    const lfo = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.2 * t + c * 1.1);
    padL += Math.sin(2 * Math.PI * (f * 0.9985) * t + c * 0.5) * lfo * 0.036;
    padR += Math.sin(2 * Math.PI * (f * 1.0015) * t + c * 0.9) * lfo * 0.036;
  }

  // Subtle offbeat shaker tick (only in active explainer phases)
  const hatActive = t >= 11 && t < 68 ? 1 : 0;
  const hatEnv = Math.exp(-halfBeatPos * 42);
  const hat = (rand() * 2 - 1) * hatEnv * 0.028 * hatActive;

  // Delicate tech arpeggio pluck on 8th notes
  const eighthIdx = Math.floor(t / (BEAT_SEC / 2));
  const eighthPos = (t % (BEAT_SEC / 2)) / (BEAT_SEC / 2);
  const arpFreq = chord[eighthIdx % chord.length] * 2;
  const arpEnv = Math.exp(-eighthPos * 8.5);
  const arp =
    Math.sin(2 * Math.PI * arpFreq * t) *
    arpEnv *
    0.04 *
    (t >= 23 && t < 68 ? 1 : 0.45);
  const pan = 0.5 + 0.32 * Math.sin(eighthIdx * 0.8);

  left[i] = (kick + bass + padL + hat + arp * (1 - pan)) * master;
  right[i] = (kick + bass + padR + hat + arp * pan) * master;
}

// === EXACT FRAME-SYNCED SFX CUES ===
// Scene transition whooshes (5 transitions at exact cut boundaries)
[330, 690, 1140, 1590, 2040].forEach((f) => addWhoosh(f, 0.14, 0.6));

// Scene 1: Hallucination stamp slams at frame 145
addThud(145, 0.42, 0.55);
addChime(235, 523.25, 0.09, 0.4, 0.5); // Open book reveal

// Scene 2: R - A - G pill reveals
addChime(330 + 38, 440.0, 0.11, 0.45, 0.2);
addChime(330 + 82, 554.37, 0.11, 0.45, 0.5);
addChime(330 + 126, 659.25, 0.12, 0.55, 0.8);

// Scene 3: Chunk slices + vector dots popping in
addChime(690 + 115, 392.0, 0.08, 0.28, 0.3);
addChime(690 + 135, 440.0, 0.08, 0.28, 0.45);
addChime(690 + 155, 493.88, 0.08, 0.28, 0.6);
addChime(690 + 275, 587.33, 0.1, 0.4, 0.7);
addChime(690 + 315, 659.25, 0.1, 0.4, 0.8);

// Scene 4: Radar sweep & Top-3 match locks
addChime(1140 + 140, 523.25, 0.1, 0.35, 0.35);
addChime(1140 + 185, 659.25, 0.11, 0.38, 0.55);
addChime(1140 + 230, 783.99, 0.12, 0.45, 0.75);

// Scene 5: Prompt merges + Grounded citation verified chord
addChime(1590 + 165, 440.0, 0.1, 0.4, 0.4);
addChime(1590 + 320, 523.25, 0.12, 0.75, 0.3);
addChime(1590 + 325, 659.25, 0.12, 0.75, 0.5);
addChime(1590 + 330, 783.99, 0.12, 0.85, 0.7);

// Scene 6: Closing lockup warm chord
addChime(2040 + 180, 440.0, 0.11, 1.1, 0.25);
addChime(2040 + 186, 523.25, 0.11, 1.1, 0.5);
addChime(2040 + 192, 659.25, 0.11, 1.2, 0.75);

// Soft clamp & write 16-bit stereo WAV
const numChannels = 2;
const bitsPerSample = 16;
const dataSize = TOTAL_SAMPLES * numChannels * (bitsPerSample / 8);
const buffer = Buffer.alloc(44 + dataSize);

buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write("WAVE", 8);
buffer.write("fmt ", 12);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * numChannels * 2, 28);
buffer.writeUInt16LE(numChannels * 2, 32);
buffer.writeUInt16LE(bitsPerSample, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const sL = Math.round(Math.max(-0.96, Math.min(0.96, left[i])) * 32767);
  const sR = Math.round(Math.max(-0.96, Math.min(0.96, right[i])) * 32767);
  buffer.writeInt16LE(sL, offset);
  buffer.writeInt16LE(sR, offset + 2);
  offset += 4;
}

fs.writeFileSync(path.join(outDir, "rag-explainer-80s.wav"), buffer);
console.log(
  `Generated rag-explainer-80s.wav (${(buffer.length / 1024 / 1024).toFixed(2)} MB, ${DURATION_SEC}s)`
);
