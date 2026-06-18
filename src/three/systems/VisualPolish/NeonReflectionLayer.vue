<template>
  <primitive :object="instancedMesh" />
</template>

<script setup lang="ts">
import {
  AdditiveBlending,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
} from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { VisualPolishState } from '../../../core/visual-polish'
import type { Chunk } from '../../../types/chunk'
import type { GeneratedBuilding, GeneratedRoad } from '../../../types/generatedWorld'
import { SeedRandom } from '../../utils/SeedRandom'

const MAX_REFLECTIONS = 1000

const props = defineProps<{
  chunks: Chunk[]
  seed: number
  state: VisualPolishState
}>()

const geometry = new PlaneGeometry(1, 1)
const material = new MeshBasicMaterial({
  blending: AdditiveBlending,
  color: '#ffffff',
  depthWrite: false,
  opacity: props.state.neonReflection.intensity * 0.32,
  transparent: true,
})
const instancedMesh = new InstancedMesh(
  geometry,
  material,
  MAX_REFLECTIONS,
)
const matrix = new Matrix4()
const object = new Object3D()
const color = new Color()

syncReflections()

watch(
  () => [props.seed, getChunkSignature(), props.state.theme, props.state.weather] as const,
  () => {
    syncReflections()
  },
)

watch(
  () => props.state.neonReflection,
  () => {
    material.opacity = props.state.neonReflection.enabled
      ? props.state.neonReflection.intensity * props.state.wetSurface.reflectionIntensity * 0.24
      : 0
    material.needsUpdate = true
    syncReflections()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
  instancedMesh.dispose()
})

function syncReflections(): void {
  const config = props.state.neonReflection
  const roads = props.chunks.flatMap((chunk) => chunk.world.roads)
  const buildings = props.chunks
    .flatMap((chunk) => chunk.world.buildings)
    .filter((building) => building.facade.hasNeonStripe)
  const targetCount = config.enabled
    ? Math.min(config.maxCount, Math.min(buildings.length * 4, roads.length * 24), MAX_REFLECTIONS)
    : 0
  const random = new SeedRandom(props.seed + 42_100)

  instancedMesh.count = targetCount
  instancedMesh.visible = targetCount > 0

  if (targetCount === 0 || roads.length === 0 || buildings.length === 0) {
    instancedMesh.instanceMatrix.needsUpdate = true
    return
  }

  for (let index = 0; index < targetCount; index += 1) {
    const building = buildings[index % buildings.length] as GeneratedBuilding
    const road = getNearestRoad(building, roads)
    const colorValue = getReflectionColor(building, index)
    const offset = random.nextFloat(-road.width * 0.28, road.width * 0.28)
    const side = index % 2 === 0 ? 1 : -1
    const width = random.nextFloat(2.2, 4.8) * config.blurScale
    const length = random.nextFloat(7.5, 18) * config.blurScale
    const roadVectorX = Math.cos(road.rotationY)
    const roadVectorZ = -Math.sin(road.rotationY)
    const alongVectorX = Math.sin(road.rotationY)
    const alongVectorZ = Math.cos(road.rotationY)
    const centerX =
      road.position.x +
      alongVectorX * random.nextFloat(-road.length * 0.38, road.length * 0.38) +
      roadVectorX * offset +
      (building.position.x - road.position.x) * 0.18 * side
    const centerZ =
      road.position.z +
      alongVectorZ * random.nextFloat(-road.length * 0.38, road.length * 0.38) +
      roadVectorZ * offset +
      (building.position.z - road.position.z) * 0.18 * side

    object.position.set(centerX, 0.058 + (index % 7) * 0.0007, centerZ)
    object.rotation.set(-Math.PI / 2, 0, road.rotationY + random.nextFloat(-0.08, 0.08))
    object.scale.set(width, length, 1)
    object.updateMatrix()
    matrix.copy(object.matrix)
    instancedMesh.setMatrixAt(index, matrix)
    instancedMesh.setColorAt(index, color.set(colorValue))
  }

  if (instancedMesh.instanceColor) {
    instancedMesh.instanceColor.needsUpdate = true
  }

  instancedMesh.instanceMatrix.needsUpdate = true
}

function getNearestRoad(building: GeneratedBuilding, roads: GeneratedRoad[]): GeneratedRoad {
  let nearest = roads[0] as GeneratedRoad
  let nearestDistance = Number.POSITIVE_INFINITY

  roads.forEach((road) => {
    const distance = Math.hypot(building.position.x - road.position.x, building.position.z - road.position.z)

    if (distance < nearestDistance) {
      nearest = road
      nearestDistance = distance
    }
  })

  return nearest
}

function getReflectionColor(building: GeneratedBuilding, index: number): string {
  const configuredColor = props.state.neonReflection.colors[index % props.state.neonReflection.colors.length]

  return building.accentColor || configuredColor || '#25d9ff'
}

function getChunkSignature(): string {
  return props.chunks.map((chunk) => chunk.id).join('|')
}
</script>
