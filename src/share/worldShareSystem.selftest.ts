import { DEFAULT_WORLD_BLUEPRINT } from '../constants/blueprints'
import { loadWorld } from '../services/save/loadService'
import { createSaveFile, saveWorld, type SaveStorage } from '../services/save/saveService'
import { WORLD_SHARE_VERSION } from '../types/share'
import { ShareEncoder } from './ShareEncoder'
import { ShareDecoder } from './ShareDecoder'
import { WorldImportService } from './WorldImportService'
import { WorldShareService } from './WorldShareService'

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
const sourceSave = createSaveFile({
  blueprint: {
    ...DEFAULT_WORLD_BLUEPRINT,
    seed: 827362,
    world: {
      ...DEFAULT_WORLD_BLUEPRINT.world,
      name: 'Share Test City',
    },
  },
  gameVersion: '0.0.0',
  player: {
    position: { x: 8, y: 2, z: 12 },
    rotation: { x: 0, y: 0.2, z: 0 },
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

saveWorld(sourceSave, storage)

const exportResult = new WorldShareService().exportWorld(sourceSave, storage)
const savedAfterExport = loadWorld(sourceSave.meta.saveId, storage)

if (!savedAfterExport || savedAfterExport.shareHistory.length !== 1) {
  throw new Error('WorldShareService should persist export history through SaveSystem.')
}

const decoded = new ShareDecoder().decode(exportResult.code)

if (!decoded.ok) {
  throw new Error('ShareDecoder should decode a valid share code.')
}

if (
  decoded.data.seed !== 827362 ||
  decoded.data.worldName !== 'Share Test City' ||
  decoded.data.blueprint.world.name !== 'Share Test City'
) {
  throw new Error('ShareDecoder should restore Blueprint and Seed from the share code.')
}

const importResult = new WorldImportService().importWorld(exportResult.code, storage)

if ('ok' in importResult) {
  throw new Error('WorldImportService should import a valid share code.')
}

const importedSave = loadWorld(importResult.saveId, storage)

if (!importedSave) {
  throw new Error('WorldImportService should write an imported save file.')
}

if (
  importedSave.world.seed !== 827362 ||
  importedSave.world.blueprint.seed !== 827362 ||
  importedSave.world.blueprint.world.name !== 'Share Test City'
) {
  throw new Error('Imported save should generate the same world from Blueprint and Seed.')
}

if (importedSave.importHistory.length !== 1) {
  throw new Error('WorldImportService should persist import history through SaveSystem.')
}

const invalidResult = new ShareDecoder().decode('BAD-CODE')

if (invalidResult.ok || invalidResult.reason !== 'invalid') {
  throw new Error('ShareDecoder should reject invalid share codes.')
}

const futureCode = new ShareEncoder().encode({
  version: '9.0.0',
  worldName: 'Future World',
  theme: DEFAULT_WORLD_BLUEPRINT.world.theme,
  seed: 1,
  blueprint: DEFAULT_WORLD_BLUEPRINT,
  createdAt: Date.now(),
})
const futureResult = new ShareDecoder().decode(futureCode)

if (futureResult.ok || futureResult.reason !== 'incompatible') {
  throw new Error('ShareDecoder should reject higher major share versions.')
}

if (WORLD_SHARE_VERSION !== '1.0.0') {
  throw new Error('World share version should remain aligned with V1 share payloads.')
}
