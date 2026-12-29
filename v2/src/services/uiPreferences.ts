import { onMounted, ref } from 'vue';
import { LocalPreferencesRepository } from '../storage/preferences';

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
  try {
    const stored = new LocalPreferencesRepository().get<Partial<UiPreferences>>('ui', {});
    return { ...DEFAULT_UI_PREFERENCES, ...stored };
  } catch {
    return { ...DEFAULT_UI_PREFERENCES };
  }
}

export function useUiPreferences() {
  const preferences = ref<UiPreferences>(readUiPreferences());
  onMounted(() => {
    preferences.value = readUiPreferences();
    globalThis.document.documentElement.dataset.theme = preferences.value.theme;
  });
  return { preferences };
}
