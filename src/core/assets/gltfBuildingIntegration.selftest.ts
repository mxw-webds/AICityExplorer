import { BuildingRegistry } from './BuildingRegistry'
import { gltfBuildingRuntime } from './GLTFBuildingRuntime'
import type { GeneratedBuilding } from '../../types/generatedWorld'

const registry = new BuildingRegistry()
const cyberDefinitions = registry.getByTheme('cyberpunk')

if (cyberDefinitions.length < 5 || cyberDefinitions.length > 10) {
  throw new Error('GLTF building registry should expose 5 to 10 cyberpunk test slots.')
}

if (
  !cyberDefinitions.every(
    (definition) =>
      definition.modelPath !== undefined &&
      (definition.modelPath.endsWith('.gltf') || definition.modelPath.endsWith('.glb')),
  )
) {
  throw new Error('GLTF building definitions should point to .gltf or .glb models.')
}

const sampleBuilding = createBuilding(20)

if (gltfBuildingRuntime.shouldUseGLTF('cultivation', sampleBuilding)) {
  throw new Error('Cultivation should not use GLTF buildings in this milestone.')
}

if (gltfBuildingRuntime.shouldUseGLTF('seaside_town', sampleBuilding)) {
  throw new Error('Seaside should not use GLTF buildings in this milestone.')
}

const selectedCount = Array.from({ length: 200 }, (_, index) => createBuilding(index)).filter((building) =>
  gltfBuildingRuntime.shouldUseGLTF('cyberpunk', building),
).length

if (selectedCount > 50) {
  throw new Error('GLTF building integration should keep active model budget under 50.')
}

if (selectedCount === 0) {
  throw new Error('Cyberpunk should select a small number of GLTF buildings for integration testing.')
}

function createBuilding(seed: number): GeneratedBuilding {
  return {
    id: `building-${seed}`,
    chunkId: 'chunk-0-0',
    seed,
    position: { x: seed, z: seed },
    size: { x: 6, y: 18, z: 6 },
    color: '#1f2937',
    accentColor: '#25d9ff',
    facade: {
      floorCount: 8,
      windowColumns: 4,
      roofStyle: 'antenna',
      hasNeonStripe: seed % 3 === 0,
    },
    type: seed % 7 === 0 ? 'tower' : 'office',
  }
}
