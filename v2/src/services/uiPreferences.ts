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
  const keys = [
    'theme', 'sound', 'soundVol', 'music', 'musicVol', 'vibrate', 'face',
    'marks', 'coords', 'threatWarn', 'bar', 'fly', 'quietHalf', 'timeLimit',
  ];
  if (!keys.some((key) => repository.hasLegacy(key))) return null;

  const legacyTheme = repository.getLegacy<unknown>('theme', 0);
  const legacyQuietHalf = repository.getLegacy<unknown>('quietHalf', 50);
  const legacySoundVolume = repository.getLegacy<unknown>('soundVol', 100);
  const legacyMusicVolume = repository.getLegacy<unknown>('musicVol', 35);
  const legacyTimeLimit = repository.getLegacy<unknown>('timeLimit', 0);
  const volume = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : fallback;
  const seconds = typeof legacyTimeLimit === 'number' && Number.isFinite(legacyTimeLimit)
    ? Math.max(0, legacyTimeLimit)
    : DEFAULT_UI_PREFERENCES.timeLimit;

  return {
    theme: legacyTheme === 1 ? 'dark' : legacyTheme === 2 ? 'green' : 'light',
    sound: repository.getLegacy<boolean>('sound', true) === false ? false : true,
    soundVolume: volume(legacySoundVolume, DEFAULT_UI_PREFERENCES.soundVolume),
    music: repository.getLegacy<boolean>('music', true) === false ? false : true,
    musicVolume: volume(legacyMusicVolume, DEFAULT_UI_PREFERENCES.musicVolume),
    vibration: repository.getLegacy<boolean>('vibrate', true) !== false,
    faceToFace: repository.getLegacy<boolean>('face', false) === true,
    piecePatterns: repository.getLegacy<boolean>('marks', true) !== false,
    coordinates: repository.getLegacy<boolean>('coords', true) !== false,
    threatWarning: repository.getLegacy<boolean>('threatWarn', false) === true,
    evaluationBar: repository.getLegacy<boolean>('bar', true) !== false,
    flyAllowed: repository.getLegacy<boolean>('fly', true) !== false,
    quietLimit: legacyQuietHalf === 30 ? 60 : legacyQuietHalf === 50 ? 100 : DEFAULT_UI_PREFERENCES.quietLimit,
    timeLimit: seconds,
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
