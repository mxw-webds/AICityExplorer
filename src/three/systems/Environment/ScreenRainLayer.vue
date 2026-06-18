<template>
  <primitive :object="group" />
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { BufferAttribute, BufferGeometry, LineBasicMaterial, LineSegments } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { CinematicWeatherConfig } from '../../../core/environment'
import { SeedRandom } from '../../utils/SeedRandom'

const MAX_STREAKS = 180

const props = defineProps<{
  camera: PerspectiveCamera
  seed: number
  weather: CinematicWeatherConfig
}>()

const geometry = new BufferGeometry()
const material = new LineBasicMaterial({
  color: '#c9ecff',
  opacity: getOpacity(),
  transparent: true,
})
const group = new LineSegments(geometry, material)

updateGeometry()

watch(
  () => [props.seed, props.weather.rainStreaks, props.weather.intensity] as const,
  () => {
    updateGeometry()
  },
)

watch(
  () => props.weather,
  () => {
    material.opacity = getOpacity()
  },
  { deep: true },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  group.position.set(props.camera.position.x, props.camera.position.y, props.camera.position.z)
  group.rotation.set(props.camera.rotation.x, props.camera.rotation.y, props.camera.rotation.z)
  group.position.x += Math.sin(elapsed * 9) * 0.06 * props.weather.intensity
  group.position.y += Math.cos(elapsed * 7) * 0.04 * props.weather.intensity
})

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})

function updateGeometry(): void {
  geometry.setAttribute('position', new BufferAttribute(createPositions(), 3))
  material.opacity = getOpacity()
}

function createPositions(): Float32Array {
  const streakCount = props.weather.rainStreaks
    ? Math.min(Math.round(MAX_STREAKS * props.weather.intensity), MAX_STREAKS)
    : 0
  const random = new SeedRandom(props.seed + 7_701)
  const values = new Float32Array(streakCount * 2 * 3)

  for (let index = 0; index < streakCount; index += 1) {
    const offset = index * 6
    const x = random.nextFloat(-18, 18)
    const y = random.nextFloat(-9, 9)
    const z = random.nextFloat(-18, -8)
    const length = random.nextFloat(0.7, 1.8)
    const wind = props.weather.windShift * 0.08

    values[offset] = x
    values[offset + 1] = y
    values[offset + 2] = z
    values[offset + 3] = x + wind
    values[offset + 4] = y - length
    values[offset + 5] = z
  }

  return values
}

function getOpacity(): number {
  return props.weather.rainStreaks ? Math.min(props.weather.intensity * 0.42, 0.58) : 0
}
</script>
