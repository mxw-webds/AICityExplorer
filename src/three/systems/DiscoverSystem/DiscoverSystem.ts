import { DISCOVER_LOG_LIMIT } from '../../../constants/discover'
import { EventManager } from '../../../discover'
import type { Chunk } from '../../../types/chunk'
import type {
  DiscoveryLogEntry,
  DiscoveryPoint,
  DiscoveryUpdateResult,
  DiscoverStateSnapshot,
  GeneratedDiscoverEvent,
} from '../../../types/discover'
import type { Vector3Data } from '../../../types/generatedWorld'

export class DiscoverSystem {
  private readonly discoveredIds = new Set<string>()

  private readonly log: DiscoveryLogEntry[] = []

  private readonly eventManager = new EventManager()

  update(playerPosition: Pick<Vector3Data, 'x' | 'z'>, chunks: Chunk[]): DiscoveryUpdateResult {
    const newEntries: DiscoveryLogEntry[] = []

    chunks.forEach((chunk) => {
      chunk.world.discoveries.forEach((discovery) => {
        if (this.discoveredIds.has(discovery.id)) {
          return
        }

        if (!this.isInsideDiscoveryRadius(playerPosition, chunk, discovery)) {
          return
        }

        const entry = this.createLogEntry(discovery)
        this.discoveredIds.add(discovery.id)
        this.log.unshift(entry)
        newEntries.push(entry)
      })
    })

    this.trimLog()
    const eventResult = this.eventManager.update(
      playerPosition,
      chunks,
      this.createEventsByChunk(chunks),
    )
    newEntries.push(...eventResult.newEntries)

    return this.getResult(newEntries)
  }

  getLog(): DiscoveryLogEntry[] {
    return [...this.log]
  }

  getDiscoveredIds(): string[] {
    return [...this.discoveredIds]
  }

  getSnapshot(): DiscoverStateSnapshot {
    const eventSnapshot = this.eventManager.getSnapshot()

    return {
      log: this.getCombinedLog(eventSnapshot.log),
      discoveredIds: this.getDiscoveredIds(),
      discoveredEventIds: eventSnapshot.discoveredEventIds,
      completedEventIds: eventSnapshot.completedEventIds,
      firstDiscoveredAt: eventSnapshot.firstDiscoveredAt,
      totalXp: eventSnapshot.totalXp,
    }
  }

  restore(snapshot: DiscoverStateSnapshot): DiscoverStateSnapshot {
    this.discoveredIds.clear()
    snapshot.discoveredIds.forEach((id) => this.discoveredIds.add(id))
    this.log.length = 0
    this.log.push(...snapshot.log.filter((entry) => entry.kind !== 'discover_event'))
    this.trimLog()
    this.eventManager.restore({
      ...snapshot,
      log: snapshot.log.filter((entry) => entry.kind === 'discover_event'),
    })

    return this.getSnapshot()
  }

  private isInsideDiscoveryRadius(
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
    chunk: Chunk,
    discovery: DiscoveryPoint,
  ): boolean {
    const worldX = chunk.worldPosition.x + discovery.position.x
    const worldZ = chunk.worldPosition.z + discovery.position.z
    const distance = Math.hypot(playerPosition.x - worldX, playerPosition.z - worldZ)

    return distance <= discovery.radius
  }

  private createLogEntry(discovery: DiscoveryPoint): DiscoveryLogEntry {
    return {
      id: `log-${discovery.id}`,
      discoveryId: discovery.id,
      chunkId: discovery.chunkId,
      name: discovery.name,
      description: discovery.description,
      kind: discovery.kind,
      rarity: discovery.rarity,
      discoveredAt: Date.now(),
    }
  }

  private trimLog(): void {
    if (this.log.length > DISCOVER_LOG_LIMIT) {
      this.log.length = DISCOVER_LOG_LIMIT
    }
  }

  private getResult(newEntries: DiscoveryLogEntry[]): DiscoveryUpdateResult {
    return {
      ...this.getSnapshot(),
      newEntries,
    }
  }

  private createEventsByChunk(chunks: Chunk[]): Map<string, GeneratedDiscoverEvent[]> {
    return new Map(chunks.map((chunk) => [chunk.id, chunk.world.events]))
  }

  private getCombinedLog(eventLog: DiscoveryLogEntry[]): DiscoveryLogEntry[] {
    return [...this.log, ...eventLog]
      .sort((left, right) => right.discoveredAt - left.discoveredAt)
      .slice(0, DISCOVER_LOG_LIMIT)
  }
}
