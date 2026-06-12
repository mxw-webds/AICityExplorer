<template>
  <TresPoints ref="pointsRef">
    <TresBufferGeometry ref="geometryRef">
      <TresBufferAttribute
        :args="initialAttributeArgs"
        attach="attributes-position"
      />
    </TresBufferGeometry>
    <TresPointsMaterial
      :color="config.color"
      :depth-write="false"
      :opacity="config.opacity"
      :size="config.size"
      transparent
    />
  </TresPoints>
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { computed, shallowRef, watch } from 'vue'
import type { BufferGeometry, PerspectiveCamera, Points } from 'three'
import { BufferAttribute } from 'three'

import type { EnvironmentWeather } from '../../../types/blueprint'
import { SeedRandom } from '../../utils/SeedRandom'
import { PolishSystem } from './PolishSystem'

const FIELD_HALF_SPAN = 80
const polishSystem = new PolishSystem()

const props = defineProps<{
  camera: PerspectiveCamera
  seed: number
  weather: EnvironmentWeather
}>()

const pointsRef = shallowRef<Points>()
const geometryRef = shallowRef<BufferGeometry>()
const config = computed(() => polishSystem.getParticleConfig(props.weather, props.seed))
const positions = shallowRef(createPositions())
const initialAttributeArgs: [Float32Array, number] = [positions.value, 3]

watch(
  () => [props.seed, props.weather] as const,
  () => {
    positions.value = createPositions()
    geometryRef.value?.setAttribute('position', new BufferAttribute(positions.value, 3))
  },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta, elapsed }) => {
  syncParticleFieldPosition()
  const positionAttribute = geometryRef.value?.getAttribute('position')

  if (!positionAttribute) {
    return
  }

  const values = positionAttribute.array

  if (!(values instanceof Float32Array)) {
    return
  }

  updateParticles(values, delta, elapsed)
  positionAttribute.needsUpdate = true
})

function syncParticleFieldPosition(): void {
  const points = pointsRef.value

  if (!points) {
    return
  }

  points.position.set(props.camera.position.x, props.camera.position.y + 22, props.camera.position.z)
}

function createPositions(): Float32Array {
  const random = new SeedRandom(props.seed + 808)
  const values = new Float32Array(config.value.count * 3)

  for (let index = 0; index < config.value.count; index += 1) {
    resetParticle(
      values,
      index,
      random.nextFloat(-config.value.verticalSpan / 2, config.value.verticalSpan / 2),
    )
  }

  return values
}

function updateParticles(values: Float32Array, delta: number, elapsed: number): void {
  const top = config.value.verticalSpan / 2
  const bottom = -config.value.verticalSpan / 2

  for (let index = 0; index < config.value.count; index += 1) {
    const offset = index * 3
    const sway = Math.sin(elapsed * 1.8 + index * 0.37) * config.value.wind * 0.12

    values[offset] += (config.value.wind + sway) * delta
    values[offset + 1] -= config.value.speed * delta
    values[offset + 2] += sway * delta

    if (values[offset + 1] < bottom || Math.abs(values[offset]) > FIELD_HALF_SPAN) {
      resetParticle(values, index, top)
    }
  }
}

function resetParticle(values: Float32Array, index: number, y: number): void {
  const random = new SeedRandom(props.seed + 1_200 + index * 97)
  const offset = index * 3

  values[offset] = random.nextFloat(-FIELD_HALF_SPAN, FIELD_HALF_SPAN)
  values[offset + 1] = y
  values[offset + 2] = random.nextFloat(-FIELD_HALF_SPAN, FIELD_HALF_SPAN)
}
</script>
