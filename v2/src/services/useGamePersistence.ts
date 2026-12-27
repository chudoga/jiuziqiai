import { ref } from 'vue';
import { useRouter } from 'vue-router';
import type { Game } from '../domain/game';
import { useStorageDatabase } from '../storage/injection';
import { GameRepository } from '../storage/repositories';

export function useGamePersistence(defaultName: string) {
  const router = useRouter();
  const repository = new GameRepository(useStorageDatabase());
  const saveName = ref(defaultName);
  const saveMessage = ref('');
  const savedGameId = ref<string | null>(null);
  const saving = ref(false);

  async function saveCurrentGame(game: Game): Promise<void> {
    if (saving.value) return;
    saving.value = true;
    try {
      const id = 'game-' + Date.now().toString(36);
      const name = saveName.value.trim() || defaultName;
      await repository.save(id, name, game.serialize());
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

  return { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay };
}
