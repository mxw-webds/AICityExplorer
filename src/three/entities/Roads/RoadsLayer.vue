<template>
  <TresGroup>
    <TresMesh
      v-for="road in roads"
      :key="road.id"
      :position="[road.position.x, 0.025, road.position.z]"
      :rotation="[-Math.PI / 2, 0, road.rotationY]"
    >
      <TresPlaneGeometry :args="[road.width, road.length]" />
      <TresMeshStandardMaterial
        name="wet-surface-road"
        :color="getRoadColor(road.type)"
        :metalness="0.1"
        :roughness="0.8"
      />
    </TresMesh>
    <RoadDetailsLayer
      :roads="roads"
      :visible="showDetails"
    />
  </TresGroup>
</template>

<script setup lang="ts">
import type { GeneratedRoad } from '../../../types/generatedWorld'
import RoadDetailsLayer from './RoadDetailsLayer.vue'

defineProps<{
  roads: GeneratedRoad[]
  showDetails: boolean
}>()

function getRoadColor(type: GeneratedRoad['type']): string {
  if (type === 'main') return '#222B3D'
  if (type === 'secondary') return '#1B2435'

  return '#182033'
}
</script>
