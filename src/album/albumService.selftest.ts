import { DEFAULT_WORLD_BLUEPRINT } from '../constants/blueprints'
import { createSaveFile, saveWorld, type SaveStorage } from '../services/save/saveService'
import { AlbumService } from './AlbumService'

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
      position: { x: 0, y: 3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      currentChunk: 'chunk-0-0',
    },
    discover: {
      log: [
        {
          id: 'log-landmark',
          discoveryId: 'landmark-1',
          chunkId: 'chunk-0-0',
          name: '全息高塔',
          description: '进入全息高塔区域。',
          kind: 'landmark_area',
          rarity: 'legendary',
          discoveredAt: 1_700_000_000_000,
        },
        {
          id: 'log-event',
          discoveryId: 'event-1',
          eventId: 'event-1',
          chunkId: 'chunk-0-0',
          name: '幽灵信号',
          description: '发现幽灵信号。',
          kind: 'discover_event',
          rarity: 'legendary',
          discoveredAt: 1_700_000_000_100,
          completedAt: 1_700_000_000_100,
          rewardXp: 200,
        },
        {
          id: 'log-hidden',
          discoveryId: 'hidden-1',
          chunkId: 'chunk-0-0',
          name: '隐藏服务器夹层',
          description: '发现隐藏地点。',
          kind: 'hidden_place',
          rarity: 'hidden',
          discoveredAt: 1_700_000_000_150,
        },
        {
          id: 'log-rare-building',
          discoveryId: 'rare-building-1',
          chunkId: 'chunk-0-0',
          name: '稀有数据塔',
          description: '发现稀有建筑。',
          kind: 'rare_building',
          rarity: 'rare',
          discoveredAt: 1_700_000_000_180,
        },
      ],
      discoveredIds: ['landmark-1'],
      discoveredEventIds: ['event-1'],
      completedEventIds: ['event-1'],
      firstDiscoveredAt: {
        'event-1': 1_700_000_000_100,
      },
      totalXp: 200,
    },
    screenshots: [
      {
        id: 'screenshot-1',
        worldId: 'chunk-0-0',
        theme: DEFAULT_WORLD_BLUEPRINT.world.theme,
        imageUrl: 'data:image/png;base64,test',
        createdAt: 1_700_000_000_200,
        position: { x: 0, y: 3, z: 0 },
      },
    ],
  })

  saveWorld(saveFile)

  const album = new AlbumService().loadAlbum()

  if (album.worlds.length !== 1 || album.worlds[0]?.seed !== DEFAULT_WORLD_BLUEPRINT.seed) {
    throw new Error('AlbumService should list worlds from SaveSystem.')
  }

  if (album.landmarks.length !== 1 || album.landmarks[0]?.name !== '全息高塔') {
    throw new Error('AlbumService should list discovered landmarks from SaveSystem.')
  }

  if (album.events.length !== 1 || album.events[0]?.rarity !== 'legendary') {
    throw new Error('AlbumService should list discovered events from SaveSystem.')
  }

  if (
    album.stats.worldCount !== 1 ||
    album.stats.landmarkCount !== 1 ||
    album.stats.hiddenPlaceCount !== 1 ||
    album.stats.rareBuildingCount !== 1 ||
    album.stats.eventCount !== 1 ||
    album.stats.totalXp !== 200
  ) {
    throw new Error('AlbumService should create album stats from SaveSystem.')
  }

  if (album.screenshots.length !== 1 || album.screenshots[0]?.worldName.length === 0) {
    throw new Error('AlbumService should list screenshots from SaveSystem.')
  }
} finally {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: originalLocalStorage,
  })
}
