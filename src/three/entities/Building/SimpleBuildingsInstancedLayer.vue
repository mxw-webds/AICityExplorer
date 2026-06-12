<template>
  <primitive
    :key="buildingSignature"
    :object="mesh"
  />
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import {
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three'
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'

import type { GeneratedBuilding } from '../../../types/generatedWorld'

const SIMPLE_REVEAL_PER_SECOND = 24

const props = defineProps<{
  buildings: GeneratedBuilding[]
}>()

const mesh = shallowRef(createMesh())
let revealBudget = 0
const buildingSignature = computed(() => props.buildings.map((building) => building.id).join('|'))

watch(
  buildingSignature,
  () => {
    revealBudget = 0
    replaceMesh(createMesh())
  },
)

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  if (mesh.value.count >= props.buildings.length) {
    return
  }

  revealBudget += delta * SIMPLE_REVEAL_PER_SECOND

  const nextBuildings = Math.floor(revealBudget)

  if (nextBuildings <= 0) {
    return
  }

  revealBudget -= nextBuildings
  mesh.value.count = Math.min(props.buildings.length, mesh.value.count + nextBuildings)
})

onBeforeUnmount(() => {
  disposeMesh(mesh.value)
})

function replaceMesh(nextMesh: InstancedMesh): void {
  const previousMesh = mesh.value
  mesh.value = nextMesh
  disposeMesh(previousMesh)
}

function disposeMesh(instancedMesh: InstancedMesh): void {
  instancedMesh.geometry.dispose()

  if (Array.isArray(instancedMesh.material)) {
    instancedMesh.material.forEach((material) => material.dispose())
    return
  }

  instancedMesh.material.dispose()
}

function createMesh(): InstancedMesh {
  const geometry = new BoxGeometry(1, 1, 1)
  const material = new MeshStandardMaterial({
    color: '#172033',
    emissive: '#030712',
    emissiveIntensity: 0.02,
    roughness: 0.84,
  })
  const instancedMesh = new InstancedMesh(geometry, material, props.buildings.length)
  const matrix = new Matrix4()
  const position = new Vector3()
  const quaternion = new Quaternion()
  const scale = new Vector3()
  const sortedBuildings = [...props.buildings].sort((left, right) => {
    return getDistanceFromCenter(left) - getDistanceFromCenter(right)
  })

  sortedBuildings.forEach((building, index) => {
    matrix.compose(
      position.set(building.position.x, building.size.y / 2, building.position.z),
      quaternion,
      scale.set(building.size.x, building.size.y, building.size.z),
    )
    instancedMesh.setMatrixAt(index, matrix)
  })

  instancedMesh.count = 0
  instancedMesh.instanceMatrix.needsUpdate = true

  return instancedMesh
}

function getDistanceFromCenter(building: GeneratedBuilding): number {
  return Math.hypot(building.position.x, building.position.z)
}
</script>
