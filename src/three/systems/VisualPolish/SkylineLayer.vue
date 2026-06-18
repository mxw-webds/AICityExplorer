<template>
  <primitive :object="instancedMesh" />
</template>

<script setup lang="ts">
import { InstancedMesh, Matrix4, MeshBasicMaterial, Object3D, BoxGeometry } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { VisualPolishState } from '../../../core/visual-polish'
import { SeedRandom } from '../../utils/SeedRandom'

const props = defineProps<{
  camera: PerspectiveCamera
  seed: number
  state: VisualPolishState
}>()

const geometry = new BoxGeometry(1, 1, 1)
const material = new MeshBasicMaterial({
  color: props.state.skyline.color,
  opacity: props.state.skyline.opacity,
  transparent: true,
})
const instancedMesh = new InstancedMesh(geometry, material, props.state.skyline.count)
const matrix = new Matrix4()
const object = new Object3D()

syncSkyline()

watch(
  () => [props.seed, props.state.theme, props.state.skyline.count] as const,
  () => syncSkyline(),
)

watch(
  () => props.state.skyline,
  (skyline) => {
    material.color.set(skyline.color)
    material.opacity = skyline.opacity
    instancedMesh.visible = skyline.enabled
  },
  { deep: true },
)

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
  instancedMesh.dispose()
})

function syncSkyline(): void {
  const random = new SeedRandom(props.seed + 9_901)
  const radius = props.state.skyline.radius

  for (let index = 0; index < props.state.skyline.count; index += 1) {
    const angle = (Math.PI * 2 * index) / props.state.skyline.count + random.nextFloat(-0.002, 0.002)
    const isMegaTower = index % props.state.skyline.megaTowerEvery === 0
    const layerOffset = index % 3
    const width = isMegaTower ? random.nextFloat(12, 24) : random.nextFloat(4, 11)
    const height = isMegaTower ? random.nextFloat(90, 155) : random.nextFloat(24, 92)
    const depth = isMegaTower ? random.nextFloat(10, 24) : random.nextFloat(5, 14)
    const currentRadius = radius + layerOffset * 28 + random.nextFloat(-8, 8)

    object.position.set(
      Math.cos(angle) * currentRadius + props.camera.position.x,
      height / 2 - 4 - layerOffset * 1.8,
      Math.sin(angle) * currentRadius + props.camera.position.z,
    )
    object.scale.set(width, height, depth)
    object.updateMatrix()
    matrix.copy(object.matrix)
    instancedMesh.setMatrixAt(index, matrix)
  }

  instancedMesh.instanceMatrix.needsUpdate = true
  instancedMesh.visible = props.state.skyline.enabled
}
</script>
