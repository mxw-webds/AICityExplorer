<template>
  <TresGroup>
    <TresGroup
      v-for="beacon in beacons"
      :key="beacon.id"
      ref="beaconRefs"
      :position="[beacon.position.x, 0.2, beacon.position.z]"
    >
      <TresMesh :position="[0, beacon.height / 2, 0]">
        <TresCylinderGeometry :args="[0.22, 0.55, beacon.height, 16, 1, true]" />
        <TresMeshBasicMaterial
          :color="beacon.color"
          :opacity="0.62"
          :tone-mapped="false"
          transparent
        />
      </TresMesh>
      <TresMesh :rotation="[-Math.PI / 2, 0, 0]">
        <TresRingGeometry :args="[1.2, 3.2, 48]" />
        <TresMeshBasicMaterial
          :color="beacon.color"
          :opacity="0.9"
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
import type { DiscoveryPoint, DiscoveryRarity } from '../../../types/discover'

interface BeaconView {
  id: string
  position: DiscoveryPoint['position']
  color: string
  height: number
}

const props = defineProps<{
  discoveries: DiscoveryPoint[]
  discoveredIds: string[]
  state: VisualPolishState
}>()

const beaconRefs = ref<Group[]>([])
const discoveredIdSet = computed(() => new Set(props.discoveredIds))
const beacons = computed<BeaconView[]>(() => {
  if (!props.state.beacon.enabled) {
    return []
  }

  return props.discoveries
    .filter((discovery) => !discoveredIdSet.value.has(discovery.id))
    .slice(0, props.state.beacon.maxCount)
    .map((discovery) => ({
      id: discovery.id,
      position: discovery.position,
      color: getBeaconColor(discovery.rarity),
      height: getBeaconHeight(discovery.rarity),
    }))
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  beaconRefs.value.forEach((beacon, index) => {
    const pulse = 1 + Math.sin(elapsed * 2.4 + index) * 0.12

    beacon.scale.set(pulse, 1, pulse)
  })
})

function getBeaconColor(rarity: DiscoveryRarity): string {
  if (rarity === 'legendary') return '#ffd166'
  if (rarity === 'rare') return '#b88cff'

  return '#4da3ff'
}

function getBeaconHeight(rarity: DiscoveryRarity): number {
  if (rarity === 'legendary') return 150
  if (rarity === 'rare') return 100

  return 50
}
</script>
