<template>
  <TresGroup>
    <TresMesh
      :position="ground.position"
      :rotation="ground.rotation"
      receive-shadow
    >
      <TresPlaneGeometry :args="ground.size" />
      <TresMeshStandardMaterial
        :color="ground.color"
        :metalness="ground.metalness"
        :roughness="ground.roughness"
      />
    </TresMesh>
    <TresGridHelper :args="ground.gridArgs" />
  </TresGroup>
</template>

<script setup lang="ts">
import { GroundSystem } from './GroundSystem'

const props = defineProps<{
  color?: string
}>()

const ground = new GroundSystem(props.color)
</script>
