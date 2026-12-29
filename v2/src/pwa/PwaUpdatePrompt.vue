<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { registerPwa } from './register';

const updateAvailable = ref(false);
const announce = (): void => { updateAvailable.value = true; };
function applyUpdate(): void {
  globalThis.dispatchEvent(new Event('jiuziqi-pwa-apply-update'));
}

onMounted(() => {
  globalThis.addEventListener('jiuziqi-pwa-update', announce);
  void registerPwa();
});
onBeforeUnmount(() => {
  globalThis.removeEventListener('jiuziqi-pwa-update', announce);
});
</script>

<template>
  <aside v-if="updateAvailable" class="pwa-update-banner" role="status">
    <span>九子棋 AI 已有新版本，可以更新。</span>
    <button type="button" @click="applyUpdate">立即更新</button>
  </aside>
</template>

<style scoped>
.pwa-update-banner {
  pointer-events: none;
  position: fixed;
  z-index: 40;
  top: max(12px, env(safe-area-inset-top));
  right: max(12px, env(safe-area-inset-right));
  bottom: auto;
  left: auto;
  width: min(440px, calc(100vw - 24px));
  transform: none;
}

.pwa-update-banner button {
  pointer-events: auto;
}
</style>
