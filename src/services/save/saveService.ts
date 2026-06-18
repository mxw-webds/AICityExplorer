import type { CreateSaveFileInput, SaveFile, SaveMeta } from '../../types/save'
import { SAVE_FILE_VERSION } from '../../types/save'

export interface SaveStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const SAVE_STORAGE_PREFIX = 'ai-city-explorer:save:'
export const SAVE_HISTORY_KEY = 'ai-city-explorer:save-history'

let saveSequence = 0

export function createSaveFile(input: CreateSaveFileInput): SaveFile {
  const now = Date.now()
  saveSequence += 1
  const saveId = `save-${now}-${saveSequence}`

  return {
    version: SAVE_FILE_VERSION,
    meta: {
      saveId,
      createdAt: now,
      updatedAt: now,
      gameVersion: input.gameVersion,
      playTime: 0,
    },
    world: {
      seed: input.blueprint.seed,
      blueprint: input.blueprint,
      worldAge: 0,
      worldLevel: 1,
    },
    player: input.player,
    discover: input.discover,
    screenshots: input.screenshots ?? [],
    shareHistory: input.shareHistory ?? [],
    importHistory: input.importHistory ?? [],
  }
}

export function saveWorld(saveFile: SaveFile, storage = getDefaultStorage()): void {
  const key = getSaveKey(saveFile.meta.saveId)

  storage.setItem(key, JSON.stringify(saveFile))
  storage.setItem(SAVE_HISTORY_KEY, JSON.stringify(getUpdatedHistory(saveFile.meta, storage)))
}

export function deleteSave(saveId: string, storage = getDefaultStorage()): void {
  storage.removeItem(getSaveKey(saveId))
  const history = getSaveHistory(storage).filter((item) => item.saveId !== saveId)
  storage.setItem(SAVE_HISTORY_KEY, JSON.stringify(history))
}

export function getSaveHistory(storage = getDefaultStorage()): SaveMeta[] {
  const rawHistory = storage.getItem(SAVE_HISTORY_KEY)

  if (!rawHistory) {
    return []
  }

  try {
    const value: unknown = JSON.parse(rawHistory)

    if (!Array.isArray(value)) {
      return []
    }

    return value.filter(isSaveMeta).sort((left, right) => right.updatedAt - left.updatedAt)
  } catch (error) {
    console.error('Failed to parse save history.', error)
    return []
  }
}

export function getSaveKey(saveId: string): string {
  return `${SAVE_STORAGE_PREFIX}${saveId}`
}

function getUpdatedHistory(meta: SaveMeta, storage: SaveStorage): SaveMeta[] {
  const history = getSaveHistory(storage).filter((item) => item.saveId !== meta.saveId)

  return [meta, ...history].sort((left, right) => right.updatedAt - left.updatedAt)
}

function getDefaultStorage(): SaveStorage {
  return globalThis.localStorage
}

function isSaveMeta(value: unknown): value is SaveMeta {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.saveId === 'string' &&
    typeof value.createdAt === 'number' &&
    typeof value.updatedAt === 'number' &&
    typeof value.gameVersion === 'string' &&
    typeof value.playTime === 'number'
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
