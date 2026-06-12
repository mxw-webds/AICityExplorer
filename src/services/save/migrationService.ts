import type { DiscoverStateSnapshot } from '../../types/discover'
import { SAVE_FILE_VERSION, type SaveFile } from '../../types/save'

export function migrateSaveFile(value: unknown): SaveFile | null {
  if (!isSaveFile(value)) {
    console.error('Invalid save file payload.')
    return null
  }

  return {
    ...value,
    version: SAVE_FILE_VERSION,
    discover: normalizeDiscoverState(value.discover),
  }
}

function isSaveFile(value: unknown): value is SaveFile {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.version === 'string' &&
    isRecord(value.meta) &&
    typeof value.meta.saveId === 'string' &&
    isRecord(value.world) &&
    isRecord(value.world.blueprint) &&
    isRecord(value.player) &&
    isRecord(value.discover) &&
    Array.isArray(value.discover.log) &&
    Array.isArray(value.discover.discoveredIds)
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeDiscoverState(discover: DiscoverStateSnapshot): DiscoverStateSnapshot {
  return {
    log: discover.log,
    discoveredIds: discover.discoveredIds,
    discoveredEventIds: Array.isArray(discover.discoveredEventIds)
      ? discover.discoveredEventIds
      : [],
    completedEventIds: Array.isArray(discover.completedEventIds) ? discover.completedEventIds : [],
    firstDiscoveredAt: isTimestampRecord(discover.firstDiscoveredAt)
      ? discover.firstDiscoveredAt
      : {},
    totalXp: typeof discover.totalXp === 'number' ? discover.totalXp : 0,
  }
}

function isTimestampRecord(value: unknown): value is Record<string, number> {
  if (!isRecord(value)) {
    return false
  }

  return Object.values(value).every((timestamp) => typeof timestamp === 'number')
}
