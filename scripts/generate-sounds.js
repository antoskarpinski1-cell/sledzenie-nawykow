// One-off generator for assets/sounds/*.wav — run with:
//   node scripts/generate-sounds.js
// Synthesizes all app sound effects locally (16-bit PCM WAV), no dependencies,
// no network fetches — everything is additive-synthesis + an ADSR-style envelope.
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;

// --- synthesis helpers -----------------------------------------------------

// A tone made of a fundamental + weighted harmonics, shaped by an envelope with
// a quick attack, short decay to a sustain level, then an exponential release
// (an exponential tail reads as a natural "ring out" instead of an abrupt cutoff).
function tone(freq, durationSec, { harmonics = [[1, 1]], attackSec = 0.01, decaySec = 0.05, sustainLevel = 0.7, releaseSec = 0.2 } = {}) {
  const totalSec = durationSec + releaseSec;
  const n = Math.round(SAMPLE_RATE * totalSec);
  const harmonicNorm = harmonics.reduce((sum, [, amp]) => sum + amp, 0);
  const out = new Float64Array(n);

  const attackSamples = Math.round(SAMPLE_RATE * attackSec);
  const decaySamples = Math.round(SAMPLE_RATE * decaySec);
  const sustainEndSample = Math.round(SAMPLE_RATE * durationSec);

  for (let i = 0; i < n; i++) {
    let env;
    if (i < attackSamples) {
      env = i / attackSamples;
    } else if (i < attackSamples + decaySamples) {
      const t = (i - attackSamples) / decaySamples;
      env = 1 - t * (1 - sustainLevel);
    } else if (i < sustainEndSample) {
      env = sustainLevel;
    } else {
      const t = (i - sustainEndSample) / (SAMPLE_RATE * releaseSec);
      env = sustainLevel * Math.exp(-4.5 * t);
    }

    let sample = 0;
    for (const [mult, amp] of harmonics) {
      sample += Math.sin((2 * Math.PI * freq * mult * i) / SAMPLE_RATE) * (amp / harmonicNorm);
    }
    out[i] = sample * env;
  }
  return out;
}

// Short burst of filtered noise (band-limited by summing a handful of sines with
// random phase) for a percussive transient — gives a "click"/"sparkle" character
// that a pure sine tone can't produce.
function sparkle(durationSec, baseFreq, amplitude) {
  const n = Math.round(SAMPLE_RATE * durationSec);
  const out = new Float64Array(n);
  const partials = [1, 1.6, 2.3, 3.1, 4.2].map((mult) => baseFreq * mult);
  for (let i = 0; i < n; i++) {
    const env = Math.exp(-8 * (i / n));
    let sample = 0;
    for (const freq of partials) {
      sample += Math.sin((2 * Math.PI * freq * i) / SAMPLE_RATE + freq);
    }
    out[i] = (sample / partials.length) * env * amplitude;
  }
  return out;
}

function silence(durationSec) {
  return new Float64Array(Math.round(SAMPLE_RATE * durationSec));
}

// Concatenates clips back-to-back.
function concat(...clips) {
  const total = clips.reduce((sum, c) => sum + c.length, 0);
  const out = new Float64Array(total);
  let offset = 0;
  for (const clip of clips) {
    out.set(clip, offset);
    offset += clip.length;
  }
  return out;
}

// Layers clips on top of each other starting at given offsets (seconds), summing
// samples — used for overlapping arpeggio notes / sparkle layered over a chord.
function layer(...placedClips) {
  const total = Math.max(...placedClips.map(([clip, offsetSec]) => clip.length + Math.round(SAMPLE_RATE * offsetSec)));
  const out = new Float64Array(total);
  for (const [clip, offsetSec] of placedClips) {
    const offset = Math.round(SAMPLE_RATE * offsetSec);
    for (let i = 0; i < clip.length; i++) {
      out[offset + i] += clip[i];
    }
  }
  return out;
}

function normalize(samples, peak = 0.9) {
  let max = 0;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  if (max === 0) return samples;
  const scale = peak / max;
  const out = new Float64Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * scale;
  return out;
}

function writeWav(samples, filename) {
  const dataSize = samples.length * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  const dataBuffer = Buffer.alloc(dataSize);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    dataBuffer.writeInt16LE(Math.round(clamped * 32767), i * 2);
  }

  const outPath = path.join(__dirname, '..', 'assets', 'sounds', filename);
  fs.writeFileSync(outPath, Buffer.concat([header, dataBuffer]));
  console.log(`Wrote ${outPath} (${((44 + dataSize) / 1024).toFixed(1)} KB, ${(samples.length / SAMPLE_RATE).toFixed(2)}s)`);
}

// Warm additive timbre (fundamental + a few soft overtones) shared by the two
// "musical" sounds below, so they feel like they belong to the same instrument.
const WARM_HARMONICS = [
  [1, 1],
  [2, 0.5],
  [3, 0.28],
  [4, 0.14],
];

// --- select-pop.wav: bright single "pop" for selecting a habit in onboarding --
{
  const click = sparkle(0.03, 1800, 0.5);
  const body = tone(880, 0.05, {
    harmonics: [
      [1, 1],
      [2, 0.35],
    ],
    attackSec: 0.002,
    decaySec: 0.05,
    sustainLevel: 0.4,
    releaseSec: 0.16,
  });
  const samples = normalize(layer([click, 0], [body, 0]));
  writeWav(samples, 'select-pop.wav');
}

