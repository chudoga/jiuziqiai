import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './app/App.vue';
import { router } from './app/router';
import { showBootError } from './app/bootError';
import './styles/base.css';
import { EngineClient } from './engine/client';
import { ENGINE_CLIENT_KEY } from './engine/injection';
import { installEngineSmokeHook } from './engine/test-hooks';
import { useEngineRuntimeStore } from './stores/engineRuntimeStore';
import { JiuziqiDatabase, STORAGE_DATABASE_KEY } from './storage';

const app = createApp(App);

const engineClient = new EngineClient();
const storageDatabase = new JiuziqiDatabase();
const pinia = createPinia();

app.use(pinia);
useEngineRuntimeStore(pinia).bindClient(engineClient);
app.provide(ENGINE_CLIENT_KEY, engineClient);
app.provide(STORAGE_DATABASE_KEY, storageDatabase);
const e2eEnabled = (import.meta.env as ImportMetaEnv & { readonly VITE_ENABLE_E2E?: string }).VITE_ENABLE_E2E === 'true';
if (e2eEnabled) installEngineSmokeHook(engineClient);
app.onUnmount(() => {
  engineClient.dispose();
  void storageDatabase.close();
});
app.use(router);
// Keep the loading text on screen until the first route has loaded.
router.isReady().then(() => app.mount('#app')).catch(showBootError);
