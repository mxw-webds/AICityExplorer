<template>
  <main class="share-page">
    <header class="share-header">
      <div>
        <p class="eyebrow">
          世界分享
        </p>
        <h1>分享与导入</h1>
      </div>
      <nav class="header-actions">
        <RouterLink
          class="nav-link"
          to="/album"
        >
          世界相册
        </RouterLink>
        <RouterLink
          class="nav-link"
          :to="worldRoute"
        >
          返回探索
        </RouterLink>
      </nav>
    </header>

    <p
      v-if="shareStore.statusMessage"
      class="message success"
    >
      {{ shareStore.statusMessage }}
    </p>
    <p
      v-if="shareStore.errorMessage"
      class="message error"
    >
      {{ shareStore.errorMessage }}
    </p>

    <section class="share-layout">
      <article class="panel">
        <div class="panel-heading">
          <p class="eyebrow">
            导出
          </p>
          <h2>当前世界</h2>
        </div>

        <div
          v-if="shareStore.activeSave"
          class="world-summary"
        >
          <div>
            <span>世界名称</span>
            <strong>{{ shareStore.activeSave.world.blueprint.world.name }}</strong>
          </div>
          <div>
            <span>主题</span>
            <strong>{{ getThemeLabel(shareStore.activeSave.world.blueprint.world.theme) }}</strong>
          </div>
          <div>
            <span>Seed</span>
            <strong>{{ shareStore.activeSave.world.seed }}</strong>
          </div>
        </div>
        <p
          v-else
          class="empty"
        >
          暂无可分享的世界，请先在探索页保存世界
        </p>

        <div class="button-row">
          <button
            type="button"
            @click="shareStore.generateShareCode()"
          >
            生成分享码
          </button>
          <button
            class="secondary"
            type="button"
            @click="shareStore.copyShareCode()"
          >
            复制
          </button>
        </div>

        <textarea
          v-model="shareStore.exportCode"
          aria-label="生成的分享码"
          readonly
          placeholder="生成后将在这里显示分享码"
        />
      </article>

      <article class="panel">
        <div class="panel-heading">
          <p class="eyebrow">
            导入
          </p>
          <h2>恢复世界</h2>
        </div>

        <textarea
          v-model="shareStore.importCode"
          aria-label="输入分享码"
          placeholder="粘贴 AICITY 开头的分享码"
        />

        <div class="button-row">
          <button
            type="button"
            @click="shareStore.importWorld()"
          >
            导入世界
          </button>
          <RouterLink
            v-if="shareStore.activeSave"
            class="button-link secondary"
            :to="worldRoute"
          >
            进入当前世界
          </RouterLink>
        </div>
      </article>
    </section>

    <section class="history-grid">
      <article class="panel">
        <div class="panel-heading">
          <p class="eyebrow">
            历史记录
          </p>
          <h2>最近导出</h2>
        </div>
        <div
          v-if="shareStore.shareHistory.length > 0"
          class="history-list"
        >
          <article
            v-for="entry in shareStore.shareHistory"
            :key="entry.id"
            class="history-item"
          >
            <div>
              <h3>{{ entry.worldName }}</h3>
              <p>{{ getThemeLabel(entry.theme) }} / Seed {{ entry.seed }}</p>
            </div>
            <time>{{ formatDate(entry.createdAt) }}</time>
          </article>
        </div>
        <p
          v-else
          class="empty compact"
        >
          暂无导出记录
        </p>
      </article>

      <article class="panel">
        <div class="panel-heading">
          <p class="eyebrow">
            历史记录
          </p>
          <h2>最近导入</h2>
        </div>
        <div
          v-if="shareStore.importHistory.length > 0"
          class="history-list"
        >
          <article
            v-for="entry in shareStore.importHistory"
            :key="entry.id"
            class="history-item"
          >
            <div>
              <h3>{{ entry.worldName }}</h3>
              <p>{{ getThemeLabel(entry.theme) }} / Seed {{ entry.seed }}</p>
            </div>
            <time>{{ formatDate(entry.importedAt) }}</time>
          </article>
        </div>
        <p
          v-else
          class="empty compact"
        >
          暂无导入记录
        </p>
      </article>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import { useShareStore } from '../../stores/shareStore'
