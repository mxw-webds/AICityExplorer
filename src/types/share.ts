import type { WorldBlueprint, WorldTheme } from './blueprint'

export const WORLD_SHARE_VERSION = '1.0.0'

export interface WorldShareData {
  version: string
  worldName: string
  theme: WorldTheme
  seed: number
  blueprint: WorldBlueprint
  createdAt: number
}

export interface WorldShareHistoryEntry {
  id: string
  worldName: string
  theme: WorldTheme
  seed: number
  code: string
  createdAt: number
}

export interface WorldImportHistoryEntry {
  id: string
  worldName: string
  theme: WorldTheme
  seed: number
  code: string
  importedAt: number
}

export type ShareDecodeFailureReason = 'invalid' | 'incompatible'

export interface ShareDecodeSuccess {
  ok: true
  data: WorldShareData
}

export interface ShareDecodeFailure {
  ok: false
  reason: ShareDecodeFailureReason
}

export type ShareDecodeResult = ShareDecodeSuccess | ShareDecodeFailure

export interface WorldShareExportResult {
  code: string
  entry: WorldShareHistoryEntry
}

export interface WorldImportResult {
  saveId: string
  entry: WorldImportHistoryEntry
}
