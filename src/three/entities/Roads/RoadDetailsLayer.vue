<template>
  <TresGroup>
    <TresMesh
      v-for="line in laneLines"
      :key="line.id"
      :position="[line.x, 0.045, line.z]"
      :rotation="[-Math.PI / 2, 0, line.rotationY]"
      :scale="detailScale"
    >
      <TresPlaneGeometry :args="[0.16, line.length]" />
      <TresMeshBasicMaterial
        color="#D7E3F4"
        :opacity="detailOpacity * 0.62"
        transparent
      />
    </TresMesh>

    <TresGroup
      v-for="lamp in lamps"
      :key="lamp.id"
      :position="[lamp.x, 0, lamp.z]"
      :scale="detailScale"
    >
      <TresMesh :position="[0, 2.5, 0]">
        <TresCylinderGeometry :args="[0.08, 0.1, 5, 8]" />
        <TresMeshStandardMaterial
          color="#1F2937"
          :roughness="0.7"
        />
      </TresMesh>
      <TresMesh :position="[0, 5.2, 0]">
        <TresSphereGeometry :args="[0.34, 12, 8]" />
        <TresMeshBasicMaterial
          color="#FFD166"
          :tone-mapped="false"
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Vector3Tuple } from 'three'

import type { GeneratedRoad } from '../../../types/generatedWorld'
import { createLaneLines, createStreetLamps } from './roadDetails'

const props = defineProps<{
  roads: GeneratedRoad[]
  visible: boolean
}>()

const laneLines = computed(() => createLaneLines(props.roads))

const lamps = computed(() => createStreetLamps(props.roads))

const detailOpacity = computed(() => (props.visible ? 1 : 0))

const detailScale = computed<Vector3Tuple>(() => {
  return props.visible ? [1, 1, 1] : [0.001, 0.001, 0.001]
})
</script>
