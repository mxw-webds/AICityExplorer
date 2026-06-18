import type { WorldBlueprint } from './blueprint'
import type { DiscoverStateSnapshot } from './discover'
import type { PlayerData } from './player'
import type { ScreenshotRecord } from './screenshot'
import type { WorldImportHistoryEntry, WorldShareHistoryEntry } from './share'

export const SAVE_FILE_VERSION = '1.0.0'

export interface SaveFile {
  version: string
  meta: SaveMeta
  world: WorldSave
  player: PlayerData
  discover: DiscoverStateSnapshot
  screenshots: ScreenshotRecord[]
  shareHistory: WorldShareHistoryEntry[]
  importHistory: WorldImportHistoryEntry[]
}

export interface SaveMeta {
  saveId: string
  createdAt: number
  updatedAt: number
  gameVersion: string
  playTime: number
}

export interface WorldSave {
  seed: number
  blueprint: WorldBlueprint
  worldAge: number
  worldLevel: number
}

export interface CreateSaveFileInput {
  blueprint: WorldBlueprint
  player: PlayerData
  discover: DiscoverStateSnapshot
  screenshots?: ScreenshotRecord[]
  shareHistory?: WorldShareHistoryEntry[]
  importHistory?: WorldImportHistoryEntry[]
  gameVersion: string
}
