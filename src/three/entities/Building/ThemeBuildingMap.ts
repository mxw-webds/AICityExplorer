import type { WorldTheme } from '../../../types/blueprint'
import type { GeneratedBuilding } from '../../../types/generatedWorld'
import { BUILDING_ASSET_PACKS, type BuildingAssetId } from './BuildingAssetPack'

export class ThemeBuildingMap {
  getAssetIds(theme: WorldTheme): BuildingAssetId[] {
    return BUILDING_ASSET_PACKS[theme].assets.map((asset) => asset.id)
  }

  pickBuildingAsset(theme: WorldTheme, building: GeneratedBuilding): BuildingAssetId {
    const assetIds = this.getAssetIds(theme)
    const index = getStableIndex(`${building.id}:${building.seed}:${building.type}`, assetIds.length)

    return assetIds[index] ?? assetIds[0] ?? 'cyber_building_01'
  }
}

function getStableIndex(value: string, length: number): number {
  let hash = 2_166_136_261

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16_777_619)
  }

  return Math.abs(hash) % Math.max(1, length)
}
