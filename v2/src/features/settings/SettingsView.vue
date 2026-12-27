<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { LocalPreferencesRepository } from '../../storage/preferences';
import { AudioService } from '../../services/audio';

interface Preferences {
  theme: 'dark' | 'light' | 'green';
  sound: boolean;
  soundVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  coordinates: boolean;
  threatWarning: boolean;
  flyAllowed: boolean;
  quietLimit: number;
}
const repository = new LocalPreferencesRepository();
const preferences = reactive<Preferences>({
  theme: 'dark', sound: true, soundVolume: 70, music: false, musicVolume: 35,
  vibration: false, coordinates: false, threatWarning: true, flyAllowed: true, quietLimit: 100,
});
function applyTheme(): void {
  globalThis.document.documentElement.dataset.theme = preferences.theme;
}
onMounted(() => {
  const saved = repository.get<Partial<Preferences>>('ui', {});
  Object.assign(preferences, saved);
  applyTheme();
  if (preferences.music) AudioService.setMusic(true, preferences.musicVolume);
});
watch(preferences, (value) => {
  repository.set('ui', { ...value });
  applyTheme();
}, { deep: true });
watch(() => preferences.music, (enabled) => AudioService.setMusic(enabled, preferences.musicVolume));
watch(() => preferences.musicVolume, (volume) => {
  if (preferences.music) AudioService.setMusic(true, volume);
});
function previewSound(): void {
  AudioService.playEffect('place');
}
function previewMusic(): void {
  preferences.music = !preferences.music;
}
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading"><div><p class="eyebrow">WORKSPACE / SETTINGS</p><h1>设置</h1>
      <p class="muted">偏好保存在独立的 2.0 localStorage 命名空间中，不读取 1.17 设置。</p></div></div>
    <div class="settings-card preferences-grid">
      <label>界面主题
        <select v-model="preferences.theme"><option value="dark">深色</option><option value="light">浅色</option><option value="green">青绿</option></select>
      </label>
      <label class="toggle-setting"><input v-model="preferences.sound" type="checkbox" /> 对局音效</label>
      <label>音效音量 <output>{{ preferences.soundVolume }}%</output>
        <input v-model.number="preferences.soundVolume" type="range" min="0" max="100" />
      </label>
      <button type="button" @click="previewSound">试听音效</button>
      <label class="toggle-setting"><input v-model="preferences.music" type="checkbox" /> 背景音乐</label>
      <label>音乐音量 <output>{{ preferences.musicVolume }}%</output>
        <input v-model.number="preferences.musicVolume" type="range" min="0" max="100" />
      </label>
      <button type="button" @click="previewMusic">{{ preferences.music ? '停止背景音乐' : '试听背景音乐' }}</button>
      <label class="toggle-setting"><input v-model="preferences.vibration" type="checkbox" /> 震动反馈（设备支持时）</label>
      <label class="toggle-setting"><input v-model="preferences.coordinates" type="checkbox" /> 棋盘坐标</label>
      <label class="toggle-setting"><input v-model="preferences.threatWarning" type="checkbox" /> 成三威胁预警</label>
      <label class="toggle-setting"><input v-model="preferences.flyAllowed" type="checkbox" /> 剩余 3 子时允许飞子</label>
      <label>无吃子和棋限步
        <select v-model.number="preferences.quietLimit"><option :value="60">60 半回合</option><option :value="100">100 半回合</option><option :value="150">150 半回合</option></select>
      </label>
    </div>
    <p class="muted">音效与背景音乐由 Web Audio 合成，无需下载音频文件。坐标、威胁预警、飞子和限步选项已保存，尚需在各业务视图接入后生效。</p>
  </section>
</template>
