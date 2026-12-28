import { ref, watch } from 'vue';
import { LocalPreferencesRepository } from '../storage/preferences';

export interface LayoutPreferences {
  boardAlign: 'left' | 'center' | 'right';
  showEngine: boolean;
  showChart: boolean;
  showNotation: boolean;
}

export const DEFAULT_LAYOUT: LayoutPreferences = {
  boardAlign: 'center',
  showEngine: true,
  showChart: true,
  showNotation: true,
};

export function readLayoutPreferences(): LayoutPreferences {
  try {
    const stored = new LocalPreferencesRepository().get<Partial<LayoutPreferences> | null>('layout', null);
    const boolOr = (value: unknown, fallback: boolean): boolean =>
      typeof value === 'boolean' ? value : fallback;
    const align = stored?.boardAlign;
    return {
      boardAlign: align === 'left' || align === 'right' ? align : 'center',
      showEngine: boolOr(stored?.showEngine, true),
      showChart: boolOr(stored?.showChart, true),
      showNotation: boolOr(stored?.showNotation, true),
    };
  } catch {
    return { ...DEFAULT_LAYOUT };
  }
}

export function useLayoutPreferences() {
  const layout = ref<LayoutPreferences>(readLayoutPreferences());
  watch(layout, (value) => {
    try {
      new LocalPreferencesRepository().set('layout', value);
    } catch {
      // Layout still applies for this visit when storage is unavailable.
    }
  }, { deep: true });
  return { layout };
}


export type AnalysisMobileTab = 'notation' | 'chart' | 'engine';

export function readAnalysisMobileTab(): AnalysisMobileTab {
  try {
    const value = new LocalPreferencesRepository().get<unknown>('analysisMobileTab', 'notation');
    return value === 'chart' || value === 'engine' ? value : 'notation';
  } catch {
    return 'notation';
  }
}

export function useAnalysisMobileTab() {
  const activeTab = ref<AnalysisMobileTab>(readAnalysisMobileTab());
  watch(activeTab, (value) => {
    try {
      new LocalPreferencesRepository().set('analysisMobileTab', value);
    } catch {
      // The selected tab still applies for this visit when storage is unavailable.
    }
  });
  return { activeTab };
}
