<template>
  <Transition name="discover-toast">
    <aside
      v-if="entry"
      class="discover-toast"
    >
      <p class="label">
        {{ getKindLabel(entry.kind) }}
      </p>
      <h2>{{ entry.name }}</h2>
      <p>{{ entry.description }}</p>
      <div
        v-if="entry.rewardXp"
        class="reward"
      >
        <span>{{ getRarityLabel(entry.rarity) }}</span>
        <strong>+{{ entry.rewardXp }} 经验</strong>
      </div>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import type { DiscoveryKind, DiscoveryLogEntry, DiscoveryRarity } from '../../types/discover'

defineProps<{
  entry: DiscoveryLogEntry | null
}>()

function getKindLabel(kind: DiscoveryKind): string {
  if (kind === 'discover_event') return '发现事件'
  if (kind === 'landmark_area') return '地标区域'
  if (kind === 'rare_building') return '稀有建筑'

  return '隐藏地点'
}

function getRarityLabel(rarity: DiscoveryRarity): string {
  if (rarity === 'legendary') return '传说'
  if (rarity === 'rare') return '稀有'
  if (rarity === 'common') return '普通'

  return '隐藏'
}
</script>

<style scoped>
.discover-toast {
  position: absolute;
  right: 24px;
  bottom: 32px;
  width: min(360px, calc(100vw - 48px));
  padding: 14px 16px;
  border: 1px solid rgba(77, 255, 184, 0.32);
  border-radius: 8px;
  background: rgba(10, 16, 28, 0.82);
  color: #ffffff;
  backdrop-filter: blur(18px);
}

.discover-toast h2,
.discover-toast p {
  margin: 0;
}

.discover-toast h2 {
  margin-top: 4px;
  font-size: 18px;
}

.discover-toast p {
  margin-top: 6px;
  color: #b8c3d7;
  font-size: 13px;
  line-height: 1.4;
}

.label {
  color: #4dffb8;
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.reward {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  color: #f6d365;
  font-size: 12px;
  text-transform: uppercase;
}

.reward strong {
  color: #ffffff;
}

.discover-toast-enter-active,
.discover-toast-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.discover-toast-enter-from,
.discover-toast-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
