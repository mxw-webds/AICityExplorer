<template>
  <primitive :object="group" />
</template>

<script setup lang="ts">
import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { SkyConfig } from '../../../core/environment'

const props = defineProps<{
  sky: SkyConfig
}>()

const group = new Group()
const sunGeometry = new SphereGeometry(5.5, 24, 12)
const moonGeometry = new SphereGeometry(3.2, 24, 12)
const sunMaterial = new MeshBasicMaterial({ color: props.sky.sunColor })
const moonMaterial = new MeshBasicMaterial({ color: props.sky.moonColor })
const sunMesh = new Mesh(sunGeometry, sunMaterial)
const moonMesh = new Mesh(moonGeometry, moonMaterial)

group.add(sunMesh, moonMesh)
syncBodies()

watch(
  () => props.sky,
  () => {
    syncBodies()
  },
)

onBeforeUnmount(() => {
  group.remove(sunMesh, moonMesh)
  sunGeometry.dispose()
  moonGeometry.dispose()
  sunMaterial.dispose()
  moonMaterial.dispose()
})

function syncBodies(): void {
  sunMesh.position.set(...props.sky.sunPosition)
  sunMaterial.color.set(props.sky.sunColor)
  moonMesh.position.set(...props.sky.moonPosition)
  moonMaterial.color.set(props.sky.moonColor)
}
</script>
