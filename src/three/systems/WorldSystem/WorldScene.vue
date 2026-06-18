<template>
  <TresCanvas
    :camera="playerCamera"
    :clear-color="environmentState.sky.bottomColor"
    :dpr="polishSystem.pixelRatioRange"
    :shadows="polishSystem.shadows"
    v-bind="$attrs"
  >
    <primitive
      :object="environmentFog"
      attach="fog"
    />
    <TresGroup :position="sceneManager.sceneRootPosition">
      <EnvironmentLayer
        :camera="playerCamera"
        :seed="activeSeed"
        :state="environmentState"
      />
      <EnvironmentRuntimeBridge @tick="handleEnvironmentTick" />
      <VisualPolishLayer
        :camera="playerCamera"
        :chunks="chunkState.chunks"
        :discovered-ids="discoveredIds"
        :seed="activeSeed"
        :state="visualPolishState"
      />
      <ChunkLayer
        :active-chunk-id="chunkState.activeChunkId"
        :chunks="chunkState.chunks"
        :discovered-ids="discoveredIds"
        :player-x="playerStore.position.x"
        :player-z="playerStore.position.z"
      />
      <GLTFLandmarkLayer
        :landmarks="activeLandmarks"
        @status="handleLandmarkStatus"
      />
      <PlayerRig
        :camera="playerCamera"
        :colliders="colliders"
      />
    </TresGroup>
  </TresCanvas>
</template>

<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { FogExp2, PerspectiveCamera } from 'three'
import { computed, shallowRef, watch } from 'vue'

import {
  VisualPolishManager,
  type VisualPolishState,
} from '../../../core/visual-polish'
import {
  LandmarkManager,
  type ActiveLandmark,
  type LandmarkDebugState,
  type LandmarkLoadStatus,
} from '../../../core/landmark/LandmarkManager'
import {
  EnvironmentManager,
  type EnvironmentDebugOptions,
  type EnvironmentState,
} from '../../../core/environment'
import { DEFAULT_WORLD_BLUEPRINT } from '../../../constants/blueprints'
import { usePlayerStore } from '../../../stores/playerStore'
import type { WorldBlueprint } from '../../../types/blueprint'
import type { Chunk } from '../../../types/chunk'
import type { ChunkStreamState } from '../../../types/chunk'
import type { CollisionBox } from '../../../types/collision'
import type { DiscoveryLogEntry, DiscoverStateSnapshot } from '../../../types/discover'
import PlayerRig from '../../entities/Player/PlayerRig.vue'
import { CameraManager } from '../../managers/CameraManager'
import { SceneManager } from '../../managers/SceneManager'
import ChunkLayer from '../ChunkSystem/ChunkLayer.vue'
import { ChunkSystem } from '../ChunkSystem/ChunkSystem'
import { CollisionSystem } from '../CollisionSystem/CollisionSystem'
import { DiscoverSystem } from '../DiscoverSystem/DiscoverSystem'
import EnvironmentLayer from '../Environment/EnvironmentLayer.vue'
import EnvironmentRuntimeBridge from '../Environment/EnvironmentRuntimeBridge.vue'
import { PolishSystem } from '../PolishSystem/PolishSystem'
import VisualPolishLayer from '../VisualPolish/VisualPolishLayer.vue'
import GLTFLandmarkLayer from '../../entities/Landmark/GLTFLandmarkLayer.vue'

const sceneManager = new SceneManager()
const cameraManager = new CameraManager()
const polishSystem = new PolishSystem()
const environmentManager = new EnvironmentManager()
const visualPolishManager = new VisualPolishManager()
const landmarkManager = new LandmarkManager()
const playerCamera = createPlayerCamera()
const props = defineProps<{
  blueprint?: WorldBlueprint
  discoverRestore?: DiscoverStateSnapshot
  discoverRestoreKey?: number
  environmentDebug?: EnvironmentDebugOptions
  photoModeActive?: boolean
}>()
const emit = defineEmits<{
  discovery: [entry: DiscoveryLogEntry]
  'discoveries-change': [log: DiscoveryLogEntry[]]
  'discover-state-change': [snapshot: DiscoverStateSnapshot]
  'environment-change': [state: EnvironmentState]
  'visual-polish-change': [state: VisualPolishState]
  'landmark-debug-change': [state: LandmarkDebugState]
}>()
const playerStore = usePlayerStore()
const activeBlueprint = props.blueprint ?? DEFAULT_WORLD_BLUEPRINT
const chunkSystem = new ChunkSystem(activeBlueprint)
const collisionSystem = new CollisionSystem()
const discoverSystem = new DiscoverSystem()
const initialChunkState = chunkSystem.update(playerStore.position)
const chunkState = shallowRef<ChunkStreamState>(initialChunkState)
const activeLandmarks = shallowRef<ActiveLandmark[]>(
  landmarkManager.getActiveLandmarks(activeBlueprint.world.theme, playerStore.position),
)
const discoveredIds = shallowRef<string[]>([])
const environmentState = shallowRef(environmentManager.initialize(activeBlueprint.world.theme))
const visualPolishState = shallowRef(
  visualPolishManager.initialize(activeBlueprint.world.theme, environmentState.value.weather.type),
)
const environmentFog = new FogExp2(environmentState.value.fog.color, environmentState.value.fog.density)
const colliders = shallowRef<CollisionBox[]>(
  collisionSystem.createBuildingColliders(initialChunkState.chunks),
)

