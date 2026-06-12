<template>
  <section
    v-if="entries.length > 0"
    class="discover-log"
    aria-label="发现记录"
  >
    <h2>发现记录</h2>
    <ol>
      <li
        v-for="entry in entries"
        :key="entry.id"
      >
        <span :class="['badge', entry.rarity]">{{ getKindLabel(entry.kind) }}</span>
        <strong>{{ entry.name }}</strong>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import type { DiscoveryKind, DiscoveryLogEntry } from '../../types/discover'

defineProps<{
  entries: DiscoveryLogEntry[]
}>()

function getKindLabel(kind: DiscoveryKind): string {
  if (kind === 'discover_event') return '事件'
  if (kind === 'landmark_area') return '区域'
  if (kind === 'rare_building') return '稀有'

  return '隐藏'
}
</script>

<style scoped>
.discover-log {
  position: absolute;
  right: 24px;
  top: 24px;
  width: min(280px, calc(100vw - 48px));
  padding: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.72);
  color: #ffffff;
  backdrop-filter: blur(16px);
}

.discover-log h2 {
  margin: 0 0 10px;
  font-size: 14px;
}

.discover-log ol {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.discover-log li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 8px;
  align-items: center;
  min-width: 0;
  font-size: 13px;
}

.discover-log strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge {
  min-width: 52px;
  padding: 3px 6px;
  border-radius: 6px;
  color: #081018;
  font-size: 10px;
  text-align: center;
  text-transform: uppercase;
}

.badge.hidden {
  background: #4dffb8;
}

.badge.rare {
  background: #ffd166;
}

.badge.common {
  background: #4dffb8;
}

.badge.legendary {
  background: #c5a3ff;
}
</style>
