import { BuildingRegistry } from '../assets/BuildingRegistry'
import { LandmarkManager } from './LandmarkManager'

const manager = new LandmarkManager()
const registry = new BuildingRegistry()

const definition = registry.get('landmark_cyber_tower_01')

if (!definition) {
  throw new Error('landmark_cyber_tower_01 should be registered')
}

expectEqual(definition.type, 'landmark', 'landmark definition type')
expectEqual(definition.discoverable, true, 'landmark discoverable flag')
expectEqual(definition.rarity, 'legendary', 'landmark rarity')

const active = manager.getActiveLandmarks('cyberpunk', { x: 42, z: -34 })
expectEqual(active.length, 1, 'cyberpunk active landmark count')
expectEqual(active[0]?.definition.id, 'landmark_cyber_tower_01', 'active landmark id')
expectEqual(active[0]?.lodLevel, 'LOD0', 'near landmark lod')

const inactive = manager.getActiveLandmarks('cultivation', { x: 42, z: -34 })
expectEqual(inactive.length, 0, 'non-cyberpunk active landmark count')

const discoveryChunk = manager.createDiscoveryChunk(active)

if (!discoveryChunk) {
  throw new Error('active landmark should create discovery chunk')
}

expectEqual(discoveryChunk.world.discoveries[0]?.kind, 'landmark_area', 'landmark discovery kind')
expectEqual(discoveryChunk.world.discoveries[0]?.rarity, 'legendary', 'landmark discovery rarity')
expectEqual(
  discoveryChunk.world.discoveries[0]?.sourceId,
  'landmark_cyber_tower_01',
  'landmark discovery source',
)

const debugState = manager.getDebugState(active, { x: 42, z: -34 })
expectEqual(debugState.loadedLandmark, 'landmark_cyber_tower_01', 'debug loaded landmark')
expectEqual(debugState.lodLevel, 'LOD0', 'debug lod')
expectEqual(debugState.activeCount, 1, 'debug active count')

console.log('Landmark manager selftest passed')

function expectEqual<T>(actual: T, expected: T, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${String(expected)}, received ${String(actual)}`)
  }
}
