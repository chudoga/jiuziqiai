import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStorageDatabase } from '../storage/injection';
import { GameRepository } from '../storage/repositories';

export function useGamePersistence(defaultName: string) {
  const router = useRouter();
  const repository = new GameRepository(useStorageDatabase());
  const saveName = ref(defaultName);
  const saveMessage = ref('');
  const savedGameId = ref<string | null>(null);
  const saving = ref(false);

  async function saveRecovery(serialized: string): Promise<void> {
    await repository.save('play-recovery', '未完成对局自动存档', serialized);
  }

  async function loadRecovery(): Promise<string | null> {
    const record = await repository.getRecord('play-recovery');
    if (!record) return null;
    const game = await repository.load('play-recovery');
    if (!game || game.isOver || game.steps === 0) return null;
    return game.serialize();
  }

  async function clearRecovery(): Promise<void> {
    await repository.delete('play-recovery');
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

  return { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay, saveRecovery, loadRecovery, clearRecovery };
}
