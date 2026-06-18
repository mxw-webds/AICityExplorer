import type { SaveFile } from '../types/save'
import {
  WORLD_SHARE_VERSION,
  type WorldShareData,
  type WorldShareExportResult,
  type WorldShareHistoryEntry,
} from '../types/share'
import { saveWorld, type SaveStorage } from '../services/save/saveService'
import { ShareEncoder } from './ShareEncoder'

const MAX_HISTORY_SIZE = 20

export class WorldShareService {
  private readonly encoder: ShareEncoder

  constructor(encoder = new ShareEncoder()) {
    this.encoder = encoder
  }

  exportWorld(saveFile: SaveFile, storage?: SaveStorage): WorldShareExportResult {
    const data = this.createShareData(saveFile)
    const code = this.encoder.encode(data)
    const entry = this.createHistoryEntry(data, code)
    const nextSaveFile: SaveFile = {
      ...saveFile,
      meta: {
        ...saveFile.meta,
        updatedAt: Date.now(),
      },
      shareHistory: [entry, ...saveFile.shareHistory].slice(0, MAX_HISTORY_SIZE),
    }

    saveWorld(nextSaveFile, storage)

    return {
      code,
      entry,
    }
  }

  private createShareData(saveFile: SaveFile): WorldShareData {
    return {
      version: WORLD_SHARE_VERSION,
      worldName: saveFile.world.blueprint.world.name,
      theme: saveFile.world.blueprint.world.theme,
      seed: saveFile.world.seed,
      blueprint: saveFile.world.blueprint,
      createdAt: Date.now(),
    }
  }

  private createHistoryEntry(data: WorldShareData, code: string): WorldShareHistoryEntry {
    return {
      id: `share-${data.createdAt}-${data.seed}`,
      worldName: data.worldName,
      theme: data.theme,
      seed: data.seed,
      code,
      createdAt: data.createdAt,
    }
  }
}
