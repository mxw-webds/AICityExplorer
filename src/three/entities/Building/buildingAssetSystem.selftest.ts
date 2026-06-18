import type { WorldTheme } from '../../../types/blueprint'
import type { GeneratedBuilding } from '../../../types/generatedWorld'
import {
  BUILDING_ASSET_PACKS,
  BuildingFactory,
  BuildingPool,
  BuildingSpawner,
  ThemeBuildingMap,
} from './index'

const themes: WorldTheme[] = [
  'cyberpunk',
  'cultivation',
  'seaside_town',
  'future_city',
  'steampunk',
]

themes.forEach((theme) => {
  const pack = BUILDING_ASSET_PACKS[theme]

  if (pack.assets.length !== 3) {
    throw new Error(`BuildingAssetPack should provide three assets for ${theme}.`)
  }

  pack.assets.forEach((asset) => {
    if (asset.lods.length !== 3) {
      throw new Error(`Building asset ${asset.id} should reserve LOD0, LOD1 and LOD2.`)
    }
  })
})

const themeMap = new ThemeBuildingMap()
const building = createBuilding('building-1', 100)
const firstAsset = themeMap.pickBuildingAsset('cyberpunk', building)
const secondAsset = themeMap.pickBuildingAsset('cyberpunk', building)

if (firstAsset !== secondAsset || !firstAsset.startsWith('cyber_')) {
  throw new Error('ThemeBuildingMap should pick a stable theme-correct building asset.')
}

const factory = new BuildingFactory()
const model = factory.create(firstAsset)

if (model.children.length === 0) {
  throw new Error('BuildingFactory should create a composed building model.')
}

const pool = new BuildingPool(factory)
const pooledModel = pool.acquire(firstAsset)

if (pool.getStats(firstAsset).active !== 1) {
  throw new Error('BuildingPool should acquire models through ModelPool.')
}

pool.release(firstAsset, pooledModel)

if (pool.getStats(firstAsset).available !== 1 || pool.getStats(firstAsset).active !== 0) {
  throw new Error('BuildingPool should release models for reuse.')
}

const spawner = new BuildingSpawner(pool, themeMap)
const spawned = spawner.spawn('cyberpunk', building)

if (spawned.object.userData.buildingId !== building.id || spawned.object.scale.y !== building.size.y) {
  throw new Error('BuildingSpawner should apply building transform and metadata.')
}

spawner.despawn(spawned)

if (pool.getStats(spawned.assetId).active !== 0) {
  throw new Error('BuildingSpawner should release spawned buildings back to pool.')
}

function createBuilding(id: string, seed: number): GeneratedBuilding {
  return {
    id,
    chunkId: 'chunk-0-0',
    seed,
    position: { x: 4, z: -8 },
    size: { x: 6, y: 24, z: 5 },
    color: '#123456',
    accentColor: '#00ffff',
    facade: {
      floorCount: 6,
      windowColumns: 3,
      roofStyle: 'antenna',
      hasNeonStripe: true,
    },
    type: 'tower',
  }
}
