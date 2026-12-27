<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="workspace-page">
    <p class="eyebrow">WORKSPACE / RESEARCH</p>
    <h1>研究工作区</h1>
    <p class="muted">当前研究 ID：{{ route.params.id }}。新格式存储和分支模型将在数据层阶段实现。</p>
  </section>
</template>
