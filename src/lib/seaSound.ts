/**
 * The journey's soundtrack, generated here so no audio file is needed: surf
 * under a lo-fi bed: a slow jazz chord loop on soft, tape-warm keys, a light
 * shaker, and a little echo. Nothing harsh, nothing sudden.
 */

interface SeaNodes {
  source: AudioBufferSourceNode;
  oscillators: OscillatorNode[];
  lfo: OscillatorNode;
  master: GainNode;
  timers: number[];
}

const BPM = 76;
const BAR_SECONDS = (60 / BPM) * 4;

// Cmaj7 · Am7 · Fmaj7 · G7, voiced low and warm. Each chord has four notes.
const CHORDS = [
  [130.81, 164.81, 196.0, 246.94],
  [110.0, 130.81, 164.81, 196.0],
  [87.31, 110.0, 130.81, 164.81],
  [98.0, 123.47, 146.83, 174.61],
];

let context: AudioContext | null = null;
let nodes: SeaNodes | null = null;
let stopTimer: number | null = null;
/** A tap on the sea's output, so a recording can carry the same sound. */
let tap: MediaStreamAudioDestinationNode | null = null;

function getContext() {
  if (context) return context;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  tap = context.createMediaStreamDestination();
  return context;
}

/** Brown noise: a slow random walk, which sounds like surf rather than hiss. */
function brownNoise(ctx: AudioContext, seconds: number) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

export function startSea() {
  const ctx = getContext();
  if (!ctx) return;
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  void ctx.resume();

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(1, now + 2.5);
  master.connect(ctx.destination);
  if (tap) master.connect(tap);

  // The surf: brown noise, low-passed, breathing slowly.
  const source = ctx.createBufferSource();
  source.buffer = brownNoise(ctx, 4);
  source.loop = true;
  const surfFilter = ctx.createBiquadFilter();
  surfFilter.type = "lowpass";
  surfFilter.frequency.value = 900;
  const swell = ctx.createGain();
  swell.gain.value = 0.2;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.08;
  lfo.connect(lfoDepth);
  lfoDepth.connect(swell.gain);
  source.connect(surfFilter);
  surfFilter.connect(swell);
  swell.connect(master);

  // The keys: soft triangles through a warm filter, with a gentle tremolo for tape wobble.
  const keysFilter = ctx.createBiquadFilter();
  keysFilter.type = "lowpass";
  keysFilter.frequency.value = 1100;
  const tremolo = ctx.createGain();
  tremolo.gain.value = 0.85;
  const tremoloLfo = ctx.createOscillator();
  tremoloLfo.frequency.value = 0.6;
  const tremoloDepth = ctx.createGain();
  tremoloDepth.gain.value = 0.05;
  tremoloLfo.connect(tremoloDepth);
  tremoloDepth.connect(tremolo.gain);

  const keys = ctx.createGain();
  keys.gain.value = 0.085;
  const echo = ctx.createDelay(1.5);
  echo.delayTime.value = BAR_SECONDS / 8;
  const echoFeedback = ctx.createGain();
  echoFeedback.gain.value = 0.32;
  echo.connect(echoFeedback);
  echoFeedback.connect(echo);

  keysFilter.connect(tremolo);
  tremolo.connect(keys);
  keys.connect(master);
  keys.connect(echo);
  echo.connect(master);

  // Four voices, each with a detuned twin, glide to every new chord.
  const voiceCount = CHORDS[0].length;
  const oscillators = Array.from({ length: voiceCount * 2 }, (_, i) => {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.detune.value = i % 2 === 0 ? -5 : 5;
    osc.connect(keysFilter);
    return osc;
  });
  const playChord = (index: number, glide: number) => {
    const chord = CHORDS[index % CHORDS.length];
    oscillators.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(chord[Math.floor(i / 2)], ctx.currentTime, glide);
    });
  };
  playChord(0, 0);

  let bar = 0;
  const chordTimer = window.setInterval(() => {
    bar += 1;
    playChord(bar, 0.25);
  }, BAR_SECONDS * 1000);

  source.start();
  lfo.start();
  tremoloLfo.start();
  oscillators.forEach((osc) => osc.start());

  nodes = {
    source,
    oscillators: [...oscillators, tremoloLfo],
    lfo,
    master,
    timers: [chordTimer],
  };
}

/** The sea's sound as a stream, for a recording to carry alongside its picture. */
export function seaAudioStream(): MediaStream | null {
  getContext();
  return tap?.stream ?? null;
}

/** Fades the sea out over a moment, then releases its nodes. */
export function stopSea() {
  const ctx = context;
  const current = nodes;
  if (!ctx || !current) return;
  nodes = null;
  current.timers.forEach((timer) => window.clearInterval(timer));
  const now = ctx.currentTime;
  current.master.gain.cancelScheduledValues(now);
  current.master.gain.setValueAtTime(current.master.gain.value, now);
  current.master.gain.linearRampToValueAtTime(0, now + 1.2);
  stopTimer = window.setTimeout(() => {
    current.source.stop();
    current.lfo.stop();
    current.oscillators.forEach((osc) => osc.stop());
    stopTimer = null;
  }, 1300);
}
