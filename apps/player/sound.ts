// Short synthesized effects are bundled in standalone games and need no network access.
type Cue =
  | "spillway"
  | "rain"
  | "hammer"
  | "surf"
  | "step"
  | "bow"
  | "strike"
  | "mark"
  | "brace"
  | "heal"
  | "gate"
  | "lift"
  | "drain"
  | "hit"
  | "win"
  | "loss"
  | "select";
let audio: AudioContext | undefined, master: GainNode, noise: AudioBuffer;
let muted = false;
try {
  muted = localStorage.getItem("chronicle-mute") === "yes";
} catch {}
export const soundEnabled = () => !muted;
export function unlock() {
  if (muted || !window.AudioContext) return;
  try {
    if (!audio) {
      const ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.26;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      audio = ctx;
    }
    if (audio.state === "suspended") void audio.resume().catch(() => {});
  } catch {
    /* A device without an audio output can still play. */
  }
}
export function toggleAudio() {
  muted = !muted;
  try {
    localStorage.setItem("chronicle-mute", muted ? "yes" : "no");
  } catch {}
  unlock();
  if (audio)
    master.gain.setTargetAtTime(muted ? 0 : 0.26, audio.currentTime, 0.008);
  cue("select");
}
export function cue(kind: Cue, delay = 0) {
  const ctx = audio;
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  function burst(
    from: number,
    to: number,
    length: number,
    level: number,
    at = 0,
    air = false,
  ) {
    if (!ctx) return;
    const envelope = ctx.createGain(),
      time = start + at;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + 0.007);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    envelope.connect(master);
    const source = air ? ctx.createBufferSource() : ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    let pitch: AudioParam;
    if ("buffer" in source) {
      source.buffer = noise;
      filter.type = "bandpass";
      filter.Q.value = 0.75;
      source.connect(filter).connect(envelope);
      pitch = filter.frequency;
    } else {
      source.type = "triangle";
      source.connect(envelope);
      pitch = source.frequency;
    }
    pitch.setValueAtTime(from, time);
    pitch.exponentialRampToValueAtTime(to, time + length);
    source.start(time);
    source.stop(time + length);
  }
  switch (kind) {
    case "spillway":
      burst(180, 950, 0.88, 0.57, 0, true);
      burst(660, 170, 0.42, 0.28, 0.43, true);
      break;
    case "rain":
      for (let i = 0; i < 13; i++)
        burst(2400 + ((i * 421) % 2800), 960, 0.085, 0.18, i * 0.067, true);
      break;
    case "hammer":
      burst(190, 37, 0.42, 0.68);
      burst(3700, 240, 0.25, 0.62, 0, true);
      burst(1350, 1180, 0.72, 0.16, 0.024);
      break;
    case "surf":
      burst(250, 1920, 0.79, 0.47, 0, true);
      burst(1810, 260, 0.92, 0.4, 0.4, true);
      break;
    case "select":
      burst(530, 820, 0.08, 0.24);
      break;
    case "step":
      burst(260, 72, 0.1, 0.35);
      burst(1200, 360, 0.11, 0.3, 0, true);
      break;
    case "bow":
      burst(740, 110, 0.15, 0.38);
      burst(4600, 630, 0.19, 0.65, 0, true);
      break;
    case "hit":
      burst(175, 48, 0.23, 0.8);
      burst(2300, 180, 0.19, 0.68, 0, true);
      break;
    case "strike":
      burst(450, 3600, 0.12, 0.8, 0, true);
      burst(1930, 1750, 0.25, 0.22, 0.07);
      break;
    case "brace":
      burst(340, 260, 0.32, 0.47);
      burst(1710, 1610, 0.47, 0.26);
      break;
    case "mark":
      burst(2400, 840, 0.21, 0.32);
      burst(450, 1210, 0.18, 0.22);
      break;
    case "heal":
      burst(310, 1260, 0.56, 0.22);
      burst(3300, 5900, 0.55, 0.27, 0, true);
      break;
    case "drain":
    case "gate":
      burst(120, 49, 0.54, 0.48);
      burst(
        kind === "gate" ? 380 : 1700,
        kind === "gate" ? 1650 : 270,
        0.92,
        0.72,
        0.07,
        true,
      );
      break;
    case "lift":
      for (let i = 0; i < 4; i++) burst(1300, 220, 0.14, 0.34, i * 0.1, true);
      burst(790, 781, 0.95, 0.36, 0.3);
      break;
    case "win":
      burst(930, 919, 0.96, 0.26);
      burst(2050, 2010, 0.68, 0.09);
      break;
    case "loss":
      burst(170, 38, 0.86, 0.38);
      break;
  }
}
