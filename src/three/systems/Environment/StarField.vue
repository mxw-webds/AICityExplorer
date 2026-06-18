<template>
  <primitive :object="points" />
</template>

<script setup lang="ts">
import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three'
import { useLoop } from '@tresjs/core'
import { onBeforeUnmount, watch } from 'vue'

import { SeedRandom } from '../../utils/SeedRandom'

const props = defineProps<{
  count: number
  color: string
  seed: number
}>()

const geometry = new BufferGeometry()
const material = new PointsMaterial({
  color: props.color,
  depthWrite: false,
  opacity: props.count > 0 ? 0.82 : 0,
  size: 0.82,
  transparent: true,
})
const points = new Points(geometry, material)
const { onBeforeRender } = useLoop()

updateGeometry()

watch(
  () => [props.count, props.seed] as const,
  () => {
    updateGeometry()
  },
)

watch(
  () => props.color,
  (color) => {
    material.color.set(color)
  },
)

onBeforeRender(({ elapsed }) => {
  material.opacity = props.count > 0 ? 0.62 + Math.sin(elapsed * 1.8) * 0.18 : 0
  material.size = 0.72 + Math.sin(elapsed * 2.3 + props.seed) * 0.12
})

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})

function updateGeometry(): void {
  geometry.setAttribute('position', new BufferAttribute(createPositions(), 3))
  material.opacity = props.count > 0 ? 0.82 : 0
}

function createPositions(): Float32Array {
  const random = new SeedRandom(props.seed + 2_404)
  const positions = new Float32Array(props.count * 3)

  for (let index = 0; index < props.count; index += 1) {
    const offset = index * 3
    positions[offset] = random.nextFloat(-160, 160)
    positions[offset + 1] = random.nextFloat(70, 150)
    positions[offset + 2] = random.nextFloat(-170, -80)
  }

  return positions
}
</script>
