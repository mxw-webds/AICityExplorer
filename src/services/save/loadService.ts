import type { SaveFile } from '../../types/save'
import { migrateSaveFile } from './migrationService'
import { getSaveHistory, getSaveKey, type SaveStorage } from './saveService'

export function loadWorld(saveId: string, storage?: SaveStorage): SaveFile | null {
  const activeStorage = storage ?? globalThis.localStorage
  const value = activeStorage.getItem(getSaveKey(saveId))

  if (!value) {
    return null
  }

  try {
    return migrateSaveFile(JSON.parse(value))
  } catch (error) {
    console.error(`Failed to load save file: ${saveId}`, error)
    return null
  }
}

export function loadLatestWorld(storage?: SaveStorage): SaveFile | null {
  const activeStorage = storage ?? globalThis.localStorage
  const latest = getSaveHistory(activeStorage)[0]

  if (!latest) {
    return null
  }

  return loadWorld(latest.saveId, activeStorage)
}
