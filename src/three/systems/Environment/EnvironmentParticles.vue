<template>
  <primitive :object="points" />
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { ParticleConfig } from '../../../core/environment'
import { SeedRandom } from '../../utils/SeedRandom'

const FIELD_HALF_SPAN = 82

const props = defineProps<{
  camera: PerspectiveCamera
  particle: ParticleConfig
  seed: number
}>()

const geometry = new BufferGeometry()
const material = new PointsMaterial({
  color: props.particle.color,
  depthWrite: false,
  opacity: getOpacity(),
  size: props.particle.size,
  transparent: true,
})
const points = new Points(geometry, material)

updateGeometry()

watch(
  () => [props.seed, props.particle.type, props.particle.count] as const,
  () => {
    updateGeometry()
  },
)

watch(
  () => props.particle,
  () => {
    material.color.set(props.particle.color)
    material.opacity = getOpacity()
    material.size = props.particle.size
  },
  { deep: true },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta, elapsed }) => {
  syncPosition()

  if (!props.particle.enabled) {
    return
  }

  const attribute = geometry.getAttribute('position')

  if (!attribute || !(attribute.array instanceof Float32Array)) {
    return
  }

  updatePositions(attribute.array, delta, elapsed)
  attribute.needsUpdate = true
})

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})

function syncPosition(): void {
  points.position.set(props.camera.position.x, props.camera.position.y + 24, props.camera.position.z)
}

function updateGeometry(): void {
  geometry.setAttribute('position', new BufferAttribute(createPositions(), 3))
}

function createPositions(): Float32Array {
  const random = new SeedRandom(props.seed + 4_404)
  const values = new Float32Array(props.particle.count * 3)

  for (let index = 0; index < props.particle.count; index += 1) {
    resetParticle(values, index, random.nextFloat(-props.particle.verticalSpan / 2, props.particle.verticalSpan / 2))
  }

  return values
}

function updatePositions(values: Float32Array, delta: number, elapsed: number): void {
  const top = props.particle.verticalSpan / 2
  const bottom = -props.particle.verticalSpan / 2
  const upward = props.particle.type === 'spirit' || props.particle.type === 'energy'
  const drifting = props.particle.type === 'wind' || props.particle.type === 'steam' || props.particle.type === 'fog'

  for (let index = 0; index < props.particle.count; index += 1) {
    const offset = index * 3
    const sway = Math.sin(elapsed * 1.4 + index * 0.23) * props.particle.wind * 0.12

    values[offset] += (props.particle.wind + sway) * delta
    values[offset + 1] += getVerticalDirection(upward, drifting) * props.particle.speed * delta
    values[offset + 2] += sway * delta

    if (
      values[offset + 1] < bottom ||
      values[offset + 1] > top ||
      Math.abs(values[offset]) > FIELD_HALF_SPAN
    ) {
      resetParticle(values, index, upward ? bottom : top)
    }
  }
}

function getVerticalDirection(upward: boolean, drifting: boolean): number {
  if (upward) {
    return 1
  }

  if (drifting) {
    return -0.24
  }

  return -1
}

function resetParticle(values: Float32Array, index: number, y: number): void {
  const random = new SeedRandom(props.seed + 5_500 + index * 101)
  const offset = index * 3

  values[offset] = random.nextFloat(-FIELD_HALF_SPAN, FIELD_HALF_SPAN)
  values[offset + 1] = y
  values[offset + 2] = random.nextFloat(-FIELD_HALF_SPAN, FIELD_HALF_SPAN)
}

function getOpacity(): number {
  return props.particle.enabled ? props.particle.opacity : 0
}
</script>
