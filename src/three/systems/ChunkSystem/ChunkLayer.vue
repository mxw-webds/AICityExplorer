<template>
  <TresGroup>
    <TresGroup
      v-for="chunk in chunks"
      :key="chunk.id"
      :position="[chunk.worldPosition.x, 0, chunk.worldPosition.z]"
    >
      <GroundPlane :color="chunk.world.environment.groundColor" />
      <RoadsLayer
        :roads="chunk.world.roads"
        :show-details="getChunkDetailLevel(chunk.id) === 'full'"
      />
      <BuildingsLayer
        :buildings="chunk.world.buildings"
        :detail-level="getChunkDetailLevel(chunk.id)"
        :theme="chunk.world.theme"
      />
      <LandmarksLayer
        :landmarks="chunk.world.landmarks"
        :visible="getChunkDetailLevel(chunk.id) === 'full'"
      />
      <DiscoverLayer
        :discoveries="chunk.world.discoveries"
        :discovered-ids="discoveredIds"
      />
    </TresGroup>
  </TresGroup>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { CHUNK_SIZE } from '../../../constants/chunk'
import type { Chunk } from '../../../types/chunk'
import BuildingsLayer from '../../entities/Building/BuildingsLayer.vue'
import DiscoverLayer from '../../entities/Discover/DiscoverLayer.vue'
import LandmarksLayer from '../../entities/Landmark/LandmarksLayer.vue'
import RoadsLayer from '../../entities/Roads/RoadsLayer.vue'
import GroundPlane from '../Environment/GroundPlane.vue'

const DETAIL_PRELOAD_DISTANCE = 42

const props = defineProps<{
  chunks: Chunk[]
  activeChunkId: string
  discoveredIds: string[]
  playerX: number
  playerZ: number
}>()

const warmedChunkIds = ref(new Set<string>())
const chunkIds = computed(() => props.chunks.map((chunk) => chunk.id).join('|'))

watch(
  () => [props.activeChunkId, chunkIds.value, props.playerX, props.playerZ] as const,
  () => {
    const nextWarmedIds = new Set<string>()

    props.chunks.forEach((chunk) => {
      if (
        chunk.id === props.activeChunkId ||
        warmedChunkIds.value.has(chunk.id) ||
        isPlayerNearChunk(chunk)
      ) {
        nextWarmedIds.add(chunk.id)
      }
    })

    warmedChunkIds.value = nextWarmedIds
  },
  { immediate: true },
)

function getChunkDetailLevel(chunkId: string): 'full' | 'simple' {
  const chunk = props.chunks.find((candidate) => candidate.id === chunkId)

  if (!chunk) {
    return 'full'
  }

  return warmedChunkIds.value.has(chunk.id) ? 'full' : 'simple'
}

function isPlayerNearChunk(chunk: Chunk): boolean {
  return getDistanceToChunkBounds(chunk) <= DETAIL_PRELOAD_DISTANCE
}

function getDistanceToChunkBounds(chunk: Chunk): number {
  const halfSize = CHUNK_SIZE / 2
  const minX = chunk.worldPosition.x - halfSize
  const maxX = chunk.worldPosition.x + halfSize
  const minZ = chunk.worldPosition.z - halfSize
  const maxZ = chunk.worldPosition.z + halfSize
  const outsideX = Math.max(minX - props.playerX, 0, props.playerX - maxX)
  const outsideZ = Math.max(minZ - props.playerZ, 0, props.playerZ - maxZ)

  return Math.hypot(outsideX, outsideZ)
}
</script>
