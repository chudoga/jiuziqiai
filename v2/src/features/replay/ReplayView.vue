<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="workspace-page">
    <p class="eyebrow">WORKSPACE / REPLAY</p>
    <h1>棋谱回放</h1>
    <p class="muted">当前棋谱 ID：{{ route.params.id }}。回放数据层将在后续阶段迁移。</p>
  </section>
</template>
