<template>
  <main class="album-page">
    <header class="album-header">
      <div>
        <p class="eyebrow">
          我的世界
        </p>
        <h1>世界收藏</h1>
      </div>
      <RouterLink
        class="back-link"
        to="/world"
      >
        返回探索
      </RouterLink>
    </header>

    <AlbumStats :stats="albumStore.album.stats" />

    <nav
      class="tabs"
      aria-label="收藏分类"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="{ active: albumStore.activeTab === tab.id }"
        type="button"
        @click="albumStore.setActiveTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <section class="album-section">
      <template v-if="albumStore.activeTab === 'worlds'">
        <div
          v-if="albumStore.album.worlds.length > 0"
          class="grid"
        >
          <article
            v-for="world in albumStore.album.worlds"
            :key="world.saveId"
            class="album-card"
          >
            <p class="card-label">
              {{ getThemeLabel(world.theme) }}
            </p>
            <h2>{{ world.name }}</h2>
            <dl>
              <div>
                <dt>创建时间</dt>
                <dd>{{ formatDate(world.createdAt) }}</dd>
              </div>
              <div>
                <dt>Seed</dt>
                <dd>{{ world.seed }}</dd>
              </div>
            </dl>
            <details>
              <summary>查看详情</summary>
              <p>
                最近保存：{{ formatDate(world.updatedAt) }}
              </p>
              <p>
                存档：{{ world.saveId }}
              </p>
            </details>
          </article>
        </div>
        <p
          v-else
          class="empty"
        >
          暂无世界
        </p>
      </template>

      <template v-if="albumStore.activeTab === 'landmarks'">
        <div
          v-if="albumStore.album.landmarks.length > 0"
          class="list"
        >
          <article
            v-for="landmark in albumStore.album.landmarks"
            :key="landmark.id"
            class="album-row"
          >
            <div>
              <h2>{{ landmark.name }}</h2>
              <p>{{ getThemeLabel(landmark.theme) }}</p>
            </div>
            <time>{{ formatDate(landmark.firstDiscoveredAt) }}</time>
          </article>
        </div>
        <p
          v-else
          class="empty"
        >
          暂无地标
        </p>
      </template>

      <template v-if="albumStore.activeTab === 'events'">
        <div
          v-if="albumStore.album.events.length > 0"
          class="list"
        >
          <article
            v-for="event in albumStore.album.events"
            :key="event.id"
            class="album-row"
          >
            <div>
              <span :class="['rarity', event.rarity]">{{ getRarityLabel(event.rarity) }}</span>
              <h2>{{ event.name }}</h2>
              <p>{{ getThemeLabel(event.theme) }}</p>
            </div>
            <time>{{ formatDate(event.firstDiscoveredAt) }}</time>
          </article>
        </div>
        <p
          v-else
          class="empty"
        >
          暂无发现记录
        </p>
      </template>

      <template v-if="albumStore.activeTab === 'screenshots'">
        <div
          v-if="albumStore.album.screenshots.length > 0"
          class="screenshot-grid"
        >
          <article
            v-for="screenshot in albumStore.album.screenshots"
            :key="screenshot.id"
            class="screenshot-card"
          >
            <img
              :alt="`${screenshot.worldName} 截图`"
              :src="screenshot.imageUrl"
            >
            <div>
              <h2>{{ screenshot.worldName }}</h2>
              <p>{{ getThemeLabel(screenshot.theme) }}</p>
              <time>{{ formatDate(screenshot.createdAt) }}</time>
            </div>
          </article>
        </div>
        <p
          v-else
          class="empty"
        >
          暂无截图，按 P 开始拍照
        </p>
      </template>

      <template v-if="albumStore.activeTab === 'stats'">
        <AlbumStats :stats="albumStore.album.stats" />
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import AlbumStats from '../../components/AlbumStats/AlbumStats.vue'
import { useAlbumStore } from '../../stores/albumStore'
import type { AlbumTab } from '../../types/album'
import type { DiscoveryRarity } from '../../types/discover'
import type { WorldTheme } from '../../types/blueprint'

