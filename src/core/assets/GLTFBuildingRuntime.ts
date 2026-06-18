import type { WorldTheme } from '../../types/blueprint'
import type { GeneratedBuilding } from '../../types/generatedWorld'
import { BuildingRegistry, type BuildingDefinition } from './BuildingRegistry'
import { gltfBuildingLoader } from './GLTFBuildingLoader'

export interface GLTFBuildingRuntimeStats {
  loadedModels: number
  activeModels: number
  memoryUsage: string
  lodState: {
    LOD0: number
    LOD1: number
    LOD2: number
  }
}

const MAX_ACTIVE_GLTF_BUILDINGS = 50
const GLTF_BUILDING_RATIO = 0.08
const CENTER_CHUNK_TEST_SLOT_COUNT = 3

export class GLTFBuildingRuntime {
  private readonly registry = new BuildingRegistry()
  private readonly activeIds = new Set<string>()
  private readonly activeLods = new Map<string, keyof GLTFBuildingRuntimeStats['lodState']>()

  shouldUseGLTF(theme: WorldTheme, building: GeneratedBuilding): boolean {
    if (theme !== 'cyberpunk') {
      return false
    }

    if (this.activeIds.size >= MAX_ACTIVE_GLTF_BUILDINGS) {
      return false
    }

    if (building.chunkId === 'chunk-0-0' && this.isCenterChunkTestSlot(building)) {
      return true
    }

    if (building.type === 'tower' && building.facade.hasNeonStripe) {
      return this.pickBySeed(building, 0.18)
    }

    return this.pickBySeed(building, GLTF_BUILDING_RATIO)
  }

  pickDefinition(theme: WorldTheme, building: GeneratedBuilding): BuildingDefinition | null {
    const definitions = this.registry.getByTheme(theme)

    if (definitions.length === 0) {
      return null
    }

    return definitions[Math.abs(building.seed) % definitions.length] ?? null
  }

  async preloadTheme(theme: WorldTheme): Promise<void> {
    await gltfBuildingLoader.preload(this.registry.getByTheme(theme))
  }

  markActive(buildingId: string, lodLevel: keyof GLTFBuildingRuntimeStats['lodState']): void {
    this.activeIds.add(buildingId)
    this.activeLods.set(buildingId, lodLevel)
  }

  markInactive(buildingId: string): void {
    this.activeIds.delete(buildingId)
    this.activeLods.delete(buildingId)
  }

  getStats(): GLTFBuildingRuntimeStats {
    const lodState = {
      LOD0: 0,
      LOD1: 0,
      LOD2: 0,
    }

    this.activeLods.forEach((lodLevel) => {
      lodState[lodLevel] += 1
    })

    return {
      loadedModels: gltfBuildingLoader.getLoadedIds().length,
      activeModels: this.activeIds.size,
      memoryUsage: `${gltfBuildingLoader.getLoadedIds().length} cached model(s)`,
      lodState,
    }
  }

  private pickBySeed(building: GeneratedBuilding, ratio: number): boolean {
    return (Math.abs(building.seed * 2_654_435_761) % 10_000) / 10_000 < ratio
  }

  private isCenterChunkTestSlot(building: GeneratedBuilding): boolean {
    const index = Number(building.id.split('-building-')[1] ?? Number.NaN)

    return Number.isInteger(index) && index >= 0 && index < CENTER_CHUNK_TEST_SLOT_COUNT
  }
}

export const gltfBuildingRuntime = new GLTFBuildingRuntime()
