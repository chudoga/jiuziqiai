import { defineStore } from 'pinia';

export type PieceColor = 'red' | 'black';

interface HomeEngineState {
  aiMask: number;
}

const COLOR_BIT: Record<PieceColor, number> = {
  red: 1,
  black: 2,
};

export const useHomeEngineStore = defineStore('homeEngine', {
  state: (): HomeEngineState => ({
    // 0 = off, 1 = red, 2 = black, 3 = both.
    aiMask: 0,
  }),
  actions: {
    setAiMask(mask: number) {
      if (!Number.isInteger(mask) || mask < 0 || mask > 3) {
        throw new RangeError('home AI mask must be an integer from 0 to 3');
      }
      this.aiMask = mask;
    },
    setColorEnabled(color: PieceColor, enabled: boolean) {
      const bit = COLOR_BIT[color];
      this.aiMask = enabled ? this.aiMask | bit : this.aiMask & ~bit;
    },
  },
});
