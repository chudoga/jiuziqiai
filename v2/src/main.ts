import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './app/App.vue';
import { router } from './app/router';
import './styles/base.css';
import { EngineClient } from './engine/client';
import { ENGINE_CLIENT_KEY } from './engine/injection';
import { installEngineSmokeHook } from './engine/test-hooks';
import { useEngineRuntimeStore } from './stores/engineRuntimeStore';

const app = createApp(App);

const engineClient = new EngineClient();
const pinia = createPinia();

app.use(pinia);
useEngineRuntimeStore(pinia).bindClient(engineClient);
app.provide(ENGINE_CLIENT_KEY, engineClient);
installEngineSmokeHook(engineClient);
app.onUnmount(() => engineClient.dispose());
app.use(router);
app.mount('#app');