const activeSeed = computed(() => {
  const activeChunk = chunkState.value.chunks.find(
    (chunk) => chunk.id === chunkState.value.activeChunkId,
  )

  return activeChunk?.seed ?? activeBlueprint.seed
})

function handleEnvironmentTick(delta: number): void {
  environmentManager.update(delta)
  visualPolishState.value = visualPolishManager.update(delta)
  syncFog()
}

watch(
  () => props.environmentDebug,
  (debugOptions) => {
    if (!debugOptions) {
      return
    }

    environmentState.value = environmentManager.applyDebugOptions(debugOptions)
    visualPolishState.value = visualPolishManager.applyWeather(environmentState.value.weather.type)
    syncFog()
    emit('environment-change', environmentState.value)
    emit('visual-polish-change', visualPolishState.value)
  },
  { deep: true },
)

watch(
  () => activeBlueprint.world.theme,
  (theme) => {
    environmentState.value = environmentManager.applyTheme(theme)
    visualPolishState.value = visualPolishManager.applyTheme(theme)
    visualPolishState.value = visualPolishManager.applyWeather(environmentState.value.weather.type)
    syncFog()
    emit('environment-change', environmentState.value)
    emit('visual-polish-change', visualPolishState.value)
  },
  { immediate: true },
)

watch(
  () => props.photoModeActive,
  (active) => {
    visualPolishState.value = active
      ? visualPolishManager.enterPhotoMode()
      : visualPolishManager.exitPhotoMode()
    emit('visual-polish-change', visualPolishState.value)
  },
)

watch(
  () => [playerStore.position.x, playerStore.position.z] as const,
  () => {
    updateWorldState()
  },
  { immediate: true },
)

watch(
  () => props.discoverRestoreKey,
  () => {
    if (!props.discoverRestore) {
      return
    }

    const snapshot = discoverSystem.restore(props.discoverRestore)
    discoveredIds.value = snapshot.discoveredIds
    emitDiscoverSnapshot(snapshot)
  },
)

function updateWorldState(): void {
  const nextChunkState = chunkSystem.update(playerStore.position)
  const chunksChanged = getChunkSignature(nextChunkState) !== getChunkSignature(chunkState.value)
  const activeChunkChanged = nextChunkState.activeChunkId !== chunkState.value.activeChunkId
  const nextActiveLandmarks = landmarkManager.getActiveLandmarks(
    activeBlueprint.world.theme,
    playerStore.position,
  )

  if (chunksChanged) {
    colliders.value = collisionSystem.createBuildingColliders(nextChunkState.chunks)
  }

  if (chunksChanged || activeChunkChanged) {
    chunkState.value = nextChunkState
    playerStore.currentChunk = nextChunkState.activeChunkId
  }

  activeLandmarks.value = nextActiveLandmarks
  emitLandmarkDebug(nextActiveLandmarks)

  const discoverChunks = createDiscoverChunks(nextChunkState.chunks, nextActiveLandmarks)
  const discoverResult = discoverSystem.update(playerStore.position, discoverChunks)
  discoveredIds.value = discoverResult.discoveredIds

  if (discoverResult.newEntries.length === 0) {
    return
  }

  discoverResult.newEntries.forEach((entry) => emit('discovery', entry))
  emitDiscoverSnapshot(discoverResult)
}

function handleLandmarkStatus(id: string, status: LandmarkLoadStatus): void {
  landmarkManager.markStatus(id, status)
  emitLandmarkDebug(activeLandmarks.value)
}

function emitDiscoverSnapshot(snapshot: DiscoverStateSnapshot): void {
  emit('discoveries-change', snapshot.log)
  emit('discover-state-change', snapshot)
}

function emitLandmarkDebug(landmarks: ActiveLandmark[]): void {
  emit('landmark-debug-change', landmarkManager.getDebugState(landmarks, playerStore.position))
}

function createDiscoverChunks(chunks: Chunk[], landmarks: ActiveLandmark[]): Chunk[] {
  const landmarkChunk = landmarkManager.createDiscoveryChunk(landmarks)

  return landmarkChunk ? [...chunks, landmarkChunk] : chunks
}

function getChunkSignature(chunkStreamState: ChunkStreamState): string {
  return chunkStreamState.chunks.map((chunk) => chunk.id).join('|')
}

function syncFog(): void {
  environmentFog.color.set(environmentState.value.fog.color)
  const targetDensity = Math.min(
    environmentState.value.fog.density,
    environmentState.value.cinematic.fog.density,
  )

  environmentFog.density = environmentState.value.fog.enabled
    ? targetDensity * (1 + visualPolishState.value.photoMode.fogBoost)
    : 0
}

function createPlayerCamera(): PerspectiveCamera {
  const camera = new PerspectiveCamera(
    cameraManager.fieldOfView,
    1,
    cameraManager.near,
    cameraManager.far,
  )

  camera.position.set(...cameraManager.position)
  camera.rotation.set(...cameraManager.rotation)

  return camera
}
</script>
