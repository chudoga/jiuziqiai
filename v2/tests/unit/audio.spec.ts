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
