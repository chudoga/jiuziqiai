import { onMounted, ref } from 'vue';
import { LocalPreferencesRepository } from '../storage/preferences';
import { useStorageDatabase } from '../storage/injection';
import { SettingsRepository } from '../storage/repositories';

export interface UiPreferences {
  theme: 'dark' | 'light' | 'green';
  sound: boolean;
  soundVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  faceToFace: boolean;
  piecePatterns: boolean;
  coordinates: boolean;
  threatWarning: boolean;
  evaluationBar: boolean;
  flyAllowed: boolean;
  quietLimit: number;
  timeLimit: number;
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  theme: 'light',
  sound: true,
  soundVolume: 100,
  music: true,
  musicVolume: 35,
  vibration: true,
  faceToFace: false,
  piecePatterns: true,
  coordinates: true,
  threatWarning: false,
  evaluationBar: true,
  flyAllowed: true,
  quietLimit: 100,
  timeLimit: 0,
};

/** Synchronous, read-only preferences for stores created before IndexedDB is ready. */
export function readUiPreferences(): UiPreferences {
  const repository = new LocalPreferencesRepository();
  try {
    const stored = repository.get<Partial<UiPreferences> | null>('ui', null);
    return { ...DEFAULT_UI_PREFERENCES, ...(stored ?? {}) };
  } catch {
    return { ...DEFAULT_UI_PREFERENCES };
  }
}

/**
 * Restore from the durable IndexedDB mirror before writing defaults back to
 * localStorage. A missing local key must never be mistaken for fresh defaults.
 */
function readLegacyUiPreferences(repository: LocalPreferencesRepository): Partial<UiPreferences> | null {
  const keys = ['theme', 'sound', 'soundVol', 'music', 'musicVol', 'vibrate', 'face', 'marks', 'coords', 'threatWarn', 'bar', 'fly', 'quietHalf', 'timeLimit'];
  if (!keys.some((key) => repository.hasLegacy(key))) return null;
  const get = <T>(key: string, fallback: T): T => repository.getLegacy<T>(key, fallback);
  const theme = get('theme', 0);
  const quietHalf = get('quietHalf', 50);
  const timeLimit = get('timeLimit', 0);
  const volume = (key: string, fallback: number): number => {
    const value = get(key, fallback);
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : fallback;
  };
  return {
    theme: theme === 1 ? 'dark' : theme === 2 ? 'green' : 'light',
    sound: get<boolean>('sound', true),
    soundVolume: volume('soundVol', 100),
    music: get<boolean>('music', true),
    musicVolume: volume('musicVol', 35),
    vibration: get<boolean>('vibrate', true),
    faceToFace: get<boolean>('face', false),
    piecePatterns: get<boolean>('marks', true),
    coordinates: get<boolean>('coords', true),
    threatWarning: get<boolean>('threatWarn', false),
    evaluationBar: get<boolean>('bar', true),
    flyAllowed: get<boolean>('fly', true),
    quietLimit: quietHalf === 30 ? 60 : quietHalf === 50 ? 100 : DEFAULT_UI_PREFERENCES.quietLimit,
    timeLimit: Number.isFinite(timeLimit) ? Math.max(0, timeLimit) : DEFAULT_UI_PREFERENCES.timeLimit,
  };
}

export async function restoreUiPreferences(
  localRepository: LocalPreferencesRepository,
  settingsRepository: SettingsRepository,
): Promise<UiPreferences> {
  let local: Partial<UiPreferences> | null = null;
  try {
    local = localRepository.get<Partial<UiPreferences> | null>('ui', null);
  } catch {
    // Continue to the IndexedDB mirror if localStorage is blocked.
  }

  let restored: Partial<UiPreferences> | null = null;
  if (local && typeof local === 'object' && Object.keys(local).length > 0) {
    restored = local;
  } else {
    try {
      const mirrored = await settingsRepository.get<Partial<UiPreferences> | null>('ui-preferences', null);
      if (mirrored && typeof mirrored === 'object') restored = mirrored;
    } catch {
      // Use defaults if the mirror is unavailable.
    }
  }

  // Import legacy 1.17 preferences only when neither 2.2 local nor IndexedDB
  // preferences exist. This is a read-only copy: legacy saves and keys survive.
  if (!restored) restored = readLegacyUiPreferences(localRepository);

  const preferences = { ...DEFAULT_UI_PREFERENCES, ...(restored ?? {}) };
  try {
    localRepository.set('ui', preferences);
    localRepository.set('schemaVersion', 2);
  } catch {
    // IndexedDB remains the recovery source when localStorage is unavailable.
  }
  try {
    await settingsRepository.set('ui-preferences', { ...preferences });
  } catch {
    // Local preferences remain available if IndexedDB cannot be opened.
  }
  return preferences;
}

export function useUiPreferences() {
  const preferences = ref<UiPreferences>(readUiPreferences());
  const localRepository = new LocalPreferencesRepository();
  const settingsRepository = new SettingsRepository(useStorageDatabase());
  onMounted(async () => {
    preferences.value = await restoreUiPreferences(localRepository, settingsRepository);
    globalThis.document.documentElement.dataset.theme = preferences.value.theme;
  });
  return { preferences };
}
