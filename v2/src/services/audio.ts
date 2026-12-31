import { LocalPreferencesRepository } from '../storage/preferences';

type EffectName = 'place' | 'capture' | 'win' | 'lose';

interface AudioSettings {
  sound?: boolean;
  soundVolume?: number;
  music?: boolean;
  musicVolume?: number;
  vibration?: boolean;
}

const preferences = new LocalPreferencesRepository();
let context: AudioContext | null = null;
let musicTimer: ReturnType<typeof setTimeout> | null = null;
let musicIndex = 0;
const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 587.33, 659.25, 783.99];

function audioContext(): AudioContext | null {
  if (context) return context;
  try {
    if (typeof AudioContext === 'undefined') return null;
    context = new AudioContext();
    return context;
  } catch {
    return null;
  }
}

function settings(): AudioSettings {
  try {
    return preferences.get<AudioSettings>('ui', {});
  } catch {
    return {};
  }
}

function playTone(frequency: number, duration: number, volume: number, waveform: OscillatorType): void {
  const audio = audioContext();
  if (!audio) return;
  void audio.resume();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime;
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export const AudioService = {
  unlock(): void {
    const audio = audioContext();
    if (!audio) return;
    void audio.resume().then(() => {
      const prefs = settings();
      if (prefs.music !== false) AudioService.setMusic(true, prefs.musicVolume ?? 35);
    }).catch(() => {
      // Audio remains unavailable until a later user gesture.
    });
  },

  playEffect(name: EffectName): void {
    const prefs = settings();
    if (prefs.sound === false) return;
    const volume = Math.max(0, Math.min(1, (prefs.soundVolume ?? 70) / 100)) * 0.22;
    if (volume <= 0) return;
    const tones: Record<EffectName, readonly [number, number, OscillatorType][]> = {
      place: [[720, 0.11, 'triangle']],
      capture: [[420, 0.13, 'sine'], [310, 0.18, 'sine']],
      win: [[523.25, 0.18, 'sine'], [659.25, 0.18, 'sine'], [783.99, 0.32, 'sine']],
      lose: [[392, 0.2, 'sine'], [329.63, 0.2, 'sine'], [261.63, 0.35, 'sine']],
    };
    for (const [index, [frequency, duration, waveform]] of tones[name].entries()) {
      if (index > 0) {
        globalThis.setTimeout(() => playTone(frequency, duration, volume, waveform), index * 130);
      } else {
        playTone(frequency, duration, volume, waveform);
      }
    }
  },

  setMusic(enabled: boolean, volume = 35): void {
    if (musicTimer) globalThis.clearTimeout(musicTimer);
    musicTimer = null;
    if (!enabled) return;
    const audio = audioContext();
    if (!audio) return;
    void audio.resume();
    musicIndex = 0;
    const playNext = (): void => {
      const prefs = settings();
      if (prefs.music === false) {
        musicTimer = null;
        return;
      }
      const level = Math.max(0, Math.min(1, volume / 100)) * 0.075;
      playTone(melody[musicIndex % melody.length] ?? 523.25, 0.28, level, 'sine');
      musicIndex += 1;
      musicTimer = globalThis.setTimeout(playNext, 360);
    };
    playNext();
  },

  vibrate(milliseconds = 35): void {
    const prefs = settings();
    if (!prefs.vibration || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(Math.max(0, Math.min(500, Math.round(milliseconds))));
    } catch {
      // Unsupported or permission-blocked vibration must never interrupt a move.
    }
  },
};
