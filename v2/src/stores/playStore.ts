import { defineStore } from 'pinia';
import type { PieceColor } from './homeEngineStore';

export type PlayDifficulty = 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'master';
export type PlayMode = 'ai' | 'local-two-player';

interface PlayState {
  aiMask: number;
  difficulty: PlayDifficulty;
  mode: PlayMode;
  humanColor: PieceColor;
}

export const usePlayStore = defineStore('play', {
  state: (): PlayState => ({
    // This is a play-session setting, not the home-page preference.
    aiMask: 2,
    difficulty: 'master',
    mode: 'ai',
    humanColor: 'red',
  }),
  actions: {
    setAiMask(mask: number) {
      if (!Number.isInteger(mask) || mask < 0 || mask > 3) {
        throw new RangeError('play AI mask must be an integer from 0 to 3');
      }
      this.aiMask = mask;
    },
    setDifficulty(difficulty: PlayDifficulty) {
      this.difficulty = difficulty;
    },
    setMode(mode: PlayMode) {
      this.mode = mode;
    },
    setHumanColor(color: PieceColor) {
      this.humanColor = color;
    },
  },
});
