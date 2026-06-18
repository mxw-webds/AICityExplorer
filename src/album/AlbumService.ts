import { loadWorld } from '../services/save/loadService'
import { getSaveHistory } from '../services/save/saveService'
import type {
  AlbumEventEntry,
  AlbumLandmarkEntry,
  AlbumScreenshotEntry,
  AlbumStats,
  AlbumWorldEntry,
  WorldAlbum,
} from '../types/album'
import type { DiscoveryLogEntry } from '../types/discover'
import type { SaveFile } from '../types/save'

export class AlbumService {
  loadAlbum(): WorldAlbum {
    const saves = this.loadSaves()
    const worlds = this.createWorldEntries(saves)
    const landmarks = this.createLandmarkEntries(saves)
    const events = this.createEventEntries(saves)
    const screenshots = this.createScreenshotEntries(saves)

    return {
      worlds,
      landmarks,
      events,
      screenshots,
      stats: this.createStats(worlds, landmarks, events, saves),
    }
  }

  private loadSaves(): SaveFile[] {
    return getSaveHistory()
      .map((meta) => loadWorld(meta.saveId))
      .filter((saveFile): saveFile is SaveFile => saveFile !== null)
  }

  private createWorldEntries(saves: SaveFile[]): AlbumWorldEntry[] {
    return saves
      .map((saveFile) => ({
        saveId: saveFile.meta.saveId,
        name: saveFile.world.blueprint.world.name,
        theme: saveFile.world.blueprint.world.theme,
        createdAt: saveFile.meta.createdAt,
        updatedAt: saveFile.meta.updatedAt,
        seed: saveFile.world.seed,
      }))
      .sort((left, right) => right.updatedAt - left.updatedAt)
  }

  private createLandmarkEntries(saves: SaveFile[]): AlbumLandmarkEntry[] {
    return this.getUniqueEntries(
      saves,
      (entry) => entry.kind === 'landmark_area',
      (entry, saveFile) => ({
        id: entry.discoveryId,
        name: entry.name,
        theme: saveFile.world.blueprint.world.theme,
        firstDiscoveredAt: entry.discoveredAt,
        saveId: saveFile.meta.saveId,
      }),
    )
  }

  private createEventEntries(saves: SaveFile[]): AlbumEventEntry[] {
    return this.getUniqueEntries(
      saves,
      (entry) => entry.kind === 'discover_event',
      (entry, saveFile) => ({
        id: entry.eventId ?? entry.discoveryId,
        name: entry.name,
        rarity: entry.rarity,
        theme: saveFile.world.blueprint.world.theme,
        firstDiscoveredAt: entry.discoveredAt,
        saveId: saveFile.meta.saveId,
      }),
    )
  }

  private createScreenshotEntries(saves: SaveFile[]): AlbumScreenshotEntry[] {
    return saves
      .flatMap((saveFile) => {
        return saveFile.screenshots.map((screenshot) => ({
          ...screenshot,
          worldName: saveFile.world.blueprint.world.name,
        }))
      })
      .sort((left, right) => right.createdAt - left.createdAt)
  }

  private getUniqueEntries<TEntry extends { id: string; firstDiscoveredAt: number }>(
    saves: SaveFile[],
    predicate: (entry: DiscoveryLogEntry) => boolean,
    createEntry: (entry: DiscoveryLogEntry, saveFile: SaveFile) => TEntry,
  ): TEntry[] {
    const entriesById = new Map<string, TEntry>()

    saves.forEach((saveFile) => {
      saveFile.discover.log.filter(predicate).forEach((entry) => {
        const albumEntry = createEntry(entry, saveFile)
        const existingEntry = entriesById.get(albumEntry.id)

        if (!existingEntry || albumEntry.firstDiscoveredAt < existingEntry.firstDiscoveredAt) {
          entriesById.set(albumEntry.id, albumEntry)
        }
      })
    })

    return [...entriesById.values()].sort(
      (left, right) => right.firstDiscoveredAt - left.firstDiscoveredAt,
    )
  }

  private createStats(
    worlds: AlbumWorldEntry[],
    landmarks: AlbumLandmarkEntry[],
    events: AlbumEventEntry[],
    saves: SaveFile[],
  ): AlbumStats {
    return {
      worldCount: worlds.length,
      landmarkCount: landmarks.length,
      hiddenPlaceCount: this.countUniqueDiscoveries(saves, 'hidden_place'),
      rareBuildingCount: this.countUniqueDiscoveries(saves, 'rare_building'),
      eventCount: events.length,
      totalXp: saves.reduce((total, saveFile) => total + saveFile.discover.totalXp, 0),
    }
  }

  private countUniqueDiscoveries(saves: SaveFile[], kind: DiscoveryLogEntry['kind']): number {
    const discoveryIds = new Set<string>()

    saves.forEach((saveFile) => {
      saveFile.discover.log.forEach((entry) => {
        if (entry.kind === kind) {
          discoveryIds.add(entry.discoveryId)
        }
      })
    })

    return discoveryIds.size
  }
}
