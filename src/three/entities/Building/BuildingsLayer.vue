<template>
  <TresGroup>
    <SimpleBuildingsInstancedLayer
      v-if="detailLevel === 'simple'"
      :buildings="buildings"
    />
    <template v-else>
      <template
        v-for="building in visibleBuildings"
        :key="building.id"
      >
        <GLTFBuildingInstance
          v-if="getGltfDefinition(building)"
          :building="building"
          :definition="getGltfDefinition(building)!"
        />
        <BuildingAssetInstance
          v-else
          :building="building"
          :theme="theme"
        />
      </template>
    </template>
  </TresGroup>
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { computed, ref, watch } from 'vue'

import { gltfBuildingRuntime } from '../../../core/assets/GLTFBuildingRuntime'
import type { WorldTheme } from '../../../types/blueprint'
import type { GeneratedBuilding } from '../../../types/generatedWorld'
import BuildingAssetInstance from './BuildingAssetInstance.vue'
import GLTFBuildingInstance from './GLTFBuildingInstance.vue'
import SimpleBuildingsInstancedLayer from './SimpleBuildingsInstancedLayer.vue'

const FULL_REVEAL_PER_SECOND = 18
const INITIAL_FULL_REVEAL_COUNT = 6

const props = defineProps<{
  buildings: GeneratedBuilding[]
  detailLevel: 'full' | 'simple'
  theme: WorldTheme
}>()

const visibleCount = ref(props.detailLevel === 'full' ? getInitialVisibleCount() : props.buildings.length)
const revealBudget = ref(0)
const sortedBuildings = computed(() => [...props.buildings].sort(sortGltfCandidatesFirst))
const visibleBuildings = computed(() => sortedBuildings.value.slice(0, visibleCount.value))
const buildingSignature = computed(() => props.buildings.map((building) => building.id).join('|'))

watch(
  () => [props.detailLevel, buildingSignature.value] as const,
  ([detailLevel]) => {
    visibleCount.value = detailLevel === 'full' ? getInitialVisibleCount() : props.buildings.length
    revealBudget.value = 0
  },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  if (props.detailLevel !== 'full' || visibleCount.value >= sortedBuildings.value.length) {
    return
  }

  revealBudget.value += delta * FULL_REVEAL_PER_SECOND

  const nextBuildings = Math.floor(revealBudget.value)

  if (nextBuildings <= 0) {
    return
  }

  revealBudget.value -= nextBuildings
  visibleCount.value = Math.min(sortedBuildings.value.length, visibleCount.value + nextBuildings)
})

function getGltfDefinition(building: GeneratedBuilding) {
  if (!gltfBuildingRuntime.shouldUseGLTF(props.theme, building)) {
    return null
  }

  return gltfBuildingRuntime.pickDefinition(props.theme, building)
}

function sortGltfCandidatesFirst(left: GeneratedBuilding, right: GeneratedBuilding): number {
  const leftScore = gltfBuildingRuntime.shouldUseGLTF(props.theme, left) ? 0 : 1
  const rightScore = gltfBuildingRuntime.shouldUseGLTF(props.theme, right) ? 0 : 1

  if (leftScore !== rightScore) {
    return leftScore - rightScore
  }

  return left.id.localeCompare(right.id)
}

function getInitialVisibleCount(): number {
  return Math.min(props.buildings.length, INITIAL_FULL_REVEAL_COUNT)
}
</script>
