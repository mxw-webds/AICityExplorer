<template>
  <section
    class="save-panel"
    aria-label="存档系统"
  >
    <div class="actions">
      <button
        type="button"
        @click="$emit('save')"
      >
        保存
      </button>
      <button
        :disabled="history.length === 0"
        type="button"
        @click="$emit('load-latest')"
      >
        读取最新
      </button>
    </div>

    <p
      v-if="statusMessage"
      class="status"
    >
      {{ statusMessage }}
    </p>

    <ol
      v-if="history.length > 0"
      class="history"
    >
      <li
        v-for="item in history"
        :key="item.saveId"
      >
        <span>{{ formatDate(item.updatedAt) }}</span>
        <button
          type="button"
          @click="$emit('load', item.saveId)"
        >
          读取
        </button>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import type { SaveMeta } from '../../types/save'

defineEmits<{
  save: []
  load: [saveId: string]
  'load-latest': []
}>()

defineProps<{
  history: SaveMeta[]
  statusMessage: string | null
}>()

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString()
}
</script>

<style scoped>
.save-panel {
  position: absolute;
  left: 24px;
  bottom: 24px;
  width: min(320px, calc(100vw - 48px));
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.72);
  color: #ffffff;
  backdrop-filter: blur(16px);
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

button {
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 6px;
  background: rgba(77, 255, 184, 0.14);
  color: #ffffff;
  cursor: pointer;
}

button:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.status {
  margin: 8px 0 0;
  color: #b8c3d7;
  font-size: 12px;
}

.history {
  display: grid;
  gap: 6px;
  max-height: 132px;
  margin: 10px 0 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}

.history li {
  display: grid;
  grid-template-columns: 1fr 56px;
  gap: 8px;
  align-items: center;
  font-size: 12px;
}

.history span {
  overflow: hidden;
  color: #b8c3d7;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
