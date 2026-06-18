import type { WorldTheme } from '../../../types/blueprint'

export type BuildingAssetId =
  | 'cyber_building_01'
  | 'cyber_building_02'
  | 'cyber_building_03'
  | 'cultivation_building_01'
  | 'cultivation_building_02'
  | 'cultivation_building_03'
  | 'seaside_building_01'
  | 'seaside_building_02'
  | 'seaside_building_03'
  | 'future_building_01'
  | 'future_building_02'
  | 'future_building_03'
  | 'steampunk_building_01'
  | 'steampunk_building_02'
  | 'steampunk_building_03'

export type BuildingLodLevel = 'LOD0' | 'LOD1' | 'LOD2'

export interface BuildingLodDefinition {
  level: BuildingLodLevel
  assetId: BuildingAssetId
}

export interface BuildingAssetDefinition {
  id: BuildingAssetId
  theme: WorldTheme
  label: string
  lods: BuildingLodDefinition[]
}

export interface BuildingAssetPack {
  theme: WorldTheme
  assets: BuildingAssetDefinition[]
}

export const CYBERPUNK_BUILDING_PACK: BuildingAssetPack = {
  theme: 'cyberpunk',
  assets: [
    createBuildingAsset('cyber_building_01', 'cyberpunk', 'Neon Tower'),
    createBuildingAsset('cyber_building_02', 'cyberpunk', 'AI Mall'),
    createBuildingAsset('cyber_building_03', 'cyberpunk', 'Data Core'),
  ],
}

export const CULTIVATION_BUILDING_PACK: BuildingAssetPack = {
  theme: 'cultivation',
  assets: [
    createBuildingAsset('cultivation_building_01', 'cultivation', 'Sect Hall'),
    createBuildingAsset('cultivation_building_02', 'cultivation', 'Pagoda'),
    createBuildingAsset('cultivation_building_03', 'cultivation', 'Cloud Pavilion'),
  ],
}

export const SEASIDE_BUILDING_PACK: BuildingAssetPack = {
  theme: 'seaside_town',
  assets: [
    createBuildingAsset('seaside_building_01', 'seaside_town', 'Harbor House'),
    createBuildingAsset('seaside_building_02', 'seaside_town', 'Coastal Cafe'),
    createBuildingAsset('seaside_building_03', 'seaside_town', 'Mini Lighthouse'),
  ],
}

export const FUTURE_BUILDING_PACK: BuildingAssetPack = {
  theme: 'future_city',
  assets: [
    createBuildingAsset('future_building_01', 'future_city', 'Solar Tower'),
    createBuildingAsset('future_building_02', 'future_city', 'Quantum Lab'),
    createBuildingAsset('future_building_03', 'future_city', 'Sky Pod'),
  ],
}

export const STEAMPUNK_BUILDING_PACK: BuildingAssetPack = {
  theme: 'steampunk',
  assets: [
    createBuildingAsset('steampunk_building_01', 'steampunk', 'Steam Factory'),
    createBuildingAsset('steampunk_building_02', 'steampunk', 'Clock House'),
    createBuildingAsset('steampunk_building_03', 'steampunk', 'Gear Tower'),
  ],
}

export const BUILDING_ASSET_PACKS: Record<WorldTheme, BuildingAssetPack> = {
  cyberpunk: CYBERPUNK_BUILDING_PACK,
  cultivation: CULTIVATION_BUILDING_PACK,
  seaside_town: SEASIDE_BUILDING_PACK,
  future_city: FUTURE_BUILDING_PACK,
  steampunk: STEAMPUNK_BUILDING_PACK,
}

function createBuildingAsset(
  id: BuildingAssetId,
  theme: WorldTheme,
  label: string,
): BuildingAssetDefinition {
  return {
    id,
    theme,
    label,
    lods: [
      { level: 'LOD0', assetId: id },
      { level: 'LOD1', assetId: id },
      { level: 'LOD2', assetId: id },
    ],
  }
}
