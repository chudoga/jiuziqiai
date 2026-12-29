import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStorageDatabase } from '../storage/injection';
import { GameRepository } from '../storage/repositories';
import type { PlayDifficulty, PlayMode, PlayColorChoice } from '../stores/playStore';
import type { PieceColor } from '../stores/homeEngineStore';

export interface PlayRecoverySettings {
  mode: PlayMode;
  difficulty: PlayDifficulty;
  humanColorChoice: PlayColorChoice;
  humanColor: PieceColor;
  clockRemaining?: [number, number];
  matchId?: string;
  matchStartedAt?: number;
}

const RECOVERY_SETTINGS_KEY = 'jiuziqi.v2.play-recovery-settings';

export function useGamePersistence(defaultName: string) {
  const router = useRouter();
  const repository = new GameRepository(useStorageDatabase());
  const saveName = ref(defaultName);
  const saveMessage = ref('');
  const savedGameId = ref<string | null>(null);
  const saving = ref(false);

  function saveRecoverySettings(settings: PlayRecoverySettings): void {
    try {
      globalThis.localStorage.setItem(RECOVERY_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // The IndexedDB game save remains usable if browser storage is unavailable.
    }
  }

  async function saveRecovery(serialized: string, settings?: PlayRecoverySettings): Promise<void> {
    await repository.save('play-recovery', '未完成对局自动存档', serialized);
    if (settings) saveRecoverySettings(settings);
  }

  async function loadRecovery(): Promise<{ serialized: string; settings: PlayRecoverySettings | null } | null> {
    const record = await repository.getRecord('play-recovery');
    if (!record) return null;
    const game = await repository.load('play-recovery');
    if (!game || game.isOver || game.steps === 0) return null;
    let settings: PlayRecoverySettings | null = null;
    try {
      const raw = globalThis.localStorage.getItem(RECOVERY_SETTINGS_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (
          typeof parsed === 'object' && parsed !== null &&
          'mode' in parsed && (parsed.mode === 'ai' || parsed.mode === 'local-two-player') &&
          'difficulty' in parsed &&
          ['beginner', 'novice', 'intermediate', 'advanced', 'master'].includes(String(parsed.difficulty)) &&
          'humanColorChoice' in parsed &&
          ['red', 'random', 'black'].includes(String(parsed.humanColorChoice)) &&
          'humanColor' in parsed && (parsed.humanColor === 'red' || parsed.humanColor === 'black') &&
          (!('matchId' in parsed) || typeof parsed.matchId === 'string') &&
          (!('matchStartedAt' in parsed) || (typeof parsed.matchStartedAt === 'number' && Number.isFinite(parsed.matchStartedAt) && parsed.matchStartedAt >= 0)) &&
          (!('clockRemaining' in parsed) || (
            Array.isArray(parsed.clockRemaining) && parsed.clockRemaining.length === 2 &&
            parsed.clockRemaining.every((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0)
          ))
        ) {
          settings = parsed as PlayRecoverySettings;
        }
      }
    } catch {
      settings = null;
    }
    return { serialized: game.serialize(), settings };
  }

  async function clearRecovery(): Promise<void> {
    await repository.delete('play-recovery');
    try {
      globalThis.localStorage.removeItem(RECOVERY_SETTINGS_KEY);
    } catch {
      // Nothing else is required when browser storage is unavailable.
    }
  }

  async function saveCurrentGame(serialized: string): Promise<void> {
    if (saving.value) return;
    saving.value = true;
    try {
      const id = 'game-' + Date.now().toString(36);
      const name = saveName.value.trim() || defaultName;
      await repository.save(id, name, serialized);
      savedGameId.value = id;
      saveMessage.value = '棋局已保存。';
    } catch (error) {
      saveMessage.value = error instanceof Error ? error.message : '保存棋局失败。';
    } finally {
      saving.value = false;
    }
  }

  function openSavedReplay(): void {
    if (savedGameId.value) void router.push('/replay/' + encodeURIComponent(savedGameId.value));
  }

  return { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay, saveRecovery, saveRecoverySettings, loadRecovery, clearRecovery };
}
