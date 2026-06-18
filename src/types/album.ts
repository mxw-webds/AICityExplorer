import type { DiscoveryRarity } from './discover'
import type { WorldTheme } from './blueprint'
import type { ScreenshotRecord } from './screenshot'

export type AlbumTab = 'worlds' | 'landmarks' | 'events' | 'screenshots' | 'stats'

export interface WorldAlbum {
  worlds: AlbumWorldEntry[]
  landmarks: AlbumLandmarkEntry[]
  events: AlbumEventEntry[]
  screenshots: AlbumScreenshotEntry[]
  stats: AlbumStats
}

export interface AlbumWorldEntry {
  saveId: string
  name: string
  theme: WorldTheme
  createdAt: number
  updatedAt: number
  seed: number
}

export interface AlbumLandmarkEntry {
  id: string
  name: string
  theme: WorldTheme
  firstDiscoveredAt: number
  saveId: string
}

export interface AlbumEventEntry {
  id: string
  name: string
  rarity: DiscoveryRarity
  theme: WorldTheme
  firstDiscoveredAt: number
  saveId: string
}

export interface AlbumStats {
  worldCount: number
  landmarkCount: number
  hiddenPlaceCount: number
  rareBuildingCount: number
  eventCount: number
  totalXp: number
}

export interface AlbumScreenshotEntry extends ScreenshotRecord {
  worldName: string
}
