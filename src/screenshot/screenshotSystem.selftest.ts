import { DEFAULT_WORLD_BLUEPRINT } from '../constants/blueprints'
import type { SaveStorage } from '../services/save/saveService'
import { createSaveFile, saveWorld } from '../services/save/saveService'
import { loadWorld } from '../services/save/loadService'
import { PhotoAlbumAdapter } from './PhotoAlbumAdapter'
import { PhotoManager } from './PhotoManager'

class MemoryStorage implements SaveStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

const originalLocalStorage = globalThis.localStorage
const storage = new MemoryStorage()

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: storage,
})

try {
  const saveFile = createSaveFile({
    blueprint: DEFAULT_WORLD_BLUEPRINT,
    gameVersion: '0.0.0',
    player: {
      position: { x: 4, y: 3, z: 8 },
      rotation: { x: 0, y: 0, z: 0 },
      currentChunk: 'chunk-0-0',
    },
    discover: {
      log: [],
      discoveredIds: [],
      discoveredEventIds: [],
      completedEventIds: [],
      firstDiscoveredAt: {},
      totalXp: 0,
    },
  })

  saveWorld(saveFile)

  const photoManager = new PhotoManager()
  const adapter = new PhotoAlbumAdapter()
  const record = photoManager.createRecord({
    worldId: saveFile.meta.saveId,
    theme: DEFAULT_WORLD_BLUEPRINT.world.theme,
    imageUrl: 'data:image/png;base64,photo',
    position: saveFile.player.position,
  })

  adapter.appendToSave(saveFile, record)

  const loadedSave = loadWorld(saveFile.meta.saveId)

  if (!loadedSave || loadedSave.screenshots.length !== 1) {
    throw new Error('Screenshot system should persist records through SaveSystem.')
  }

  if (loadedSave.screenshots[0]?.imageUrl !== 'data:image/png;base64,photo') {
    throw new Error('Screenshot system should keep PNG data URLs.')
  }
} finally {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: originalLocalStorage,
  })
}
