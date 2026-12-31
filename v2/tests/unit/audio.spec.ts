import { afterEach, describe, expect, it, vi } from 'vitest';

function installPreferences(value: unknown): void {
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => key === 'jiuziqi.v2.ui' ? JSON.stringify(value) : null,
    setItem: vi.fn(),
    removeItem: vi.fn(),
    key: () => null,
    length: 0,
  });
}

describe('AudioService vibration feedback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('vibrates for an enabled preference and clamps the requested duration', async () => {
    installPreferences({ vibration: true });
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    const { AudioService } = await import('../../src/services/audio');

    AudioService.vibrate(900);

    expect(vibrate).toHaveBeenCalledOnce();
    expect(vibrate).toHaveBeenCalledWith(500);
  });

  it('does not vibrate when the preference is disabled', async () => {
    installPreferences({ vibration: false });
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    const { AudioService } = await import('../../src/services/audio');

    AudioService.vibrate();

    expect(vibrate).not.toHaveBeenCalled();
  });

  it('silently handles devices without the vibration API', async () => {
    installPreferences({ vibration: true });
    vi.stubGlobal('navigator', {});
    const { AudioService } = await import('../../src/services/audio');

    expect(() => AudioService.vibrate()).not.toThrow();
  });

  it('silently handles a vibration API that throws', async () => {
    installPreferences({ vibration: true });
    vi.stubGlobal('navigator', { vibrate: vi.fn(() => { throw new Error('blocked'); }) });
    const { AudioService } = await import('../../src/services/audio');

    expect(() => AudioService.vibrate()).not.toThrow();
  });
});

function installAudioContext() {
  const oscillators: Array<{
    type: string;
    frequency: { setValueAtTime: ReturnType<typeof vi.fn> };
    connect: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  }> = [];
  const createOscillator = vi.fn(() => {
    const oscillator = {
      type: 'sine',
      frequency: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    oscillators.push(oscillator);
    return oscillator;
  });
  const createGain = vi.fn(() => ({
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    connect: vi.fn(),
  }));
  const audio = {
    currentTime: 0,
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    createOscillator,
    createGain,
  };
  vi.stubGlobal('AudioContext', vi.fn(function MockAudioContext() { return audio; }));
  return { oscillators, createOscillator, createGain };
}

describe('AudioService synthesized sound and music', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('synthesizes placement and capture tones with their expected pitches', async () => {
    installPreferences({ sound: true, soundVolume: 100 });
    const { oscillators, createOscillator, createGain } = installAudioContext();
    vi.useFakeTimers();
    const { AudioService } = await import('../../src/services/audio');

    AudioService.playEffect('place');
    AudioService.playEffect('capture');
    vi.runAllTimers();

    expect(createOscillator).toHaveBeenCalledTimes(3);
    expect(createGain).toHaveBeenCalledTimes(3);
    expect(oscillators.map((item) => item.frequency.setValueAtTime.mock.calls[0]?.[0]))
      .toEqual([720, 420, 310]);
  });

  it('does not create audio when effects are disabled or volume is zero', async () => {
    installPreferences({ sound: false, soundVolume: 100 });
    const first = installAudioContext();
    const { AudioService } = await import('../../src/services/audio');
    AudioService.playEffect('place');
    expect(first.createOscillator).not.toHaveBeenCalled();

    vi.resetModules();
    installPreferences({ sound: true, soundVolume: 0 });
    const second = installAudioContext();
    const { AudioService: muted } = await import('../../src/services/audio');
    muted.playEffect('place');
    expect(second.createOscillator).not.toHaveBeenCalled();
  });

  it('loops background notes and stops scheduling when music is disabled', async () => {
    installPreferences({ music: true, musicVolume: 35 });
    const { oscillators, createOscillator } = installAudioContext();
    vi.useFakeTimers();
    const { AudioService } = await import('../../src/services/audio');

    AudioService.setMusic(true, 35);
    expect(createOscillator).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(360);
    expect(createOscillator).toHaveBeenCalledTimes(2);
    AudioService.setMusic(false);
    vi.advanceTimersByTime(720);
    expect(createOscillator).toHaveBeenCalledTimes(2);
    expect(oscillators[0]?.frequency.setValueAtTime).toHaveBeenCalledWith(523.25, 0);
  });
});
