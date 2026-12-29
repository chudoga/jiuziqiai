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

export function readUiPreferences(): UiPreferences {
  const repository = new LocalPreferencesRepository();
  try {
    const stored = repository.get<Partial<UiPreferences>>('ui', {});
    const preferences = { ...DEFAULT_UI_PREFERENCES, ...stored };
    repository.set('ui', preferences);
    const schemaVersion = repository.get<number>('schemaVersion', 0);
    if (!Number.isInteger(schemaVersion) || schemaVersion < 2) {
      repository.set('schemaVersion', 2);
    }
    return preferences;
  } catch {
    return { ...DEFAULT_UI_PREFERENCES };
  }
}

export function useUiPreferences() {
  const preferences = ref<UiPreferences>(readUiPreferences());
  const localRepository = new LocalPreferencesRepository();
  const settingsRepository = new SettingsRepository(useStorageDatabase());
  onMounted(async () => {
    let local: Partial<UiPreferences> | null = null;
    try {
      local = localRepository.get<Partial<UiPreferences> | null>('ui', null);
    } catch {
      // Continue to the IndexedDB mirror if localStorage is blocked.
    }
    if (!local || Object.keys(local).length === 0) {
      try {
        const mirrored = await settingsRepository.get<Partial<UiPreferences> | null>('ui-preferences', null);
        if (mirrored && typeof mirrored === 'object') {
          preferences.value = { ...DEFAULT_UI_PREFERENCES, ...mirrored };
          try {
            localRepository.set('ui', preferences.value);
          } catch {
            // IndexedDB remains the recovery source when localStorage is unavailable.
          }
        } else {
          preferences.value = readUiPreferences();
        }
      } catch {
        preferences.value = readUiPreferences();
      }
    } else {
      preferences.value = { ...DEFAULT_UI_PREFERENCES, ...local };
    }
    try {
      await settingsRepository.set('ui-preferences', { ...preferences.value });
    } catch {
      // Local preferences remain available if IndexedDB cannot be opened.
    }
    globalThis.document.documentElement.dataset.theme = preferences.value.theme;
  });
  return { preferences };
}
