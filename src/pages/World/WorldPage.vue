<template>
  <main class="world-page">
    <WorldScene
      :key="worldSceneKey"
      :blueprint="activeBlueprint"
      class="world-canvas"
      :discover-restore="discoverRestore"
      :discover-restore-key="discoverRestoreKey"
      :environment-debug="environmentDebugOptions"
      :photo-mode-active="screenshotStore.hudHidden"
      @discoveries-change="handleDiscoveriesChange"
      @discovery="handleDiscovery"
      @discover-state-change="handleDiscoverStateChange"
      @environment-change="handleEnvironmentChange"
      @landmark-debug-change="handleLandmarkDebugChange"
    />

    <template v-if="!screenshotStore.hudHidden">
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
          点击画面后，使用 WASD / Shift / Space / Ctrl 移动，按 P 拍照
        </p>
      </section>

      <DiscoverLogPanel :entries="discoveries" />
      <DiscoverToast :entry="latestDiscovery" />
      <EnvironmentDebugPanel
        v-if="isDev && environmentState"
        :state="environmentState"
        @fog="handleDebugFog"
        @bloom="handleDebugBloom"
        @fog-density="handleDebugFogDensity"
        @particle="handleDebugParticle"
        @preset="handleDebugPreset"
        @theme="handleDebugTheme"
        @time="handleDebugTime"
        @weather="handleDebugWeather"
        @weather-intensity="handleDebugWeatherIntensity"
      />
      <GLTFDebugPanel
        v-if="isDev"
        :stats="gltfStats"
      />
      <LandmarkDebugPanel
        v-if="isDev"
        :state="landmarkDebugState"
      />
      <SavePanel
        :history="saveStore.history"
        :status-message="saveStore.statusMessage"
        @load="handleLoad"
        @load-latest="handleLoadLatest"
        @save="handleSave"
      />

      <p
        v-if="screenshotStore.statusMessage"
        class="photo-toast"
      >
        {{ screenshotStore.statusMessage }}
      </p>

      <div
        class="crosshair"
        aria-hidden="true"
      />
    </template>
  </main>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import DiscoverLogPanel from '../../components/DiscoverLogPanel/DiscoverLogPanel.vue'
import DiscoverToast from '../../components/DiscoverToast/DiscoverToast.vue'
import EnvironmentDebugPanel from '../../components/EnvironmentDebugPanel/EnvironmentDebugPanel.vue'
import GLTFDebugPanel from '../../components/GLTFDebugPanel/GLTFDebugPanel.vue'
import LandmarkDebugPanel from '../../components/LandmarkDebugPanel/LandmarkDebugPanel.vue'
import SavePanel from '../../components/SavePanel/SavePanel.vue'
import { gltfBuildingRuntime, type GLTFBuildingRuntimeStats } from '../../core/assets/GLTFBuildingRuntime'
import type { LandmarkDebugState } from '../../core/landmark/LandmarkManager'
import { DEFAULT_WORLD_BLUEPRINT } from '../../constants/blueprints'
import type {
  EnvironmentDebugOptions,
  EnvironmentState,
  EnvironmentTimeOfDay,
  EnvironmentWeatherType,
} from '../../core/environment'
import { loadLatestWorld, loadWorld } from '../../services/save/loadService'
import { createSaveFile, getSaveHistory, saveWorld } from '../../services/save/saveService'
import { SoundService } from '../../services/sound/soundService'
import { PhotoAlbumAdapter } from '../../screenshot/PhotoAlbumAdapter'
import { PhotoManager } from '../../screenshot/PhotoManager'
import { ScreenshotService } from '../../screenshot/ScreenshotService'
import { usePlayerStore } from '../../stores/playerStore'
import { useSaveStore } from '../../stores/saveStore'
import { useScreenshotStore } from '../../stores/screenshotStore'
import type { DiscoveryLogEntry, DiscoverStateSnapshot } from '../../types/discover'
import type { PlayerData } from '../../types/player'
import type { SaveFile } from '../../types/save'
import type { ScreenshotRecord } from '../../types/screenshot'
import type { WorldBlueprint, WorldTheme } from '../../types/blueprint'
import WorldScene from '../../three/systems/WorldSystem/WorldScene.vue'

const GAME_VERSION = '0.0.0'

