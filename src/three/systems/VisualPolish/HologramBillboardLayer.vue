<template>
  <TresGroup>
    <TresGroup
      v-for="billboard in billboards"
      :key="billboard.id"
      ref="billboardRefs"
      :position="billboard.position"
      :rotation="[0, billboard.rotationY, 0]"
    >
      <TresMesh>
        <TresPlaneGeometry :args="[billboard.width, billboard.height]" />
        <TresMeshBasicMaterial
          :color="state.billboard.color"
          :opacity="0.96"
          :tone-mapped="false"
          transparent
        />
      </TresMesh>
      <TresMesh :position="[0, 0, 0.012]">
        <TresPlaneGeometry :args="[billboard.width * 0.72, billboard.height * 0.18]" />
        <TresMeshBasicMaterial
          color="#ffffff"
          :opacity="0.92"
          :tone-mapped="false"
          transparent
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { computed, ref } from 'vue'
import type { Group } from 'three'

import type { VisualPolishState } from '../../../core/visual-polish'
import type { GeneratedBuilding } from '../../../types/generatedWorld'

interface BillboardView {
  id: string
  position: [number, number, number]
  rotationY: number
  width: number
  height: number
}

const props = defineProps<{
  buildings: GeneratedBuilding[]
  state: VisualPolishState
}>()

const billboardRefs = ref<Group[]>([])
const billboards = computed<BillboardView[]>(() => {
  if (!props.state.billboard.enabled) {
    return []
  }

  return props.buildings
    .filter((building, index) => building.facade.hasNeonStripe || index % 5 === 0)
    .slice(0, props.state.billboard.maxCount)
    .map((building, index) => ({
      id: `${building.id}-billboard`,
      position: [
        building.position.x,
        building.size.y * 0.58 + 3 + (index % 3),
        building.position.z + building.size.z * 0.52 + 0.08,
      ],
      rotationY: 0,
      width: Math.min(building.size.x * 0.7, 7),
      height: 1.4,
    }))
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  billboardRefs.value.forEach((billboard, index) => {
    const pulse = 1 + Math.sin(elapsed * 3.2 + index) * 0.08
    const flicker = Math.sin(elapsed * 18 + index * 4) > -0.86 ? 1 : 0.62

    billboard.position.y += Math.sin(elapsed * 1.2 + index) * 0.002
    billboard.scale.set(pulse * flicker, pulse, 1)
  })
})
</script>
