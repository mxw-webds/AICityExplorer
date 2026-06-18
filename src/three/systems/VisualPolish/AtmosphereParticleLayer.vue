<template>
  <primitive :object="points" />
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { VisualPolishState } from '../../../core/visual-polish'
import { SeedRandom } from '../../utils/SeedRandom'

const SPAN = 110

const props = defineProps<{
  camera: PerspectiveCamera
  seed: number
  state: VisualPolishState
}>()

const geometry = new BufferGeometry()
const material = new PointsMaterial({
  color: props.state.atmosphereParticle.color,
  depthWrite: false,
  opacity: 0.62,
  size: 0.22,
  transparent: true,
})
const points = new Points(geometry, material)

updateGeometry()

watch(
  () => [props.seed, props.state.theme, props.state.atmosphereParticle.count] as const,
  () => updateGeometry(),
)

watch(
  () => props.state.atmosphereParticle,
  (particle) => {
    material.color.set(particle.color)
    material.opacity = particle.enabled ? 0.62 : 0
  },
  { deep: true },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta, elapsed }) => {
  points.position.set(props.camera.position.x, props.camera.position.y + 18, props.camera.position.z)

  const attribute = geometry.getAttribute('position')

  if (!props.state.atmosphereParticle.enabled || !attribute || !(attribute.array instanceof Float32Array)) {
    return
  }

  for (let index = 0; index < props.state.atmosphereParticle.count; index += 1) {
    const offset = index * 3
    const drift = Math.sin(elapsed * 0.8 + index) * 0.6

    attribute.array[offset] += drift * delta
    attribute.array[offset + 1] += props.state.atmosphereParticle.speed * delta

    if (attribute.array[offset + 1] > 36) {
      attribute.array[offset + 1] = -10
    }
  }

  attribute.needsUpdate = true
})

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})

function updateGeometry(): void {
  const random = new SeedRandom(props.seed + 8_801)
  const count = Math.min(props.state.atmosphereParticle.count, 1000)
  const values = new Float32Array(count * 3)

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3

    values[offset] = random.nextFloat(-SPAN, SPAN)
    values[offset + 1] = random.nextFloat(-10, 36)
    values[offset + 2] = random.nextFloat(-SPAN, SPAN)
  }

  geometry.setAttribute('position', new BufferAttribute(values, 3))
}
</script>
