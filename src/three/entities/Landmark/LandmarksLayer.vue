<template>
  <TresGroup>
    <TresMesh
      v-for="landmark in landmarks"
      :key="landmark.id"
      :position="[landmark.position.x, landmark.size.y / 2, landmark.position.z]"
      :scale="detailScale"
    >
      <TresCylinderGeometry
        :args="[landmark.size.x * 0.45, landmark.size.z * 0.55, landmark.size.y, 8]"
      />
      <TresMeshStandardMaterial
        :color="landmark.color"
        :emissive="landmark.accentColor"
        :emissive-intensity="getEmissiveIntensity(landmark.rarity)"
        :metalness="0.18"
        :roughness="0.58"
      />
    </TresMesh>

    <TresMesh
      v-for="landmark in landmarks"
      :key="landmark.area.id"
      :position="[landmark.area.position.x, 0.08, landmark.area.position.z]"
      :rotation="[-Math.PI / 2, 0, 0]"
      :scale="detailScale"
    >
      <TresRingGeometry :args="[landmark.area.radius * 0.96, landmark.area.radius, 48]" />
      <TresMeshBasicMaterial
        :color="landmark.accentColor"
        :opacity="detailOpacity * getAreaOpacity(landmark.rarity)"
        transparent
      />
    </TresMesh>
  </TresGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Vector3Tuple } from 'three'

import type { GeneratedLandmark } from '../../../types/generatedWorld'

const props = defineProps<{
  landmarks: GeneratedLandmark[]
  visible: boolean
}>()

const detailOpacity = computed(() => (props.visible ? 1 : 0))

const detailScale = computed<Vector3Tuple>(() => {
  return props.visible ? [1, 1, 1] : [0.001, 0.001, 0.001]
})

function getEmissiveIntensity(rarity: GeneratedLandmark['rarity']): number {
  if (rarity === 'legendary') return 0.16
  if (rarity === 'rare') return 0.1

  return 0.05
}

function getAreaOpacity(rarity: GeneratedLandmark['rarity']): number {
  if (rarity === 'legendary') return 0.34
  if (rarity === 'rare') return 0.24

  return 0.16
}

</script>
