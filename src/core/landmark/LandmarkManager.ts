import type { BuildingDefinition, GltfBuildingLodLevel } from '../assets/BuildingRegistry'
import { BuildingRegistry } from '../assets/BuildingRegistry'
import type { Chunk } from '../../types/chunk'
import type { WorldTheme } from '../../types/blueprint'
import type { DiscoveryPoint } from '../../types/discover'
import type { GeneratedWorld, Vector2Data, Vector3Data } from '../../types/generatedWorld'

export type LandmarkRarityLevel = 'common' | 'rare' | 'legendary'
export type LandmarkLoadStatus = 'idle' | 'loading' | 'loaded' | 'error'

export interface LandmarkDefinition {
  id: string
  name: string
  modelPath: string
  position: Vector2Data
  scale: Vector3Data
  theme: WorldTheme
  discoverable: boolean
  rarity: LandmarkRarityLevel
  radius: number
  spawnRadius: number
  tags: string[]
}

export interface ActiveLandmark {
  definition: LandmarkDefinition
  buildingDefinition: BuildingDefinition
  distance: number
  lodLevel: GltfBuildingLodLevel
}

export interface LandmarkDebugState {
  loadedLandmark: string
  distance: number
  lodLevel: GltfBuildingLodLevel
  gltfStatus: LandmarkLoadStatus
  activeCount: number
}

const LANDMARK_CHUNK_ID = 'runtime-landmark-chunk'
const DEFAULT_LANDMARKS: LandmarkDefinition[] = [
  {
    id: 'landmark_cyber_tower_01',
    name: 'Cyber Tower',
    modelPath: '/assets/models/cyberpunk/gltf_test_building.gltf',
    position: { x: 42, z: -34 },
    scale: { x: 16, y: 86, z: 16 },
    theme: 'cyberpunk',
    discoverable: true,
    rarity: 'legendary',
    radius: 64,
    spawnRadius: 260,
    tags: ['landmark', 'cyberpunk', 'neon', 'tower'],
  },
]

export class LandmarkManager {
  private readonly buildingRegistry = new BuildingRegistry()
  private readonly definitions: LandmarkDefinition[]
  private readonly loadStatuses = new Map<string, LandmarkLoadStatus>()

  constructor(definitions: readonly LandmarkDefinition[] = DEFAULT_LANDMARKS) {
    this.definitions = [...definitions]
  }

  getActiveLandmarks(theme: WorldTheme, playerPosition: Pick<Vector3Data, 'x' | 'z'>): ActiveLandmark[] {
    return this.definitions
      .filter((landmark) => landmark.theme === theme)
      .map((landmark) => this.createActiveLandmark(landmark, playerPosition))
      .filter((landmark) => landmark.distance <= landmark.definition.spawnRadius)
  }

  createDiscoveryChunk(activeLandmarks: readonly ActiveLandmark[]): Chunk | null {
    const discoveries = activeLandmarks
      .filter((landmark) => landmark.definition.discoverable)
      .map((landmark) => this.createDiscoveryPoint(landmark.definition))

    if (discoveries.length === 0) {
      return null
    }

    return {
      id: LANDMARK_CHUNK_ID,
      x: 0,
      z: 0,
      seed: 0,
      state: 'active',
      worldPosition: { x: 0, z: 0 },
      world: this.createRuntimeWorld(discoveries),
    }
  }

  markStatus(id: string, status: LandmarkLoadStatus): void {
    this.loadStatuses.set(id, status)
  }

  getDebugState(
    activeLandmarks: readonly ActiveLandmark[],
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
  ): LandmarkDebugState {
    const nearest = activeLandmarks[0] ?? this.getNearestDefinition(playerPosition)

    if (!nearest) {
      return {
        loadedLandmark: 'None',
        distance: 0,
        lodLevel: 'LOD2',
        gltfStatus: 'idle',
        activeCount: 0,
      }
    }

    const definition = 'definition' in nearest ? nearest.definition : nearest
    const distance = 'distance' in nearest ? nearest.distance : this.getDistance(definition, playerPosition)

    return {
      loadedLandmark: definition.id,
      distance,
      lodLevel: this.getLodLevel(distance),
      gltfStatus: this.loadStatuses.get(definition.id) ?? 'idle',
      activeCount: activeLandmarks.length,
    }
  }

  private createActiveLandmark(
    definition: LandmarkDefinition,
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
  ): ActiveLandmark {
    const buildingDefinition = this.buildingRegistry.get(definition.id)

    if (!buildingDefinition) {
      throw new Error(`Landmark building definition missing: ${definition.id}`)
    }

    const distance = this.getDistance(definition, playerPosition)

    return {
      definition,
      buildingDefinition,
      distance,
      lodLevel: this.getLodLevel(distance),
    }
  }

  private createDiscoveryPoint(definition: LandmarkDefinition): DiscoveryPoint {
    return {
      id: `discover-${definition.id}`,
      chunkId: LANDMARK_CHUNK_ID,
      seed: 0,
      name: `发现新地标：${definition.name}`,
      description: '霓虹塔楼已加入你的城市探索记录。',
      kind: 'landmark_area',
      rarity: definition.rarity,
      position: definition.position,
      radius: definition.radius,
      sourceId: definition.id,
    }
  }

  private createRuntimeWorld(discoveries: DiscoveryPoint[]): GeneratedWorld {
    return {
      seed: 0,
      chunkId: LANDMARK_CHUNK_ID,
      theme: 'cyberpunk',
      roads: [],
      buildings: [],
      landmarks: [],
      discoveries,
      events: [],
      environment: {
        time: 'night',
        weather: 'sunny',
        fog: false,
        fogColor: '#000000',
        skyTopColor: '#000000',
        skyBottomColor: '#000000',
        groundColor: '#000000',
        lightIntensity: 1,
      },
    }
  }

  private getNearestDefinition(playerPosition: Pick<Vector3Data, 'x' | 'z'>): LandmarkDefinition | null {
    return this.definitions
      .map((definition) => ({
        definition,
        distance: this.getDistance(definition, playerPosition),
      }))
      .sort((left, right) => left.distance - right.distance)[0]?.definition ?? null
  }

  private getDistance(definition: LandmarkDefinition, playerPosition: Pick<Vector3Data, 'x' | 'z'>): number {
    return Math.hypot(playerPosition.x - definition.position.x, playerPosition.z - definition.position.z)
  }

  private getLodLevel(distance: number): GltfBuildingLodLevel {
    if (distance <= 100) {
      return 'LOD0'
    }

    if (distance <= 300) {
      return 'LOD1'
    }

    return 'LOD2'
  }
}