// --- habit-check.wav: mellower two-tone "boop" for checking off a habit on
// the home screen — deliberately distinct in pitch/timbre from select-pop.wav
// so the two contexts (choosing vs. completing) don't sound identical.
{
  const noteOpts = {
    harmonics: [
      [1, 1],
      [2, 0.4],
      [3, 0.12],
    ],
    attackSec: 0.004,
    decaySec: 0.04,
    sustainLevel: 0.5,
    releaseSec: 0.13,
  };
  const clip = layer([tone(523.25, 0.05, noteOpts), 0], [tone(659.25, 0.06, noteOpts), 0.055]);
  writeWav(normalize(clip), 'habit-check.wav');
}

// --- habit-uncheck.wav: quiet descending "un-boop" for un-checking a habit —
// mirrors habit-check.wav's two-tone shape but reversed (falling, not rising)
// and normalized much quieter, so undoing a tap reads as gentle, not alarming.
{
  const noteOpts = {
    harmonics: [
      [1, 1],
      [2, 0.4],
      [3, 0.12],
    ],
    attackSec: 0.004,
    decaySec: 0.04,
    sustainLevel: 0.5,
    releaseSec: 0.13,
  };
  const clip = layer([tone(659.25, 0.05, noteOpts), 0], [tone(523.25, 0.06, noteOpts), 0.055]);
  writeWav(normalize(clip, 0.35), 'habit-uncheck.wav');
}

// --- splash-chime.wav: soft, muffled, clearly-separated arpeggio for the
// splash reveal. Lower octave + fewer/quieter high harmonics + no bright
// sparkle layer read as "muffled"; wider stagger between notes (0/0.3/0.6s)
// keeps all three individually audible instead of blurring into one swell.
// Long enough (~2s) to still be ringing out through the ~1.7s logo zoom.
{
  const notes = [261.63, 329.63, 392.0]; // C4, E4, G4 — an octave lower, warmer/softer
  const mutedHarmonics = [
    [1, 1],
    [2, 0.3],
    [3, 0.1],
  ];
  const noteOpts = {
    harmonics: mutedHarmonics,
    attackSec: 0.03,
    decaySec: 0.15,
    sustainLevel: 0.5,
    releaseSec: 1.1,
  };
  const clip = layer(
    [tone(notes[0], 0.32, noteOpts), 0],
    [tone(notes[1], 0.32, noteOpts), 0.3],
    [tone(notes[2], 0.32, noteOpts), 0.6],
  );
  writeWav(normalize(clip, 0.6), 'splash-chime.wav');
}

// --- day-complete.wav: energetic ascending fanfare with a shimmering tail ----
{
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  const noteOpts = {
    harmonics: WARM_HARMONICS,
    attackSec: 0.008,
    decaySec: 0.08,
    sustainLevel: 0.6,
    releaseSec: 0.55,
  };
  const clip = layer(
    [tone(notes[0], 0.14, noteOpts), 0],
    [tone(notes[1], 0.14, noteOpts), 0.11],
    [tone(notes[2], 0.14, noteOpts), 0.22],
    [tone(notes[3], 0.22, { ...noteOpts, releaseSec: 0.75 }), 0.34],
    [sparkle(0.5, 3400, 0.22), 0.36],
    [sparkle(0.45, 4200, 0.16), 0.5],
  );
  writeWav(normalize(concat(clip, silence(0.05)), 0.9), 'day-complete.wav');
}

// --- loading-whir.wav: quiet mechanical whir for the loading gear -----------
// Two closely-detuned low tones create a soft "beating" texture reminiscent of
// a small motor/gear spinning up; normalized to a low peak so it stays subtle.
{
  const whirOpts = {
    harmonics: [
      [1, 1],
      [1.02, 0.6],
      [2, 0.2],
    ],
    attackSec: 0.15,
    decaySec: 0.1,
    sustainLevel: 0.6,
    releaseSec: 0.35,
  };
  const clip = layer(
    [tone(140, 0.5, whirOpts), 0],
    [tone(146, 0.5, whirOpts), 0],
    [sparkle(0.4, 900, 0.06), 0.1],
  );
  writeWav(normalize(clip, 0.22), 'loading-whir.wav');
}

// --- challenge-claim.wav: clean bell "ding" for claiming a challenge reward --
// Inharmonic partials (not integer multiples of the fundamental) give a metallic
// bell/glockenspiel character, distinct from the warm harmonic tones used
// elsewhere (select-pop, habit-check, splash-chime, day-complete).
{
  const bellOpts = {
    harmonics: [
      [1, 1],
      [2.4, 0.5],
      [3.8, 0.28],
      [5.4, 0.14],
    ],
    attackSec: 0.004,
    decaySec: 0.06,
    sustainLevel: 0.5,
    releaseSec: 0.85,
  };
  const clip = layer([tone(880, 0.08, bellOpts), 0], [sparkle(0.35, 3000, 0.1), 0.02]);
  writeWav(normalize(clip, 0.8), 'challenge-claim.wav');
}