const playerStore = usePlayerStore()
const saveStore = useSaveStore()
const screenshotStore = useScreenshotStore()
const soundService = new SoundService()
const screenshotService = new ScreenshotService()
const photoManager = new PhotoManager()
const photoAlbumAdapter = new PhotoAlbumAdapter()
const route = useRoute()
const activeBlueprint = ref<WorldBlueprint>(DEFAULT_WORLD_BLUEPRINT)
const isDev = import.meta.env.DEV
const environmentState = ref<EnvironmentState>()
const environmentDebugOptions = ref<EnvironmentDebugOptions>()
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
const screenshots = ref<ScreenshotRecord[]>([])
const gltfStats = ref<GLTFBuildingRuntimeStats>(gltfBuildingRuntime.getStats())
const landmarkDebugState = ref<LandmarkDebugState>({
  loadedLandmark: 'None',
  distance: 0,
  lodLevel: 'LOD2',
  gltfStatus: 'idle',
  activeCount: 0,
})
const worldSceneKey = ref(0)
let toastTimer: number | undefined
let screenshotToastTimer: number | undefined
let gltfStatsTimer: number | undefined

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

function handleEnvironmentChange(state: EnvironmentState): void {
  environmentState.value = state
}

function handleLandmarkDebugChange(state: LandmarkDebugState): void {
  landmarkDebugState.value = state
}

function handleDebugTheme(theme: WorldTheme): void {
  updateEnvironmentDebug({ theme })
}

function handleDebugWeather(weather: EnvironmentWeatherType): void {
  updateEnvironmentDebug({ weather, particleEnabled: undefined })
}

function handleDebugTime(time: EnvironmentTimeOfDay): void {
  updateEnvironmentDebug({ time })
}

function handleDebugFog(enabled: boolean): void {
  updateEnvironmentDebug({ fogEnabled: enabled })
}

function handleDebugParticle(enabled: boolean): void {
  updateEnvironmentDebug({ particleEnabled: enabled })
}

function handleDebugPreset(preset: string): void {
  updateEnvironmentDebug({
    atmospherePreset: preset,
    ...getPresetDebugOptions(preset),
  })
}

function handleDebugFogDensity(density: number): void {
  updateEnvironmentDebug({ fogDensity: density })
}

function handleDebugBloom(strength: number): void {
  updateEnvironmentDebug({ bloomStrength: strength })
}

function handleDebugWeatherIntensity(intensity: number): void {
  updateEnvironmentDebug({ weatherIntensity: intensity })
}

function handleSave(): SaveFile | null {
  try {
    const saveFile = createSaveFile({
      blueprint: activeBlueprint.value,
      player: getPlayerData(),
      discover: discoverState.value,
      screenshots: screenshots.value,
      gameVersion: GAME_VERSION,
    })

    saveWorld(saveFile)
    saveStore.activeSaveId = saveFile.meta.saveId
    screenshots.value = saveFile.screenshots
    saveStore.statusMessage = '已保存'
    refreshSaveHistory()

    return saveFile
  } catch (error) {
    globalThis.console.error('保存失败', error)
    saveStore.statusMessage = '保存失败'
    latestDiscovery.value = null

    return null
  }
}

function handleLoad(saveId: string): void {
  applyLoadedSave(loadWorld(saveId))
}

function handleLoadLatest(): void {
  applyLoadedSave(loadLatestWorld())
}

async function handleScreenshot(): Promise<void> {
  if (screenshotStore.isCapturing) {
    return
  }

  screenshotStore.isCapturing = true
  screenshotStore.hudHidden = true
  latestDiscovery.value = null

  try {
    await nextTick()
    await waitForNextFrame()

    const canvas = globalThis.document.querySelector('canvas.world-canvas')

    if (!(canvas instanceof globalThis.HTMLCanvasElement)) {
      throw new Error('未找到 Three Renderer Canvas。')
    }

    const saveFile = ensureActiveSave()
    const imageUrl = screenshotService.captureCanvas(canvas)
    const record = photoManager.createRecord({
      worldId: saveFile.meta.saveId,
      theme: activeBlueprint.value.world.theme,
      imageUrl,
      position: getPlayerData().position,
    })
    const nextSaveFile = photoAlbumAdapter.appendToSave(saveFile, record)

    screenshots.value = nextSaveFile.screenshots
    saveStore.activeSaveId = nextSaveFile.meta.saveId
    refreshSaveHistory()
    showScreenshotToast('📸 截图已保存')
  } catch (error) {
    globalThis.console.error('截图失败', error)
    showScreenshotToast('截图失败')
  } finally {
    screenshotStore.hudHidden = false
    screenshotStore.isCapturing = false
  }
}

