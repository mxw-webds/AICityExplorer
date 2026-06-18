<template>
  <primitive :object="group" />
</template>

<script setup lang="ts">
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { VolumetricFogConfig } from '../../../core/environment'

const props = defineProps<{
  camera: PerspectiveCamera
  fog: VolumetricFogConfig
}>()

const group = new Group()
const planeGeometry = new PlaneGeometry(360, 42)
const layers: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []

createLayers()
syncLayers()

watch(
  () => props.fog,
  () => {
    syncLayers()
  },
  { deep: true },
)

watch(
  () => props.camera.position,
  () => {
    syncGroupPosition()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  layers.forEach((layer) => {
    group.remove(layer)
    layer.material.dispose()
  })
  planeGeometry.dispose()
})

function createLayers(): void {
  for (let index = 0; index < 8; index += 1) {
    const material = new MeshBasicMaterial({
      color: props.fog.color,
      depthWrite: false,
      opacity: 0,
      transparent: true,
    })
    const layer = new Mesh(planeGeometry, material)

    layers.push(layer)
    group.add(layer)
  }
}

function syncLayers(): void {
  syncGroupPosition()

  layers.forEach((layer, index) => {
    const enabled = props.fog.enabled && index < props.fog.layerCount
    const depth = 38 + index * 22
    const height = 2 + index * props.fog.verticalFalloff * 2.8
    const opacityFalloff = 1 - index / Math.max(props.fog.layerCount, 1)

    layer.visible = enabled
    layer.position.set(0, height, -depth)
    layer.scale.set(1 + index * 0.18, 1 + index * 0.08, 1)
    layer.material.color.set(props.fog.color)
    layer.material.opacity = enabled
      ? props.fog.layerOpacity * props.fog.horizonBlend * Math.max(opacityFalloff, 0.22)
      : 0
  })
}

function syncGroupPosition(): void {
  group.position.set(props.camera.position.x, props.camera.position.y, props.camera.position.z)
  group.rotation.y = props.camera.rotation.y
}
</script>
