import type { WorldTheme } from '../../types/blueprint'
import type { ThemeAssetPack } from './types'

export const CYBERPUNK_ASSET_PACK: ThemeAssetPack = {
  theme: 'cyberpunk',
  assets: [],
  preloadIds: [],
}

export const CULTIVATION_ASSET_PACK: ThemeAssetPack = {
  theme: 'cultivation',
  assets: [],
  preloadIds: [],
}

export const STEAMPUNK_ASSET_PACK: ThemeAssetPack = {
  theme: 'steampunk',
  assets: [],
  preloadIds: [],
}

export const SEASIDE_ASSET_PACK: ThemeAssetPack = {
  theme: 'seaside_town',
  assets: [],
  preloadIds: [],
}

export const FUTURE_ASSET_PACK: ThemeAssetPack = {
  theme: 'future_city',
  assets: [],
  preloadIds: [],
}

export const THEME_ASSET_PACKS: Record<WorldTheme, ThemeAssetPack> = {
  cyberpunk: CYBERPUNK_ASSET_PACK,
  future_city: FUTURE_ASSET_PACK,
  cultivation: CULTIVATION_ASSET_PACK,
  steampunk: STEAMPUNK_ASSET_PACK,
  seaside_town: SEASIDE_ASSET_PACK,
}
