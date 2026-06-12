<template>
  <TresGroup>
    <TresGroup
      v-for="discovery in discoveries"
      :key="discovery.id"
      ref="markerRefs"
      :position="[discovery.position.x, 0.16, discovery.position.z]"
    >
      <TresMesh :rotation="[-Math.PI / 2, 0, 0]">
        <TresRingGeometry :args="[1.4, 2.4, 32]" />
        <TresMeshBasicMaterial
          ref="materialRefs"
          :color="getDiscoveryColor(discovery.rarity)"
          :opacity="0"
          transparent
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { computed, ref } from 'vue'
import type { Group, MeshBasicMaterial } from 'three'

import type { DiscoveryPoint, DiscoveryRarity } from '../../../types/discover'

const props = defineProps<{
  discoveries: DiscoveryPoint[]
  discoveredIds: string[]
}>()

const markerRefs = ref<Group[]>([])
const materialRefs = ref<MeshBasicMaterial[]>([])

const discoveredIdSet = computed(() => new Set(props.discoveredIds))

function getDiscoveryColor(rarity: DiscoveryRarity): string {
  return rarity === 'rare' ? '#FFD166' : '#4DFFB8'
}

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  markerRefs.value.forEach((marker, index) => {
    const discovery = props.discoveries[index]
    const visible = discovery ? discoveredIdSet.value.has(discovery.id) : false
    const pulse = visible ? 1 + Math.sin(elapsed * 2.6 + index) * 0.08 : 0.001
    const material = materialRefs.value[index]

    marker.rotation.y = visible ? elapsed * 0.7 : 0
    marker.scale.setScalar(pulse)

    if (material) {
      material.opacity = visible ? 0.72 : 0
    }
  })
})
</script>
