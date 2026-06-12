<template>
  <TresGroup>
    <SimpleBuildingsInstancedLayer
      v-if="detailLevel === 'simple'"
      :buildings="buildings"
    />
    <template v-else>
      <BuildingMesh
        v-for="building in visibleBuildings"
        :key="building.id"
        :building="building"
        detail-level="full"
      />
    </template>
  </TresGroup>
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { computed, ref, watch } from 'vue'

import type { GeneratedBuilding } from '../../../types/generatedWorld'
import BuildingMesh from './BuildingMesh.vue'
import SimpleBuildingsInstancedLayer from './SimpleBuildingsInstancedLayer.vue'

const FULL_REVEAL_PER_SECOND = 18

const props = defineProps<{
  buildings: GeneratedBuilding[]
  detailLevel: 'full' | 'simple'
}>()

const visibleCount = ref(props.detailLevel === 'full' ? 0 : props.buildings.length)
const revealBudget = ref(0)
const visibleBuildings = computed(() => props.buildings.slice(0, visibleCount.value))
const buildingSignature = computed(() => props.buildings.map((building) => building.id).join('|'))

watch(
  () => [props.detailLevel, buildingSignature.value] as const,
  ([detailLevel]) => {
    visibleCount.value = detailLevel === 'full' ? 0 : props.buildings.length
    revealBudget.value = 0
  },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  if (props.detailLevel !== 'full' || visibleCount.value >= props.buildings.length) {
    return
  }

  revealBudget.value += delta * FULL_REVEAL_PER_SECOND

  const nextBuildings = Math.floor(revealBudget.value)

  if (nextBuildings <= 0) {
    return
  }

  revealBudget.value -= nextBuildings
  visibleCount.value = Math.min(props.buildings.length, visibleCount.value + nextBuildings)
})
</script>
