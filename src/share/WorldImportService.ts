import type { DiscoverStateSnapshot } from '../types/discover'
import type { PlayerData } from '../types/player'
import {
  type ShareDecodeFailure,
  type WorldImportHistoryEntry,
  type WorldImportResult,
} from '../types/share'
import { createSaveFile, saveWorld, type SaveStorage } from '../services/save/saveService'
import { ShareDecoder } from './ShareDecoder'

const GAME_VERSION = '0.0.0'

export class WorldImportService {
  private readonly decoder: ShareDecoder

  constructor(decoder = new ShareDecoder()) {
    this.decoder = decoder
  }

  importWorld(code: string, storage?: SaveStorage): WorldImportResult | ShareDecodeFailure {
    const decoded = this.decoder.decode(code)

    if (!decoded.ok) {
      return decoded
    }

    const blueprint = {
      ...decoded.data.blueprint,
      seed: decoded.data.seed,
    }
    const importedAt = Date.now()
    const entry: WorldImportHistoryEntry = {
      id: `import-${importedAt}-${decoded.data.seed}`,
      worldName: decoded.data.worldName,
      theme: decoded.data.theme,
      seed: decoded.data.seed,
      code: code.trim(),
      importedAt,
    }
    const saveFile = createSaveFile({
      blueprint,
      gameVersion: GAME_VERSION,
      player: createInitialPlayerData(),
      discover: createEmptyDiscoverState(),
      importHistory: [entry],
    })

    saveWorld(saveFile, storage)

    return {
      saveId: saveFile.meta.saveId,
      entry,
    }
  }
}

function createInitialPlayerData(): PlayerData {
  return {
    position: { x: 0, y: 2, z: 8 },
    rotation: { x: 0, y: 0, z: 0 },
    currentChunk: 'chunk-0-0',
  }
}

function createEmptyDiscoverState(): DiscoverStateSnapshot {
  return {
    log: [],
    discoveredIds: [],
    discoveredEventIds: [],
    completedEventIds: [],
    firstDiscoveredAt: {},
    totalXp: 0,
  }
}
