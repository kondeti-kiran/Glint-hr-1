const SOUND_PREF_KEY = 'glinthr_sound_enabled';

let audioCtx: AudioContext | null = null;
let lastHoverTime = 0;

export function getSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

function getAudioContext(allowCreate: boolean): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx && allowCreate) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function scheduleGlassTone(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  peakGain: number,
  delaySec = 0,
  overtoneRatio = 1.5
): void {
  const now = ctx.currentTime + delaySec;

  const oscMain = ctx.createOscillator();
  const oscOver = ctx.createOscillator();
  const gainMain = ctx.createGain();
  const gainOver = ctx.createGain();

  oscMain.type = 'sine';
  oscMain.frequency.setValueAtTime(freq, now);

  oscOver.type = 'sine';
  oscOver.frequency.setValueAtTime(freq * overtoneRatio, now);

  // Soft envelope without clicking transients
  gainMain.gain.setValueAtTime(0.0001, now);
  gainMain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
  gainMain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  gainOver.gain.setValueAtTime(0.0001, now);
  gainOver.gain.linearRampToValueAtTime(peakGain * 0.28, now + 0.006);
  gainOver.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.72);

  oscMain.connect(gainMain);
  oscOver.connect(gainOver);
  gainMain.connect(ctx.destination);
  gainOver.connect(ctx.destination);

  oscMain.start(now);
  oscOver.start(now);
  oscMain.stop(now + durationSec + 0.02);
  oscOver.stop(now + durationSec + 0.02);
}

/**
 * Clear glass-touch sound on sidebar menu hover.
 * Throttled and paired with item tracking so it plays once per item entry.
 */
export function playGlassHover(): void {
  if (!getSoundEnabled()) return;

  const nowMs = performance.now();
  if (nowMs - lastHoverTime < 65) return;
  lastHoverTime = nowMs;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  // Browser autoplay policy: only play on hover once AudioContext is running
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
    if ((ctx.state as string) === 'suspended') return;
  }

  try {
    scheduleGlassTone(ctx, 1318, 0.09, 0.044, 0, 1.5);
    scheduleGlassTone(ctx, 1976, 0.06, 0.018, 0.01, 1.5);
  } catch {
    // Ignore audio scheduling errors
  }
}

/**
 * Crisp crystalline glass-click sound on sidebar selection.
 */
export function playGlassSelect(): void {
  if (!getSoundEnabled()) return;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  const trigger = () => {
    try {
      scheduleGlassTone(ctx, 1046, 0.12, 0.056, 0, 1.5);
      scheduleGlassTone(ctx, 1568, 0.14, 0.026, 0.014, 1.414);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

/**
 * Prominent, premium glass-click resonance when signing in with valid credentials.
 */
export function playGlassLogin(): void {
  if (!getSoundEnabled()) return;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  const trigger = () => {
    try {
      scheduleGlassTone(ctx, 784, 0.17, 0.068, 0, 1.5);
      scheduleGlassTone(ctx, 1175, 0.21, 0.056, 0.048, 1.5);
      scheduleGlassTone(ctx, 1568, 0.26, 0.042, 0.096, 1.5);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

/**
 * Resonant glass bounce tap synchronized with ball floor impacts.
 */
export function playGlassBounce(intensity = 1): void {
  if (!getSoundEnabled()) return;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  const clamped = Math.max(0.35, Math.min(1, intensity));
  const freq = 720 + (1 - clamped) * 200;
  const gain = 0.052 * clamped;

  const trigger = () => {
    try {
      scheduleGlassTone(ctx, freq, 0.13, gain, 0, 1.62);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

/**
 * Stronger crystalline multi-shard glass shatter sound synchronized with sphere burst.
 */
export function playGlassShatter(): void {
  if (!getSoundEnabled()) return;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  const trigger = () => {
    try {
      const shardFreqs = [1175, 1480, 1760, 2093, 2489, 2794, 3136, 1661, 2349];
      shardFreqs.forEach((freq, i) => {
        const delay = i * 0.018;
        const duration = 0.18 + (i % 3) * 0.055;
        const peak = 0.036 - i * 0.0022;
        scheduleGlassTone(ctx, freq, duration, Math.max(0.012, peak), delay, 1.414);
      });

      // Crisp high-passed crystalline shatter transient
      const length = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, 2.7);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(2800, ctx.currentTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.068, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);

      noise.connect(highpass);
      highpass.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(ctx.currentTime);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

let lastTypeTime = 0;

/**
 * Subtle crystalline message-typing tap on keystrokes inside text inputs.
 */
export function playGlassType(kind: 'char' | 'space' | 'erase' = 'char'): void {
  if (!getSoundEnabled()) return;

  const nowMs = performance.now();
  if (nowMs - lastTypeTime < 26) return;
  lastTypeTime = nowMs;

  const ctx = getAudioContext(true);
  if (!ctx) return;

  const trigger = () => {
    try {
      const jitter = (Math.random() - 0.5) * 90;
      const baseFreq =
        kind === 'erase' ? 760 : kind === 'space' ? 980 : 1220 + jitter;
      const gain = kind === 'erase' ? 0.022 : kind === 'space' ? 0.028 : 0.026;
      const duration = kind === 'space' ? 0.055 : 0.042;
      scheduleGlassTone(ctx, baseFreq, duration, gain, 0, 1.5);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
