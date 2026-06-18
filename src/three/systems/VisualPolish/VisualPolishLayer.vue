<template>
  <primitive :object="root">
    <HologramBillboardLayer
      :buildings="buildings"
      :state="state"
    />
    <WetSurfaceReflectionBridge :wet-surface="state.wetSurface" />
    <WaterPuddleLayer
      :chunks="chunks"
      :seed="seed"
      :state="state"
    />
    <NeonReflectionLayer
      :chunks="chunks"
      :seed="seed"
      :state="state"
    />
    <AtmosphereParticleLayer
      :camera="camera"
      :seed="seed"
      :state="state"
    />
    <SkylineLayer
      :camera="camera"
      :seed="seed"
      :state="state"
    />
    <EventBeaconLayer
      :discoveries="discoveries"
      :discovered-ids="discoveredIds"
      :state="state"
    />
    <BloomComposerBridge :state="state" />
  </primitive>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Group, type PerspectiveCamera } from 'three'

import type { VisualPolishState } from '../../../core/visual-polish'
import type { Chunk } from '../../../types/chunk'
import AtmosphereParticleLayer from './AtmosphereParticleLayer.vue'
import BloomComposerBridge from './BloomComposerBridge.vue'
import EventBeaconLayer from './EventBeaconLayer.vue'
import HologramBillboardLayer from './HologramBillboardLayer.vue'
import NeonReflectionLayer from './NeonReflectionLayer.vue'
import SkylineLayer from './SkylineLayer.vue'
import WetSurfaceReflectionBridge from './WetSurfaceReflectionBridge.vue'
import WaterPuddleLayer from './WaterPuddleLayer.vue'

const props = defineProps<{
  camera: PerspectiveCamera
  chunks: Chunk[]
  discoveredIds: string[]
  seed: number
  state: VisualPolishState
}>()

const root = new Group()
const buildings = computed(() => props.chunks.flatMap((chunk) => chunk.world.buildings))
const discoveries = computed(() => props.chunks.flatMap((chunk) => chunk.world.discoveries))
</script>
