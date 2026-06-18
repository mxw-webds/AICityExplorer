import {
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three'
import type { Object3D } from 'three'

import type { WorldTheme } from '../../../types/blueprint'
import type { GeneratedBuilding } from '../../../types/generatedWorld'
import { type BuildingAssetId } from './BuildingAssetPack'
import { BuildingPool } from './BuildingPool'
import { ThemeBuildingMap } from './ThemeBuildingMap'

export interface SpawnedBuilding {
  assetId: BuildingAssetId
  object: Object3D
}

export class BuildingSpawner {
  private readonly pool: BuildingPool
  private readonly themeBuildingMap: ThemeBuildingMap

  constructor(
    pool = new BuildingPool(),
    themeBuildingMap = new ThemeBuildingMap(),
  ) {
    this.pool = pool
    this.themeBuildingMap = themeBuildingMap
  }

  spawn(theme: WorldTheme, building: GeneratedBuilding): SpawnedBuilding {
    const assetId = this.themeBuildingMap.pickBuildingAsset(theme, building)
    const object = this.pool.acquire(assetId)

    this.applyTransform(object, building)
    this.applyThemeColors(object, building)

    return {
      assetId,
      object,
    }
  }

  despawn(spawnedBuilding: SpawnedBuilding): void {
    this.pool.release(spawnedBuilding.assetId, spawnedBuilding.object)
  }

  clear(): void {
    this.pool.clear()
  }

  getPool(): BuildingPool {
    return this.pool
  }

  private applyTransform(object: Object3D, building: GeneratedBuilding): void {
    object.position.set(building.position.x, 0, building.position.z)
    object.scale.set(building.size.x, building.size.y, building.size.z)
    object.rotation.set(0, getRotationY(building), 0)
    object.visible = true
    object.userData = {
      ...object.userData,
      buildingId: building.id,
      chunkId: building.chunkId,
    }
  }

  private applyThemeColors(object: Object3D, building: GeneratedBuilding): void {
    object.traverse((child) => {
      if (!(child instanceof Mesh)) {
        return
      }

      this.applyMaterialColor(child, building)
    })
  }

  private applyMaterialColor(mesh: Mesh, building: GeneratedBuilding): void {
    const material = mesh.material

    if (Array.isArray(material)) {
      material.forEach((item) => this.setMaterialColor(item, mesh.name, building))
      return
    }

    this.setMaterialColor(material, mesh.name, building)
  }

  private setMaterialColor(material: Material, role: string, building: GeneratedBuilding): void {
    if (material instanceof MeshBasicMaterial || material instanceof MeshStandardMaterial) {
      material.color = new Color(getRoleColor(role, building))

      if (material instanceof MeshStandardMaterial) {
        material.emissive = new Color(role === 'accent' || role === 'glass' ? building.accentColor : '#000000')
        material.emissiveIntensity = role === 'accent' || role === 'glass' ? 0.08 : 0.015
      }
    }
  }
}

export const buildingSpawner = new BuildingSpawner()

function getRoleColor(role: string, building: GeneratedBuilding): string {
  if (role === 'accent' || role === 'glass') return building.accentColor
  if (role === 'roof') return building.color

  return building.color
}

function getRotationY(building: GeneratedBuilding): number {
  return ((building.seed % 4) * Math.PI) / 2
}
