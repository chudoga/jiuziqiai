import { defineStore } from 'pinia';
import type { PieceColor } from './homeEngineStore';

export type PlayDifficulty = 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'master';
export type PlayMode = 'ai' | 'local-two-player';
export type PlayColorChoice = PieceColor | 'random';

export function engineLevelForDifficulty(difficulty: PlayDifficulty): 0 | 1 | 2 | 3 | 4 {
  switch (difficulty) {
    case 'beginner': return 0;
    case 'novice': return 1;
    case 'intermediate': return 2;
    case 'advanced': return 3;
    case 'master': return 4;
    default: return 4;
  }
}

interface PlayState {
  aiMask: number;
  difficulty: PlayDifficulty;
  mode: PlayMode;
  humanColor: PieceColor;
  humanColorChoice: PlayColorChoice;
}

function randomColor(): PieceColor {
  return Math.random() < 0.5 ? 'red' : 'black';
}

function aiMaskForHuman(color: PieceColor): number {
  return color === 'red' ? 2 : 1;
}

export const usePlayStore = defineStore('play', {
  state: (): PlayState => ({
    // The 1.17 default is random; the actual color is resolved when the
    // play workspace starts, without touching the homepage AI preferences.
    aiMask: 2,
    difficulty: 'master',
    mode: 'ai',
    humanColor: 'red',
    humanColorChoice: 'random',
  }),
  actions: {
    setAiMask(mask: number) {
      if (!Number.isInteger(mask) || mask < 0 || mask > 3) {
        throw new RangeError('play AI mask must be an integer from 0 to 3');
      }
      this.aiMask = this.mode === 'local-two-player' ? 0 : mask;
    },
    setDifficulty(difficulty: PlayDifficulty) {
      this.difficulty = difficulty;
    },
    setMode(mode: PlayMode) {
      this.mode = mode;
      this.aiMask = mode === 'local-two-player' ? 0 : aiMaskForHuman(this.humanColor);
    },
    setHumanColorChoice(choice: PlayColorChoice) {
      this.humanColorChoice = choice;
      this.humanColor = choice === 'random' ? randomColor() : choice;
      this.aiMask = this.mode === 'local-two-player' ? 0 : aiMaskForHuman(this.humanColor);
    },
    resolveRandomHumanColor(): PieceColor {
      if (this.humanColorChoice === 'random') {
        this.humanColor = randomColor();
        this.aiMask = this.mode === 'local-two-player' ? 0 : aiMaskForHuman(this.humanColor);
      }
      return this.humanColor;
    },
    restoreSessionSettings(settings: {
      mode: PlayMode;
      difficulty: PlayDifficulty;
      humanColorChoice: PlayColorChoice;
      humanColor: PieceColor;
    }) {
      this.mode = settings.mode;
      this.difficulty = settings.difficulty;
      this.humanColorChoice = settings.humanColorChoice;
      this.humanColor = settings.humanColor;
      this.aiMask = settings.mode === 'local-two-player' ? 0 : aiMaskForHuman(settings.humanColor);
    },
    setHumanColor(color: PieceColor) {
      this.setHumanColorChoice(color);
    },
  },
});
