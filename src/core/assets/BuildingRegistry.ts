import type { WorldTheme } from '../../types/blueprint'
import type { Vector3Data } from '../../types/generatedWorld'

export type GltfBuildingLodLevel = 'LOD0' | 'LOD1' | 'LOD2'
export type BuildingAssetType = 'procedural' | 'gltf' | 'landmark'

export interface BuildingLodDefinition {
  LOD0: string
  LOD1?: string
  LOD2?: string
}

export interface BuildingDefinition {
  id: string
  name: string
  type: BuildingAssetType
  theme: WorldTheme
  modelPath?: string
  thumbnail?: string
  bounds?: Vector3Data
  lod?: BuildingLodDefinition
  lodLevel: GltfBuildingLodLevel
  tags: string[]
  discoverable?: boolean
  rarity?: 'common' | 'rare' | 'legendary'
}

const CYBERPUNK_TEST_MODEL_PATH = '/assets/models/cyberpunk/gltf_test_building.gltf'

export const GLTF_BUILDING_DEFINITIONS: BuildingDefinition[] = [
  createCyberBuilding('cyber_tower_01', 'Cyber Tower 01', ['tower', 'neon']),
  createCyberBuilding('cyber_office_01', 'Cyber Office 01', ['office', 'glass']),
  createCyberBuilding('cyber_apartment_01', 'Cyber Apartment 01', ['apartment']),
  createCyberBuilding('cyber_billboard_tower', 'Cyber Billboard Tower', ['billboard', 'neon']),
  createCyberBuilding('ai_data_center', 'AI Data Center', ['data-center', 'landmark']),
  {
    id: 'landmark_cyber_tower_01',
    name: 'Cyber Tower',
    type: 'landmark',
    theme: 'cyberpunk',
    modelPath: CYBERPUNK_TEST_MODEL_PATH,
    thumbnail: '/assets/models/cyberpunk/gltf_test_building.gltf',
    bounds: { x: 18, y: 96, z: 18 },
    lod: {
      LOD0: CYBERPUNK_TEST_MODEL_PATH,
    },
    lodLevel: 'LOD0',
    tags: ['landmark', 'tower', 'neon', 'discoverable'],
    discoverable: true,
    rarity: 'legendary',
  },
]

export class BuildingRegistry {
  private readonly definitions = new Map<string, BuildingDefinition>()

  constructor(definitions: readonly BuildingDefinition[] = GLTF_BUILDING_DEFINITIONS) {
    this.register(definitions)
  }

  register(definition: BuildingDefinition | readonly BuildingDefinition[]): void {
    const definitions = Array.isArray(definition) ? definition : [definition]

    definitions.forEach((item) => {
      this.definitions.set(item.id, item)
    })
  }

  get(id: string): BuildingDefinition | null {
    return this.definitions.get(id) ?? null
  }

  getByTheme(theme: WorldTheme): BuildingDefinition[] {
    return [...this.definitions.values()].filter((definition) => definition.theme === theme)
  }

  getAll(): BuildingDefinition[] {
    return [...this.definitions.values()]
  }
}

function createCyberBuilding(id: string, name: string, tags: string[]): BuildingDefinition {
  return {
    id,
    name,
    type: 'gltf',
    theme: 'cyberpunk',
    modelPath: CYBERPUNK_TEST_MODEL_PATH,
    bounds: { x: 10, y: 34, z: 10 },
    lod: {
      LOD0: CYBERPUNK_TEST_MODEL_PATH,
    },
    lodLevel: 'LOD0',
    tags,
  }
}
