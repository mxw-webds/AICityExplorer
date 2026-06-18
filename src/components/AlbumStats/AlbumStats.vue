<template>
  <section
    class="album-stats"
    aria-label="统计信息"
  >
    <article>
      <span>探索世界</span>
      <strong>{{ stats.worldCount }}</strong>
    </article>
    <article>
      <span>发现地标</span>
      <strong>{{ stats.landmarkCount }}</strong>
    </article>
    <article>
      <span>隐藏地点</span>
      <strong>{{ stats.hiddenPlaceCount }}</strong>
    </article>
    <article>
      <span>稀有建筑</span>
      <strong>{{ stats.rareBuildingCount }}</strong>
    </article>
    <article>
      <span>发现事件</span>
      <strong>{{ stats.eventCount }}</strong>
    </article>
    <article>
      <span>总经验值</span>
      <strong>{{ stats.totalXp }}</strong>
    </article>
  </section>
</template>

<script setup lang="ts">
import type { AlbumStats } from '../../types/album'

defineProps<{
  stats: AlbumStats
}>()
</script>

<style scoped>
.album-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

article {
  min-height: 84px;
  padding: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.07);
}

span {
  display: block;
  color: #aab3c5;
  font-size: 13px;
}

strong {
  display: block;
  margin-top: 10px;
  color: #ffffff;
  font-size: 28px;
}

</style>
