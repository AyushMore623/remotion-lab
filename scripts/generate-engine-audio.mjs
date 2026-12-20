import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 70;
const TOTAL_SAMPLES = SAMPLE_RATE * DURATION_SEC;
const BPM = 114;
const BEAT_SEC = 60 / BPM;

const outDir = path.resolve("public/audio");
fs.mkdirSync(outDir, { recursive: true });

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

let seed = 424299;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0xffffffff;
}

const CHORDS = [
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 261.63, 329.63, 493.88],
  [196.0, 246.94, 293.66, 392.0],
];

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, Math.max(0, (DURATION_SEC - t) / 2.2));
  const master = fadeIn * fadeOut;

  const beatPos = (t % BEAT_SEC) / BEAT_SEC;
  const halfBeatPos = ((t + BEAT_SEC / 2) % BEAT_SEC) / BEAT_SEC;
  const chord = CHORDS[Math.floor(t / 4) % CHORDS.length];

  const kick =
    Math.sin(2 * Math.PI * (46 + 70 * Math.exp(-beatPos * 26)) * (t % BEAT_SEC)) *
    Math.exp(-beatPos * 12) *
    0.24 *
    (t > 0.6 && t < 68 ? 1 : 0);

  const bass =
    (Math.sin(2 * Math.PI * (chord[0] / 2) * t) +
      0.22 * Math.sin(2 * Math.PI * chord[0] * t)) *
    Math.exp(-((t % (BEAT_SEC * 2)) / (BEAT_SEC * 2)) * 3.2) *
    0.1;

  let padL = 0;
  let padR = 0;
  for (let c = 0; c < chord.length; c++) {
    const f = chord[c];
    padL += Math.sin(2 * Math.PI * (f * 0.9985) * t + c * 0.5) * 0.032;
    padR += Math.sin(2 * Math.PI * (f * 1.0015) * t + c * 0.9) * 0.032;
  }

  const hat = (rand() * 2 - 1) * Math.exp(-halfBeatPos * 42) * 0.025;
  const eighthIdx = Math.floor(t / (BEAT_SEC / 2));
  const eighthPos = (t % (BEAT_SEC / 2)) / (BEAT_SEC / 2);
  const arp =
    Math.sin(2 * Math.PI * (chord[eighthIdx % chord.length] * 2) * t) *
    Math.exp(-eighthPos * 8.5) *
    0.035;

  left[i] = (kick + bass + padL + hat + arp * 0.45) * master;
  right[i] = (kick + bass + padR + hat + arp * 0.55) * master;
}

const numChannels = 2;
const dataSize = TOTAL_SAMPLES * numChannels * 2;
const buf = Buffer.alloc(44 + dataSize);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(numChannels, 22);
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * numChannels * 2, 28);
buf.writeUInt16LE(numChannels * 2, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  buf.writeInt16LE(Math.round(Math.max(-0.96, Math.min(0.96, left[i])) * 32767), offset);
  buf.writeInt16LE(Math.round(Math.max(-0.96, Math.min(0.96, right[i])) * 32767), offset + 2);
  offset += 4;
}

const outPath = path.join(outDir, "learnvora-bed-70s.wav");
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
