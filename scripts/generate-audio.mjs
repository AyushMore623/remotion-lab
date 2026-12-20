import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 42;
const TOTAL_SAMPLES = SAMPLE_RATE * DURATION_SEC;
const FPS = 30;
const TOTAL_FRAMES = DURATION_SEC * FPS;
const BPM = 120;
const BEAT_SEC = 60 / BPM; // 0.5s = 15 frames

const outAudioDir = path.resolve("public/audio");
const outDataDir = path.resolve("src/data");
fs.mkdirSync(outAudioDir, { recursive: true });
fs.mkdirSync(outDataDir, { recursive: true });

// Chord progression (Am - F - C - G) cycling every 4 seconds
const CHORDS = [
  [220.0, 261.63, 329.63], // A3 C4 E4
  [174.61, 220.0, 261.63], // F3 A3 C4
  [196.0, 261.63, 329.63], // G3 C4 E4
  [196.0, 246.94, 293.66], // G3 B3 D4
];

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

// Deterministic pseudo-random noise for subtle hi-hat texture
let seed = 133742;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0xffffffff;
}

const bandEnergies = [];

for (let f = 0; f < TOTAL_FRAMES; f++) {
  const frameBands = new Array(28).fill(0);
  bandEnergies.push(frameBands);
}

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const frameIdx = Math.min(TOTAL_FRAMES - 1, Math.floor(t * FPS));

  // Global fade in/out
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, (DURATION_SEC - t) / 1.5);
  const masterEnv = fadeIn * fadeOut;

  // Beat math
  const beatPos = (t % BEAT_SEC) / BEAT_SEC; // 0..1
  const beatIdx = Math.floor(t / BEAT_SEC);
  const halfBeatPos = ((t + BEAT_SEC / 2) % BEAT_SEC) / BEAT_SEC;

  // 1) Punchy soft kick on beats 0, 1, 2, 3
  const kickEnv = Math.exp(-beatPos * 10.5);
  const kickFreq = 48 + 95 * Math.exp(-beatPos * 24);
  const kick = Math.sin(2 * Math.PI * kickFreq * (t % BEAT_SEC)) * kickEnv * 0.42;

  // 2) Crisp offbeat hi-hat tick
  const hatEnv = Math.exp(-halfBeatPos * 38);
  const hat = (rand() * 2 - 1) * hatEnv * 0.055;

  // 3) Subtle warm bass pluck
  const chordIdx = Math.floor(t / 4) % CHORDS.length;
  const chord = CHORDS[chordIdx];
  const bassNote = chord[0] / 2;
  const bassEnv = Math.exp(-((t % (BEAT_SEC * 2)) / (BEAT_SEC * 2)) * 3.2);
  const bass =
    (Math.sin(2 * Math.PI * bassNote * t) +
      0.28 * Math.sin(2 * Math.PI * bassNote * 2 * t)) *
    bassEnv *
    0.16;

  // 4) Ambient detuned synth pad (stereo widened)
  let padL = 0;
  let padR = 0;
  for (let c = 0; c < chord.length; c++) {
    const freq = chord[c];
    const lfo = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.25 * t + c * 1.1);
    padL += Math.sin(2 * Math.PI * (freq * 0.998) * t + c) * lfo * 0.048;
    padR += Math.sin(2 * Math.PI * (freq * 1.002) * t + c + 0.4) * lfo * 0.048;
  }

  // 5) Gentle arpeggio shimmer on 8th notes
  const eighthIdx = Math.floor(t / (BEAT_SEC / 2));
  const eighthPos = (t % (BEAT_SEC / 2)) / (BEAT_SEC / 2);
  const arpFreq = chord[eighthIdx % chord.length] * 2;
  const arpEnv = Math.exp(-eighthPos * 7.5);
  const arp = Math.sin(2 * Math.PI * arpFreq * t) * arpEnv * 0.065;

  // Slight pan modulation for arp
  const pan = 0.5 + 0.35 * Math.sin(beatIdx * 0.9 + eighthIdx * 0.7);
  const sampleL = (kick + bass + hat + padL + arp * (1 - pan)) * masterEnv;
  const sampleR = (kick + bass + hat + padR + arp * pan) * masterEnv;

  left[i] = Math.max(-0.98, Math.min(0.98, sampleL));
  right[i] = Math.max(-0.98, Math.min(0.98, sampleR));

  // Accumulate simple representative band energy per frame (downsampled for speed)
  if (i % 64 === 0) {
    const low = Math.abs(kick * 1.4 + bass * 0.9);
    const mid = Math.abs(padL + padR) * 1.2 + Math.abs(arp) * 1.3;
    const high = Math.abs(hat) * 3.8 + Math.abs(arp) * 0.9;
    const fb = bandEnergies[frameIdx];
    for (let b = 0; b < 28; b++) {
      const pos = b / 27;
      const shape =
        pos < 0.32
          ? low * (1.0 - pos * 1.1)
          : pos < 0.72
            ? mid * (0.75 + 0.45 * Math.sin(t * 7 + b * 0.8))
            : high * (0.65 + 0.55 * Math.cos(t * 11 + b * 1.1));
      fb[b] += Math.max(0, shape) * masterEnv;
    }
  }
}

// Normalize band energies into 0.05..1.0 range for crisp UI visualization
const frameSamplesApprox = Math.floor(SAMPLE_RATE / FPS / 64);
let globalMax = 0.001;
for (let f = 0; f < TOTAL_FRAMES; f++) {
  for (let b = 0; b < 28; b++) {
    bandEnergies[f][b] /= Math.max(1, frameSamplesApprox);
    if (bandEnergies[f][b] > globalMax) globalMax = bandEnergies[f][b];
  }
}

const normalizedFrames = bandEnergies.map((arr) =>
  arr.map((v) => Number(Math.min(1, Math.pow(v / globalMax, 0.78)).toFixed(3)))
);

// Write stereo 16-bit PCM WAV
const numChannels = 2;
const bitsPerSample = 16;
const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8);
const blockAlign = numChannels * (bitsPerSample / 8);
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
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(bitsPerSample, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const sL = Math.round(left[i] * 32767);
  const sR = Math.round(right[i] * 32767);
  buffer.writeInt16LE(sL, offset);
  buffer.writeInt16LE(sR, offset + 2);
  offset += 4;
}

fs.writeFileSync(path.join(outAudioDir, "benchmark-track.wav"), buffer);
fs.writeFileSync(
  path.join(outDataDir, "audioEnvelope.json"),
  JSON.stringify({ fps: FPS, durationSec: DURATION_SEC, bands: normalizedFrames })
);

console.log(
  `Generated benchmark-track.wav (${(buffer.length / 1024 / 1024).toFixed(2)} MB) and audioEnvelope.json (${normalizedFrames.length} frames)`
);
