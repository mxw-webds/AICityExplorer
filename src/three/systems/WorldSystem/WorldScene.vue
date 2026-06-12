<template>
  <TresCanvas
    :camera="playerCamera"
    :clear-color="sceneManager.clearColor"
    :dpr="polishSystem.pixelRatioRange"
    :shadows="polishSystem.shadows"
    v-bind="$attrs"
  >
    <TresFog
      ref="fogRef"
      :args="fogArgs"
      attach="fog"
    />
    <TresGroup :position="sceneManager.sceneRootPosition">
      <SkyDome
        :bottom-color="activeEnvironment.skyBottomColor"
        :top-color="activeEnvironment.skyTopColor"
      />
      <WorldLights :intensity="activeEnvironment.lightIntensity" />
      <ParticleField
        :camera="playerCamera"
        :seed="activeSeed"
        :weather="activeEnvironment.weather"
      />
      <ChunkLayer
        :active-chunk-id="chunkState.activeChunkId"
        :chunks="chunkState.chunks"
        :discovered-ids="discoveredIds"
        :player-x="playerStore.position.x"
        :player-z="playerStore.position.z"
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
import { PerspectiveCamera } from 'three'
import type { Fog } from 'three'
import { computed, shallowRef, watch } from 'vue'

import { DEFAULT_WORLD_BLUEPRINT } from '../../../constants/blueprints'
import { usePlayerStore } from '../../../stores/playerStore'
import type { ChunkStreamState } from '../../../types/chunk'
import type { CollisionBox } from '../../../types/collision'
import type { DiscoveryLogEntry, DiscoverStateSnapshot } from '../../../types/discover'
import type { GeneratedEnvironment } from '../../../types/generatedWorld'
import PlayerRig from '../../entities/Player/PlayerRig.vue'
import { CameraManager } from '../../managers/CameraManager'
import { SceneManager } from '../../managers/SceneManager'
import ChunkLayer from '../ChunkSystem/ChunkLayer.vue'
import { ChunkSystem } from '../ChunkSystem/ChunkSystem'
import { CollisionSystem } from '../CollisionSystem/CollisionSystem'
import { DiscoverSystem } from '../DiscoverSystem/DiscoverSystem'
import SkyDome from '../Environment/SkyDome.vue'
import WorldLights from '../Environment/WorldLights.vue'
import ParticleField from '../PolishSystem/ParticleField.vue'
import { PolishSystem } from '../PolishSystem/PolishSystem'

const sceneManager = new SceneManager()
const cameraManager = new CameraManager()
const polishSystem = new PolishSystem()
const playerCamera = createPlayerCamera()
const props = defineProps<{
  discoverRestore?: DiscoverStateSnapshot
  discoverRestoreKey?: number
}>()
const emit = defineEmits<{
  discovery: [entry: DiscoveryLogEntry]
  'discoveries-change': [log: DiscoveryLogEntry[]]
  'discover-state-change': [snapshot: DiscoverStateSnapshot]
}>()
const playerStore = usePlayerStore()
const chunkSystem = new ChunkSystem(DEFAULT_WORLD_BLUEPRINT)
const collisionSystem = new CollisionSystem()
const discoverSystem = new DiscoverSystem()
const initialChunkState = chunkSystem.update(playerStore.position)
const fallbackEnvironment = getFallbackEnvironment(initialChunkState)
const chunkState = shallowRef<ChunkStreamState>(initialChunkState)
const discoveredIds = shallowRef<string[]>([])
const fogRef = shallowRef<Fog>()
const fogArgs: [string, number, number] = [
  fallbackEnvironment.fogColor,
  sceneManager.fogNear,
  sceneManager.fogFar,
]
const colliders = shallowRef<CollisionBox[]>(
  collisionSystem.createBuildingColliders(initialChunkState.chunks),
)

const activeEnvironment = computed(() => {
  const activeChunk = chunkState.value.chunks.find(
    (chunk) => chunk.id === chunkState.value.activeChunkId,
  )

  return activeChunk?.world.environment ?? fallbackEnvironment
})

const activeSeed = computed(() => {
  const activeChunk = chunkState.value.chunks.find(
    (chunk) => chunk.id === chunkState.value.activeChunkId,
  )

  return activeChunk?.seed ?? DEFAULT_WORLD_BLUEPRINT.seed
})

watch(
  activeEnvironment,
  (environment) => {
    const fog = fogRef.value

    if (!fog) {
      return
    }

    fog.color.set(environment.fogColor)
    fog.near = sceneManager.fogNear
    fog.far = sceneManager.fogFar
  },
  { immediate: true },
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

  if (chunksChanged) {
    colliders.value = collisionSystem.createBuildingColliders(nextChunkState.chunks)
  }

  if (chunksChanged || activeChunkChanged) {
    chunkState.value = nextChunkState
    playerStore.currentChunk = nextChunkState.activeChunkId
  }

  const discoverResult = discoverSystem.update(playerStore.position, nextChunkState.chunks)
  discoveredIds.value = discoverResult.discoveredIds

  if (discoverResult.newEntries.length === 0) {
    return
  }

  discoverResult.newEntries.forEach((entry) => emit('discovery', entry))
  emitDiscoverSnapshot(discoverResult)
}

function emitDiscoverSnapshot(snapshot: DiscoverStateSnapshot): void {
  emit('discoveries-change', snapshot.log)
  emit('discover-state-change', snapshot)
}

function getFallbackEnvironment(chunkStreamState: ChunkStreamState): GeneratedEnvironment {
  const firstChunk = chunkStreamState.chunks[0]

  if (!firstChunk) {
    throw new Error('ChunkSystem must create at least one chunk before rendering WorldScene.')
  }

  return firstChunk.world.environment
}

function getChunkSignature(chunkStreamState: ChunkStreamState): string {
  return chunkStreamState.chunks.map((chunk) => chunk.id).join('|')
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
