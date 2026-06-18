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
import type { GeneratedRoad } from '../../../types/generatedWorld'
import { SeedRandom } from '../../utils/SeedRandom'

const MAX_PUDDLES = 500

const props = defineProps<{
  chunks: Chunk[]
  seed: number
  state: VisualPolishState
}>()

const geometry = new PlaneGeometry(1, 1)
const material = new MeshBasicMaterial({
  blending: AdditiveBlending,
  color: '#8be8ff',
  depthWrite: false,
  opacity: props.state.waterPuddle.intensity * 0.34,
  transparent: true,
})
const instancedMesh = new InstancedMesh(geometry, material, MAX_PUDDLES)
const matrix = new Matrix4()
const object = new Object3D()

syncPuddles()

watch(
  () => [props.seed, getChunkSignature(), props.state.theme, props.state.weather] as const,
  () => {
    syncPuddles()
  },
)

watch(
  () => props.state.waterPuddle,
  () => {
    syncMaterial()
    syncPuddles()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
  instancedMesh.dispose()
})

function syncPuddles(): void {
  const config = props.state.waterPuddle
  const roads = props.chunks.flatMap((chunk) => chunk.world.roads)
  const targetCount = config.enabled ? Math.min(config.maxCount, roads.length * 18, MAX_PUDDLES) : 0
  const random = new SeedRandom(props.seed + 31_700)
  const acceptedPositions: Array<{ x: number; z: number }> = []

  instancedMesh.count = Math.max(targetCount, 0)
  instancedMesh.visible = targetCount > 0

  if (targetCount === 0 || roads.length === 0) {
    instancedMesh.instanceMatrix.needsUpdate = true
    return
  }

  for (let index = 0; index < targetCount; index += 1) {
    const puddle = createPuddle(index, roads, random, acceptedPositions)

    object.position.set(puddle.x, 0.052 + (index % 5) * 0.0008, puddle.z)
    object.rotation.set(-Math.PI / 2, 0, puddle.rotation)
    object.scale.set(puddle.width, puddle.length, 1)
    object.updateMatrix()
    matrix.copy(object.matrix)
    instancedMesh.setMatrixAt(index, matrix)
  }

  instancedMesh.instanceMatrix.needsUpdate = true
}

function createPuddle(
  index: number,
  roads: GeneratedRoad[],
  random: SeedRandom,
  acceptedPositions: Array<{ x: number; z: number }>,
): {
  x: number
  z: number
  width: number
  length: number
  rotation: number
} {
  let candidate = createPuddleCandidate(index, roads, random)

  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (!hasNearbyPuddle(candidate, acceptedPositions)) {
      break
    }

    candidate = createPuddleCandidate(index + attempt + 1, roads, random)
  }

  acceptedPositions.push({ x: candidate.x, z: candidate.z })

  return candidate
}

function createPuddleCandidate(
  index: number,
  roads: GeneratedRoad[],
  random: SeedRandom,
): {
  x: number
  z: number
  width: number
  length: number
  rotation: number
} {
  const road = roads[index % roads.length] as GeneratedRoad
  const along = random.nextFloat(-road.length * 0.42, road.length * 0.42)
  const across = random.nextFloat(-road.width * 0.32, road.width * 0.32)
  const width = random.nextFloat(1.8, 5.8) * getThemePuddleScale()
  const length = random.nextFloat(2.8, 9.8) * getThemePuddleScale()

  return {
    x: road.position.x + Math.sin(road.rotationY) * along + Math.cos(road.rotationY) * across,
    z: road.position.z + Math.cos(road.rotationY) * along - Math.sin(road.rotationY) * across,
    width,
    length,
    rotation: road.rotationY + random.nextFloat(-0.24, 0.24),
  }
}

function hasNearbyPuddle(
  candidate: { x: number; z: number },
  acceptedPositions: Array<{ x: number; z: number }>,
): boolean {
  return acceptedPositions.some((position) => {
    return Math.hypot(candidate.x - position.x, candidate.z - position.z) < props.state.waterPuddle.minDistance
  })
}

function syncMaterial(): void {
  const config = props.state.waterPuddle
  const wetSurface = props.state.wetSurface
  const color = props.state.theme === 'cyberpunk' ? '#86f7ff' : '#d8f6ff'

  material.color = new Color(color)
  material.opacity = config.enabled ? config.intensity * wetSurface.puddleIntensity * 0.34 : 0
  material.needsUpdate = true
}

function getThemePuddleScale(): number {
  if (props.state.theme === 'cyberpunk') return 1.18
  if (props.state.theme === 'seaside_town') return 1.32

  return 0.82
}

function getChunkSignature(): string {
  return props.chunks.map((chunk) => chunk.id).join('|')
}
</script>
