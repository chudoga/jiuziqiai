import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import type { AnalysisLine } from '../engine/search';

export const useAnalysisStore = defineStore('analysis', () => {
  // Visual analysis mode is independent from the always-on live engine analysis.
  const enabled = ref(false);
  const liveAnalysisEnabled = ref(true);
  const showArrows = ref(true);
  const multiPV = ref(3);
  const depth = ref(5);
  const timeBudgetMs = ref(1200);
  const isAnalyzing = ref(false);
  const lines = shallowRef<AnalysisLine[]>([]);
  const score = computed(() => lines.value[0]?.score ?? null);
  const bestLine = computed(() => lines.value[0] ?? null);

  function setEnabled(value: boolean): void {
    enabled.value = value;
  }

  function setLiveAnalysisEnabled(value: boolean): void {
    liveAnalysisEnabled.value = value;
    if (!value) isAnalyzing.value = false;
  }

  function setShowArrows(value: boolean): void {
    showArrows.value = value;
  }

  function setMultiPV(value: number): void {
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new RangeError('Multi-PV must be an integer from 1 to 5');
    }
    multiPV.value = value;
  }

  function setDepth(value: number): void {
    if (!Number.isInteger(value) || value < 1 || value > 32) {
      throw new RangeError('Analysis depth must be an integer from 1 to 32');
    }
    depth.value = value;
  }

  function setTimeBudget(value: number): void {
    if (!Number.isInteger(value) || value < 100 || value > 120_000) {
      throw new RangeError('Analysis time budget must be between 100 and 120000 ms');
    }
    timeBudgetMs.value = value;
  }

  function setAnalyzing(value: boolean): void {
    isAnalyzing.value = value;
  }

  function setLines(next: AnalysisLine[], finished = true): void {
    lines.value = next.map((line) => ({ ...line, pv: line.pv.map((move) => ({ ...move })) }));
    if (finished) isAnalyzing.value = false;
  }

  function clear(): void {
    lines.value = [];
    isAnalyzing.value = false;
  }

  return {
    enabled,
    liveAnalysisEnabled,
    showArrows,
    multiPV,
    depth,
    timeBudgetMs,
    isAnalyzing,
    lines,
    score,
    bestLine,
    setEnabled,
    setLiveAnalysisEnabled,
    setShowArrows,
    setMultiPV,
    setDepth,
    setTimeBudget,
    setAnalyzing,
    setLines,
    clear,
  };
});