import type { WorldTheme } from '../../types/blueprint'

const shareStore = useShareStore()

const worldRoute = computed(() => {
  if (!shareStore.activeSave) {
    return '/world'
  }

  return {
    path: '/world',
    query: {
      saveId: shareStore.activeSave.meta.saveId,
    },
  }
})

onMounted(() => {
  shareStore.refresh()
})

function getThemeLabel(theme: WorldTheme): string {
  if (theme === 'cyberpunk') return '赛博朋克'
  if (theme === 'future_city') return '未来城市'
  if (theme === 'cultivation') return '修仙世界'
  if (theme === 'steampunk') return '蒸汽朋克'

  return '海边小镇'
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp)
}
</script>

<style scoped>
.share-page {
  min-height: 100vh;
  padding: 28px;
  background:
    radial-gradient(circle at 12% 18%, rgba(77, 255, 184, 0.1), transparent 28%),
    linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(8, 13, 24, 1));
  color: #ffffff;
}

.share-header,
.header-actions,
.button-row,
.history-item {
  display: flex;
  gap: 12px;
}

.share-header {
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.share-header h1,
.share-header p,
.panel-heading h2,
.panel-heading p,
.history-item h3,
.history-item p {
  margin: 0;
}

.share-header h1 {
  margin-top: 4px;
  font-size: 28px;
}

.eyebrow {
  color: #4dffb8;
  font-size: 13px;
}

.nav-link,
.button-link,
button {
  display: inline-grid;
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid rgba(77, 255, 184, 0.36);
  border-radius: 6px;
  align-items: center;
  background: rgba(77, 255, 184, 0.16);
  color: #ffffff;
  cursor: pointer;
  font: inherit;
  text-decoration: none;
}

.nav-link,
.secondary {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
}

.message {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 6px;
}

.success {
  border: 1px solid rgba(77, 255, 184, 0.36);
  background: rgba(77, 255, 184, 0.12);
}

.error {
  border: 1px solid rgba(255, 107, 107, 0.36);
  background: rgba(255, 107, 107, 0.12);
}

.share-layout,
.history-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.history-grid {
  margin-top: 14px;
}

.panel {
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.74);
  backdrop-filter: blur(16px);
}

.panel-heading {
  margin-bottom: 14px;
}

.panel-heading h2 {
  margin-top: 4px;
  font-size: 18px;
}

.world-summary {
  display: grid;
  gap: 8px;
  margin-bottom: 14px;
}

.world-summary div,
.history-item {
  justify-content: space-between;
  align-items: center;
}

.world-summary span,
.history-item p,
time {
  color: #aab3c5;
  font-size: 12px;
}

.world-summary strong,
.history-item h3 {
  font-size: 15px;
}

.button-row {
  flex-wrap: wrap;
  margin: 14px 0;
}

textarea {
  width: 100%;
  min-height: 136px;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 6px;
  outline: none;
  resize: vertical;
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  font: 13px/1.5 ui-monospace, SFMono-Regular, Consolas, monospace;
}

textarea::placeholder {
  color: #7c879b;
}

.history-list {
  display: grid;
  gap: 10px;
}

.history-item {
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
}

.empty {
  display: grid;
  min-height: 118px;
  margin: 0;
  place-items: center;
  color: #aab3c5;
  text-align: center;
}

.empty.compact {
  min-height: 84px;
}

@media (max-width: 780px) {
  .share-page {
    padding: 18px;
  }

  .share-header,
  .history-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .share-layout,
  .history-grid {
    grid-template-columns: 1fr;
  }
}
</style>
