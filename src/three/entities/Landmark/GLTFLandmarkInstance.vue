<template>
  <primitive :object="root" />
</template>

<script setup lang="ts">
import { useLoop, useTres } from '@tresjs/core'
import { BoxGeometry, ConeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import type { Material, Object3D } from 'three'
import { onBeforeUnmount } from 'vue'

import { gltfBuildingLoader } from '../../../core/assets/GLTFBuildingLoader'
import type { ActiveLandmark, LandmarkLoadStatus } from '../../../core/landmark/LandmarkManager'

const props = defineProps<{
  landmark: ActiveLandmark
}>()

const emit = defineEmits<{
  status: [id: string, status: LandmarkLoadStatus]
}>()

const { camera } = useTres()
const root = new Group()
let gltfObject: Object3D | null = null
let lod1Object: Object3D | null = null
let lod2Object: Object3D | null = null
let disposed = false

root.name = `landmark:${props.landmark.definition.id}`
root.position.set(props.landmark.definition.position.x, 0, props.landmark.definition.position.z)
root.scale.set(
  props.landmark.definition.scale.x,
  props.landmark.definition.scale.y,
  props.landmark.definition.scale.z,
)
root.userData = {
  landmarkId: props.landmark.definition.id,
  gltfBuildingId: props.landmark.buildingDefinition.id,
}

createLodFallbacks()
void loadLandmark()

const { onBeforeRender } = useLoop()

onBeforeRender(() => {
  syncLodVisibility()
})

onBeforeUnmount(() => {
  disposed = true
  root.clear()
  disposeObject(lod1Object)
  disposeObject(lod2Object)
})

async function loadLandmark(): Promise<void> {
  emit('status', props.landmark.definition.id, 'loading')

  try {
    const loaded = await gltfBuildingLoader.loadBuilding(props.landmark.buildingDefinition)

    if (disposed) {
      return
    }

    gltfObject = loaded.createInstance()
    gltfObject.name = `${props.landmark.definition.id}:LOD0`
    gltfObject.scale.set(2.8, 2.8, 2.8)
    applyVisualCompatibility(gltfObject)
    root.add(gltfObject)
    emit('status', props.landmark.definition.id, 'loaded')
    syncLodVisibility()
  } catch (error) {
    emit('status', props.landmark.definition.id, 'error')
    globalThis.console.error(`Landmark GLTF load failed: ${props.landmark.definition.id}`, error)
  }
}

function createLodFallbacks(): void {
  lod1Object = createLodTower('LOD1', 0.7, 0.32, 0.92)
  lod2Object = createLodTower('LOD2', 0.46, 0.2, 0.64)
  root.add(lod1Object, lod2Object)
}

function createLodTower(name: string, width: number, crownWidth: number, opacity: number): Object3D {
  const group = new Group()
  const body = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({
      color: '#16223d',
      emissive: name === 'LOD1' ? '#3ef7ff' : '#1b728a',
      emissiveIntensity: name === 'LOD1' ? 0.24 : 0.08,
      metalness: 0.56,
      opacity,
      roughness: 0.22,
      transparent: name === 'LOD2',
    }),
  )
  const crown = new Mesh(
    new ConeGeometry(crownWidth, 0.18, 6),
    new MeshBasicMaterial({
      color: '#d35cff',
      opacity,
      transparent: name === 'LOD2',
      toneMapped: false,
    }),
  )

  body.position.set(0, 0.5, 0)
  body.scale.set(width, 1, width)
  crown.position.set(0, 1.1, 0)
  group.name = name
  group.add(body, crown)

  return group
}

function syncLodVisibility(): void {
  const activeCamera = camera.value

  if (!activeCamera) {
    return
  }

  const distance = Math.hypot(
    activeCamera.position.x - props.landmark.definition.position.x,
    activeCamera.position.z - props.landmark.definition.position.z,
  )
  const lodLevel = getLodLevel(distance)

  if (gltfObject) gltfObject.visible = lodLevel === 'LOD0'
  if (lod1Object) lod1Object.visible = lodLevel === 'LOD1'
  if (lod2Object) lod2Object.visible = lodLevel === 'LOD2'
}

function getLodLevel(distance: number): 'LOD0' | 'LOD1' | 'LOD2' {
  if (distance <= 100 && gltfObject) {
    return 'LOD0'
  }

  if (distance <= 300) {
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
    material.metalness = role.includes('glass') ? 0.42 : 0.68
    material.roughness = role.includes('body') ? 0.18 : 0.12
    material.needsUpdate = true
  }

  if (material instanceof MeshBasicMaterial) {
    material.color.set(getRoleEmissive(role))
    material.toneMapped = false
  }
}

function getRoleColor(role: string): string {
  if (role.includes('billboard')) return '#ff4fd8'
  if (role.includes('crown')) return '#b65cff'
  if (role.includes('glass')) return '#38bdf8'
  if (role.includes('accent')) return '#49f8ff'

  return '#12284a'
}

function getRoleEmissive(role: string): string {
  if (role.includes('billboard')) return '#ff4fd8'
  if (role.includes('crown')) return '#b65cff'
  if (role.includes('glass')) return '#38bdf8'
  if (role.includes('accent')) return '#49f8ff'

  return '#07101e'
}

function getRoleEmissiveIntensity(role: string): number {
  if (role.includes('billboard')) return 2.4
  if (role.includes('crown')) return 1.8
  if (role.includes('glass')) return 0.95
  if (role.includes('accent')) return 2.1

  return 0.08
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

