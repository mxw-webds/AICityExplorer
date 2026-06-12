import { DEFAULT_WORLD_BLUEPRINT } from '../../constants/blueprints'
import type { SaveStorage } from './saveService'
import { createSaveFile, deleteSave, getSaveHistory, saveWorld } from './saveService'
import { loadLatestWorld, loadWorld } from './loadService'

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

const storage = new MemoryStorage()
const saveFile = createSaveFile({
  blueprint: DEFAULT_WORLD_BLUEPRINT,
  gameVersion: '0.0.0',
  player: {
    position: { x: 12, y: 3, z: -8 },
    rotation: { x: 0.1, y: 0.2, z: 0 },
    currentChunk: 'chunk-0-0',
  },
  discover: {
    log: [],
    discoveredIds: ['chunk-0-0-hidden-0'],
    discoveredEventIds: ['chunk-0-0-CP001'],
    completedEventIds: ['chunk-0-0-CP001'],
    firstDiscoveredAt: {
      'chunk-0-0-CP001': 1_700_000_000_000,
    },
    totalXp: 50,
  },
})

saveWorld(saveFile, storage)

const loadedSave = loadWorld(saveFile.meta.saveId, storage)

if (!loadedSave) {
  throw new Error('Save system should load a saved world from storage.')
}

if (
  loadedSave.player.position.x !== 12 ||
  loadedSave.discover.discoveredIds.length !== 1 ||
  loadedSave.discover.completedEventIds.length !== 1 ||
  loadedSave.discover.totalXp !== 50
) {
  throw new Error('Save system should preserve player and discover state.')
}

const history = getSaveHistory(storage)

if (history.length !== 1 || history[0]?.saveId !== saveFile.meta.saveId) {
  throw new Error('Save system should write save history metadata.')
}

const latestSave = loadLatestWorld(storage)

if (latestSave?.meta.saveId !== saveFile.meta.saveId) {
  throw new Error('Save system should load the latest save from history.')
}

deleteSave(saveFile.meta.saveId, storage)

if (getSaveHistory(storage).length !== 0 || loadWorld(saveFile.meta.saveId, storage) !== null) {
  throw new Error('Save system should delete saved worlds and history entries.')
}