const albumStore = useAlbumStore()

const tabs: { id: AlbumTab; label: string }[] = [
  { id: 'worlds', label: '世界' },
  { id: 'landmarks', label: '地标' },
  { id: 'events', label: '发现事件' },
  { id: 'screenshots', label: '截图' },
  { id: 'stats', label: '统计' },
]

onMounted(() => {
  albumStore.refresh()
})

function getThemeLabel(theme: WorldTheme): string {
  if (theme === 'cyberpunk') return '赛博朋克'
  if (theme === 'future_city') return '未来城市'
  if (theme === 'cultivation') return '修仙世界'
  if (theme === 'steampunk') return '蒸汽朋克'

  return '海边小镇'
}

function getRarityLabel(rarity: DiscoveryRarity): string {
  if (rarity === 'legendary') return 'Legendary'
  if (rarity === 'rare') return 'Rare'
  if (rarity === 'common') return 'Common'

  return 'Hidden'
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp)
}
</script>

<style scoped>
.album-page {
  min-height: 100vh;
  padding: 28px;
  background:
    radial-gradient(circle at 12% 18%, rgba(77, 255, 184, 0.12), transparent 28%),
    #0b0f19;
  color: #ffffff;
}

.album-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
}

.album-header h1,
.album-header p {
  margin: 0;
}

.album-header h1 {
  margin-top: 4px;
  font-size: 28px;
}

.eyebrow {
  color: #4dffb8;
  font-size: 13px;
}

.back-link {
  padding: 9px 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 6px;
  color: #ffffff;
  text-decoration: none;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0;
}

.tabs button {
  height: 34px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  color: #dbe5f8;
  cursor: pointer;
}

.tabs button.active {
  border-color: rgba(77, 255, 184, 0.54);
  background: rgba(77, 255, 184, 0.16);
  color: #ffffff;
}

.album-section {
  min-height: 340px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.72);
  backdrop-filter: blur(16px);
}

.grid,
.screenshot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}

.album-card,
.album-row,
.screenshot-card {
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
}

.album-card,
.screenshot-card div {
  padding: 14px;
}

.album-card h2,
.album-card p,
.album-row h2,
.album-row p,
.screenshot-card h2,
.screenshot-card p {
  margin: 0;
}

.card-label,
.album-row p,
.screenshot-card p,
dt,
time {
  color: #aab3c5;
  font-size: 12px;
}

.album-card h2,
.album-row h2,
.screenshot-card h2 {
  margin-top: 5px;
  font-size: 17px;
}

.screenshot-card {
  overflow: hidden;
}

.screenshot-card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: #050812;
}

dl {
  display: grid;
  gap: 8px;
  margin: 14px 0 0;
}

dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

dt,
dd {
  margin: 0;
}

dd {
  overflow-wrap: anywhere;
  color: #ffffff;
  text-align: right;
}

details {
  margin-top: 12px;
  color: #cfd8ea;
  font-size: 12px;
}

summary {
  cursor: pointer;
}

.list {
  display: grid;
  gap: 10px;
}

.album-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 12px 14px;
}

.rarity {
  display: inline-block;
  min-width: 76px;
  padding: 3px 7px;
  border-radius: 6px;
  color: #081018;
  font-size: 11px;
  text-align: center;
}

.rarity.common {
  background: #4dffb8;
}

.rarity.rare {
  background: #ffd166;
}

.rarity.legendary {
  background: #c5a3ff;
}

.empty {
  display: grid;
  min-height: 220px;
  margin: 0;
  place-items: center;
  color: #aab3c5;
  font-size: 15px;
}

@media (max-width: 640px) {
  .album-page {
    padding: 18px;
  }

  .album-header,
  .album-row {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
