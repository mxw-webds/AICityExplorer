<template>
  <primitive :object="spawnedBuilding.object" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, shallowRef, watch } from 'vue'

import type { WorldTheme } from '../../../types/blueprint'
import type { GeneratedBuilding } from '../../../types/generatedWorld'
import { buildingSpawner, type SpawnedBuilding } from './BuildingSpawner'

const props = defineProps<{
  building: GeneratedBuilding
  theme: WorldTheme
}>()

const spawnedBuilding = shallowRef<SpawnedBuilding>(buildingSpawner.spawn(props.theme, props.building))

watch(
  () => [props.theme, props.building.id] as const,
  () => {
    buildingSpawner.despawn(spawnedBuilding.value)
    spawnedBuilding.value = buildingSpawner.spawn(props.theme, props.building)
  },
)

watch(
  () => props.building,
  (building) => {
    buildingSpawner.despawn(spawnedBuilding.value)
    spawnedBuilding.value = buildingSpawner.spawn(props.theme, building)
  },
)

onBeforeUnmount(() => {
  buildingSpawner.despawn(spawnedBuilding.value)
})
</script>