function applyLoadedSave(saveFile: SaveFile | null): void {
  if (!saveFile) {
    saveStore.statusMessage = '没有找到存档'
    return
  }

  playerStore.position = saveFile.player.position
  playerStore.rotation = saveFile.player.rotation
  playerStore.currentChunk = saveFile.player.currentChunk
  activeBlueprint.value = saveFile.world.blueprint
  discoverState.value = saveFile.discover
  discoveries.value = saveFile.discover.log
  discoverRestore.value = saveFile.discover
  screenshots.value = saveFile.screenshots
  discoverRestoreKey.value += 1
  worldSceneKey.value += 1
  saveStore.activeSaveId = saveFile.meta.saveId
  saveStore.statusMessage = '已载入'
  refreshSaveHistory()
}

function ensureActiveSave(): SaveFile {
  const activeSave = saveStore.activeSaveId ? loadWorld(saveStore.activeSaveId) : null

  if (activeSave) {
    return {
      ...activeSave,
      player: getPlayerData(),
      discover: discoverState.value,
      screenshots: screenshots.value,
    }
  }

  const saveFile = handleSave()

  if (!saveFile) {
    throw new Error('无法创建截图存档。')
  }

  return saveFile
}

function refreshSaveHistory(): void {
  saveStore.history = getSaveHistory()
}

function updateEnvironmentDebug(options: EnvironmentDebugOptions): void {
  environmentDebugOptions.value = {
    ...environmentDebugOptions.value,
    ...options,
  }
}

function getPresetDebugOptions(preset: string): EnvironmentDebugOptions {
  if (preset === 'neon-rain') {
    return {
      fogDensity: 0.014,
      bloomStrength: 0.92,
      weatherIntensity: 0.98,
    }
  }

  if (preset === 'cloud-sea') {
    return {
      fogDensity: 0.012,
      bloomStrength: 0.36,
      weatherIntensity: 0.34,
    }
  }

  if (preset === 'sea-haze') {
    return {
      fogDensity: 0.008,
      bloomStrength: 0.28,
      weatherIntensity: 0.46,
    }
  }

  if (preset === 'deep-fog') {
    return {
      fogDensity: 0.026,
      bloomStrength: 0.56,
      weatherIntensity: 0.72,
    }
  }

  if (preset === 'dreamy') {
    return {
      fogDensity: 0.016,
      bloomStrength: 0.62,
      weatherIntensity: 0.4,
    }
  }

  return {
    fogDensity: 0.01,
    bloomStrength: 0.22,
    weatherIntensity: 0.28,
  }
}

function getPlayerData(): PlayerData {
  return {
    position: { ...playerStore.position },
    rotation: { ...playerStore.rotation },
    currentChunk: playerStore.currentChunk,
  }
}

function showScreenshotToast(message: string): void {
  screenshotStore.statusMessage = message
  globalThis.clearTimeout(screenshotToastTimer)
  screenshotToastTimer = globalThis.setTimeout(() => {
    screenshotStore.statusMessage = null
  }, 2400)
}

function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    globalThis.requestAnimationFrame(() => resolve())
  })
}

function handleKeyDown(event: globalThis.KeyboardEvent): void {
  if (event.code !== 'KeyP' || event.repeat) {
    return
  }

  void handleScreenshot()
}

onMounted(() => {
  refreshSaveHistory()
  const saveId = route.query.saveId

  if (typeof saveId === 'string') {
    applyLoadedSave(loadWorld(saveId))
  }

  globalThis.window.addEventListener('keydown', handleKeyDown)
  gltfStatsTimer = globalThis.window.setInterval(() => {
    gltfStats.value = gltfBuildingRuntime.getStats()
  }, 500)
})

onBeforeUnmount(() => {
  globalThis.clearTimeout(toastTimer)
  globalThis.clearTimeout(screenshotToastTimer)
  globalThis.clearInterval(gltfStatsTimer)
  globalThis.window.removeEventListener('keydown', handleKeyDown)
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

.photo-toast {
  position: absolute;
  right: 24px;
  bottom: 32px;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid rgba(77, 255, 184, 0.32);
  border-radius: 8px;
  background: rgba(10, 16, 28, 0.82);
  color: #ffffff;
  backdrop-filter: blur(18px);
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
