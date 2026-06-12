<template>
  <main class="world-page">
    <WorldScene
      class="world-canvas"
      :discover-restore="discoverRestore"
      :discover-restore-key="discoverRestoreKey"
      @discoveries-change="handleDiscoveriesChange"
      @discovery="handleDiscovery"
      @discover-state-change="handleDiscoverStateChange"
    />

    <section
      class="world-hud"
      aria-label="世界状态"
    >
      <p class="eyebrow">
        世界
      </p>
      <h1>AI 城市探索</h1>
      <p>发现事件系统</p>
      <p class="hint">
        点击画面后，使用 WASD / Shift / Space / Ctrl 移动
      </p>
    </section>

    <DiscoverLogPanel :entries="discoveries" />
    <DiscoverToast :entry="latestDiscovery" />
    <SavePanel
      :history="saveStore.history"
      :status-message="saveStore.statusMessage"
      @load="handleLoad"
      @load-latest="handleLoadLatest"
      @save="handleSave"
    />

    <div
      class="crosshair"
      aria-hidden="true"
    />
  </main>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import DiscoverLogPanel from '../../components/DiscoverLogPanel/DiscoverLogPanel.vue'
import DiscoverToast from '../../components/DiscoverToast/DiscoverToast.vue'
import SavePanel from '../../components/SavePanel/SavePanel.vue'
import { DEFAULT_WORLD_BLUEPRINT } from '../../constants/blueprints'
import { loadLatestWorld, loadWorld } from '../../services/save/loadService'
import { createSaveFile, getSaveHistory, saveWorld } from '../../services/save/saveService'
import { SoundService } from '../../services/sound/soundService'
import { usePlayerStore } from '../../stores/playerStore'
import { useSaveStore } from '../../stores/saveStore'
import type { DiscoveryLogEntry, DiscoverStateSnapshot } from '../../types/discover'
import type { PlayerData } from '../../types/player'
import type { SaveFile } from '../../types/save'
import WorldScene from '../../three/systems/WorldSystem/WorldScene.vue'

const GAME_VERSION = '0.0.0'

const playerStore = usePlayerStore()
const saveStore = useSaveStore()
const soundService = new SoundService()
const discoveries = ref<DiscoveryLogEntry[]>([])
const latestDiscovery = ref<DiscoveryLogEntry | null>(null)
const discoverState = ref<DiscoverStateSnapshot>({
  log: [],
  discoveredIds: [],
  discoveredEventIds: [],
  completedEventIds: [],
  firstDiscoveredAt: {},
  totalXp: 0,
})
const discoverRestore = ref<DiscoverStateSnapshot>()
const discoverRestoreKey = ref(0)
let toastTimer: number | undefined

function handleDiscovery(entry: DiscoveryLogEntry): void {
  latestDiscovery.value = entry
  soundService.playDiscoveryCue()
  globalThis.clearTimeout(toastTimer)
  toastTimer = globalThis.setTimeout(() => {
    latestDiscovery.value = null
  }, 3200)
}

function handleDiscoveriesChange(entries: DiscoveryLogEntry[]): void {
  discoveries.value = entries
  discoverState.value = {
    ...discoverState.value,
    log: entries,
  }
}

function handleDiscoverStateChange(snapshot: DiscoverStateSnapshot): void {
  discoverState.value = snapshot
  discoveries.value = snapshot.log
}

function handleSave(): void {
  try {
    const saveFile = createSaveFile({
      blueprint: DEFAULT_WORLD_BLUEPRINT,
      player: getPlayerData(),
      discover: discoverState.value,
      gameVersion: GAME_VERSION,
    })

    saveWorld(saveFile)
    saveStore.activeSaveId = saveFile.meta.saveId
    saveStore.statusMessage = '已保存'
    refreshSaveHistory()
  } catch {
    saveStore.statusMessage = '保存失败'
    latestDiscovery.value = null
  }
}

function handleLoad(saveId: string): void {
  applyLoadedSave(loadWorld(saveId))
}

function handleLoadLatest(): void {
  applyLoadedSave(loadLatestWorld())
}

function applyLoadedSave(saveFile: SaveFile | null): void {
  if (!saveFile) {
    saveStore.statusMessage = '没有找到存档'
    return
  }

  playerStore.position = saveFile.player.position
  playerStore.rotation = saveFile.player.rotation
  playerStore.currentChunk = saveFile.player.currentChunk
  discoverState.value = saveFile.discover
  discoveries.value = saveFile.discover.log
  discoverRestore.value = saveFile.discover
  discoverRestoreKey.value += 1
  saveStore.activeSaveId = saveFile.meta.saveId
  saveStore.statusMessage = '已载入'
  refreshSaveHistory()
}

function refreshSaveHistory(): void {
  saveStore.history = getSaveHistory()
}

function getPlayerData(): PlayerData {
  return {
    position: { ...playerStore.position },
    rotation: { ...playerStore.rotation },
    currentChunk: playerStore.currentChunk,
  }
}

onMounted(() => {
  refreshSaveHistory()
})

onBeforeUnmount(() => {
  globalThis.clearTimeout(toastTimer)
})
</script>

<style scoped>
.world-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #0b0f19;
}

.world-canvas {
  width: 100%;
  height: 100%;
}

.world-hud {
  position: absolute;
  top: 24px;
  left: 24px;
  width: min(320px, calc(100vw - 48px));
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  backdrop-filter: blur(16px);
}

.world-hud h1,
.world-hud p {
  margin: 0;
}

.world-hud h1 {
  margin-top: 4px;
  font-size: 20px;
  font-weight: 700;
}

.world-hud p {
  margin-top: 6px;
  color: #aab3c5;
  font-size: 14px;
}

.eyebrow {
  color: #00ffff;
  font-size: 12px;
  text-transform: uppercase;
}

.hint {
  line-height: 1.4;
}

.crosshair {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 16px;
  height: 16px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.crosshair::before,
.crosshair::after {
  position: absolute;
  background: rgba(255, 255, 255, 0.82);
  content: '';
}

.crosshair::before {
  top: 7px;
  left: -8px;
  width: 30px;
  height: 1px;
}

.crosshair::after {
  top: -8px;
  left: 7px;
  width: 1px;
  height: 30px;
}
</style>
