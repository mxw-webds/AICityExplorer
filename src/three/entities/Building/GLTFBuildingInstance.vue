<template>
  <primitive :object="root" />
</template>

<script setup lang="ts">
import { useLoop, useTres } from '@tresjs/core'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import type { Material, Object3D } from 'three'
import { onBeforeUnmount, ref, watch } from 'vue'

import { gltfBuildingLoader } from '../../../core/assets/GLTFBuildingLoader'
import { gltfBuildingRuntime } from '../../../core/assets/GLTFBuildingRuntime'
import type { BuildingDefinition, GltfBuildingLodLevel } from '../../../core/assets/BuildingRegistry'
import type { GeneratedBuilding } from '../../../types/generatedWorld'

const LOD0_DISTANCE = 70
const LOD1_DISTANCE = 132
const TEST_TOWER_SCALE = 1.8

const props = defineProps<{
  building: GeneratedBuilding
  definition: BuildingDefinition
}>()

const { camera } = useTres()
const root = new Group()
const lodLevel = ref<GltfBuildingLodLevel>('LOD2')
let gltfObject: Object3D | null = null
let lod1Object: Object3D | null = null
let lod2Object: Object3D | null = null
let disposed = false

root.name = `gltf-building:${props.definition.id}`
root.position.set(props.building.position.x, 0, props.building.position.z)
root.scale.set(props.building.size.x, props.building.size.y, props.building.size.z)
root.rotation.set(0, ((props.building.seed % 4) * Math.PI) / 2, 0)
root.userData = {
  buildingId: props.building.id,
  gltfBuildingId: props.definition.id,
}

void loadGltf()
createFallbackObjects()
syncLod()

watch(
  () => [props.building.id, props.definition.id] as const,
  () => {
    disposed = false
    root.userData = {
      ...root.userData,
      buildingId: props.building.id,
      gltfBuildingId: props.definition.id,
    }
    void loadGltf()
  },
)

const { onBeforeRender } = useLoop()

onBeforeRender(() => {
  syncLod()
})

onBeforeUnmount(() => {
  disposed = true
  gltfBuildingRuntime.markInactive(props.building.id)
  root.clear()
  disposeObject(lod1Object)
  disposeObject(lod2Object)
})

async function loadGltf(): Promise<void> {
  try {
    const loaded = await gltfBuildingLoader.loadBuilding(props.definition)

    if (disposed) {
      return
    }

    if (gltfObject) {
      root.remove(gltfObject)
    }

    gltfObject = loaded.createInstance()
    gltfObject.name = `${props.definition.id}:LOD0`
    gltfObject.scale.set(TEST_TOWER_SCALE, TEST_TOWER_SCALE, TEST_TOWER_SCALE)
    applyVisualCompatibility(gltfObject)
    root.add(gltfObject)
    syncLod()
  } catch (error) {
    globalThis.console.error(`GLTF building instance failed: ${props.definition.id}`, error)
  }
}

function createFallbackObjects(): void {
  lod1Object = createLodBox('LOD1', 0.78, 0.86)
  lod2Object = createLodBox('LOD2', 0.62, 0.54)
  root.add(lod1Object, lod2Object)
}

function createLodBox(name: string, widthScale: number, opacity: number): Object3D {
  const geometry = new BoxGeometry(1, 1, 1)
  const material = new MeshStandardMaterial({
    color: props.building.color,
    emissive: props.building.accentColor,
    emissiveIntensity: name === 'LOD1' ? 0.08 : 0.03,
    metalness: 0.32,
    opacity,
    roughness: 0.48,
    transparent: name === 'LOD2',
  })
  const mesh = new Mesh(geometry, material)

  mesh.name = name
  mesh.position.set(0, 0.5, 0)
  mesh.scale.set(widthScale, 1, widthScale)

  return mesh
}

function syncLod(): void {
  const activeCamera = camera.value

  if (!activeCamera) {
    return
  }

  const distance = Math.hypot(
    activeCamera.position.x - props.building.position.x,
    activeCamera.position.z - props.building.position.z,
  )
  const nextLod = getLodLevel(distance)

  lodLevel.value = nextLod
  if (gltfObject) gltfObject.visible = nextLod === 'LOD0'
  if (lod1Object) lod1Object.visible = nextLod === 'LOD1'
  if (lod2Object) lod2Object.visible = nextLod === 'LOD2'
  gltfBuildingRuntime.markActive(props.building.id, nextLod)
}

function getLodLevel(distance: number): GltfBuildingLodLevel {
  if (distance <= LOD0_DISTANCE && gltfObject) {
    return 'LOD0'
  }

  if (distance <= LOD1_DISTANCE) {
    return 'LOD1'
  }

  return 'LOD2'
}

function applyVisualCompatibility(object: Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return
    }

    child.material = cloneMaterial(child.material)
    applyMaterial(child.material, child.name)
  })
}

function cloneMaterial(material: Material | Material[]): Material | Material[] {
  if (Array.isArray(material)) {
    return material.map((item) => item.clone())
  }

  return material.clone()
}

function applyMaterial(material: Material | Material[], role: string): void {
  if (Array.isArray(material)) {
    material.forEach((item) => applyMaterial(item, role))
    return
  }

  if (material instanceof MeshStandardMaterial) {
    material.color.set(getRoleColor(role))
    material.emissive.set(getRoleEmissive(role))
    material.emissiveIntensity = getRoleEmissiveIntensity(role)
    material.metalness = role === 'body' ? 0.62 : 0.35
    material.roughness = role === 'body' ? 0.24 : 0.18
    material.needsUpdate = true
    return
  }

  if (material instanceof MeshBasicMaterial) {
    material.color.set(getRoleColor(role))
    material.toneMapped = false
  }
}

function getRoleColor(role: string): string {
  if (role.includes('billboard')) return '#ff4fd8'
  if (role.includes('glass')) return '#38bdf8'
  if (role.includes('accent')) return props.building.accentColor
  if (role.includes('crown')) return '#b65cff'

  return props.building.color
}

function getRoleEmissive(role: string): string {
  if (role.includes('billboard')) return '#ff4fd8'
  if (role.includes('glass')) return '#38bdf8'
  if (role.includes('accent')) return props.building.accentColor
  if (role.includes('crown')) return '#b65cff'

  return '#05080f'
}

function getRoleEmissiveIntensity(role: string): number {
  if (role.includes('billboard')) return 1.4
  if (role.includes('glass')) return 0.72
  if (role.includes('accent')) return 1.25
  if (role.includes('crown')) return 0.95

  return 0.06
}

function disposeObject(object: Object3D | null): void {
  object?.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return
    }

    child.geometry.dispose()
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    materials.forEach((material) => material.dispose())
  })
}
</script>
