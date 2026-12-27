<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { usePlayStore } from '../../stores/playStore';

const play = usePlayStore();
const { difficulty, mode, aiMask } = storeToRefs(play);
</script>

<template>
  <section class="workspace-page">
    <p class="eyebrow">WORKSPACE / PLAY</p>
    <h1>对弈</h1>
    <p class="muted">对弈会话拥有独立设置，不会改写分析主页的引擎执红/执黑偏好。</p>
    <div class="settings-card">
      <label>
        对弈模式
        <select
          :value="mode"
          @change="play.setMode(($event.target as HTMLSelectElement).value as 'ai' | 'local-two-player')"
        >
          <option value="ai">人机对弈</option>
          <option value="local-two-player">本地双人</option>
        </select>
      </label>
      <label>
        难度
        <select
          :value="difficulty"
          @change="play.setDifficulty(($event.target as HTMLSelectElement).value as 'beginner' | 'intermediate' | 'master')"
        >
          <option value="beginner">入门</option>
          <option value="intermediate">高手</option>
          <option value="master">大师</option>
        </select>
      </label>
      <label>
        对弈 AI 控制位
        <select :value="aiMask" @change="play.setAiMask(Number(($event.target as HTMLSelectElement).value))">
          <option :value="0">双方关闭</option>
          <option :value="1">AI 执红</option>
          <option :value="2">AI 执黑</option>
          <option :value="3">双方 AI</option>
        </select>
      </label>
    </div>
  </section>
</template>
