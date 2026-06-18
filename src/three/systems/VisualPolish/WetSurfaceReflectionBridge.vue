<template>
  <TresGroup />
</template>

<script setup lang="ts">
import { useTres } from '@tresjs/core'
import {
  CanvasTexture,
  Mesh,
  MeshStandardMaterial,
} from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { WetSurfaceConfig } from '../../../core/visual-polish'
import type { Texture } from 'three'

const ROAD_WET_MATERIAL_NAME = 'wet-surface-road'
const DEFAULT_ROAD_ROUGHNESS = 0.8
const DEFAULT_ROAD_METALNESS = 0.1
const DEFAULT_REFLECTION_INTENSITY = 0.18

const props = defineProps<{
  wetSurface: WetSurfaceConfig
}>()

const { scene } = useTres()
const reflectionTexture = createReflectionTexture()
let previousEnvironment: Texture | null = null

syncEnvironment()
syncRoadMaterials()

watch(
  () => props.wetSurface,
  () => {
    syncEnvironment()
    syncRoadMaterials()
  },
  { deep: true },
)

watch(
  () => scene.value.children.length,
  () => {
    syncRoadMaterials()
  },
)

onBeforeUnmount(() => {
  scene.value.environment = previousEnvironment
  updateRoadMaterials({
    roughness: DEFAULT_ROAD_ROUGHNESS,
    metalness: DEFAULT_ROAD_METALNESS,
    envMapIntensity: DEFAULT_REFLECTION_INTENSITY,
  })
  reflectionTexture.dispose()
})

function syncEnvironment(): void {
  if (props.wetSurface.enabled) {
    if (!previousEnvironment) {
      previousEnvironment = scene.value.environment
    }

    scene.value.environment = reflectionTexture
    return
  }

  scene.value.environment = previousEnvironment
}

function syncRoadMaterials(): void {
  if (!props.wetSurface.enabled) {
    updateRoadMaterials({
      roughness: DEFAULT_ROAD_ROUGHNESS,
      metalness: DEFAULT_ROAD_METALNESS,
      envMapIntensity: DEFAULT_REFLECTION_INTENSITY,
    })
    return
  }

  updateRoadMaterials({
    roughness: props.wetSurface.roughness,
    metalness: props.wetSurface.metalness,
    envMapIntensity: props.wetSurface.reflectionIntensity,
  })
}

function updateRoadMaterials(values: {
  roughness: number
  metalness: number
  envMapIntensity: number
}): void {
  scene.value.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return
    }

    const materials = Array.isArray(object.material) ? object.material : [object.material]

    materials.forEach((material) => {
      if (!(material instanceof MeshStandardMaterial) || material.name !== ROAD_WET_MATERIAL_NAME) {
        return
      }

      material.roughness = values.roughness
      material.metalness = values.metalness
      material.envMapIntensity = values.envMapIntensity
      material.needsUpdate = true
    })
  })
}

function createReflectionTexture(): CanvasTexture {
  const canvas = globalThis.document.createElement('canvas')
  canvas.width = 16
  canvas.height = 16

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('WetSurfaceReflectionBridge requires a 2D canvas context.')
  }

  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  gradient.addColorStop(0, '#82d6ff')
  gradient.addColorStop(0.5, '#ff5adc')
  gradient.addColorStop(1, '#0c1020')
  context.fillStyle = gradient
  context.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true

  return texture
}
</script>
