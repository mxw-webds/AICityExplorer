import { DISCOVER_LOG_LIMIT } from '../constants/discover'
import type { Chunk } from '../types/chunk'
import type {
  DiscoverStateSnapshot,
  DiscoveryLogEntry,
  DiscoveryUpdateResult,
  GeneratedDiscoverEvent,
} from '../types/discover'
import type { Vector3Data } from '../types/generatedWorld'
import { EventTriggerSystem } from './EventTriggerSystem'

export class EventManager {
  private readonly triggerSystem = new EventTriggerSystem()

  private readonly discoveredEventIds = new Set<string>()

  private readonly completedEventIds = new Set<string>()

  private readonly firstDiscoveredAt = new Map<string, number>()

  private readonly log: DiscoveryLogEntry[] = []

  private totalXp = 0

  update(
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
    chunks: Chunk[],
    eventsByChunk: Map<string, GeneratedDiscoverEvent[]>,
  ): DiscoveryUpdateResult {
    const newEntries: DiscoveryLogEntry[] = []

    chunks.forEach((chunk) => {
      const events = eventsByChunk.get(chunk.id) ?? []

      events.forEach((event) => {
        if (this.discoveredEventIds.has(event.id)) {
          return
        }

        if (!this.triggerSystem.canTrigger(event, playerPosition, chunk)) {
          return
        }

        const entry = this.createEntry(event)
        this.discoveredEventIds.add(event.id)
        this.completedEventIds.add(event.id)
        if (!this.firstDiscoveredAt.has(event.id)) {
          this.firstDiscoveredAt.set(event.id, entry.discoveredAt)
        }
        this.totalXp += event.reward.xp
        this.log.unshift(entry)
        newEntries.push(entry)
      })
    })

    this.trimLog()

    return this.getResult(newEntries)
  }

  restore(snapshot: DiscoverStateSnapshot): DiscoverStateSnapshot {
    this.discoveredEventIds.clear()
    snapshot.discoveredEventIds.forEach((id) => this.discoveredEventIds.add(id))
    this.completedEventIds.clear()
    snapshot.completedEventIds.forEach((id) => this.completedEventIds.add(id))
    this.firstDiscoveredAt.clear()
    Object.entries(snapshot.firstDiscoveredAt).forEach(([id, timestamp]) => {
      this.firstDiscoveredAt.set(id, timestamp)
    })
    this.totalXp = snapshot.totalXp
    this.log.length = 0
    this.log.push(...snapshot.log.slice(0, DISCOVER_LOG_LIMIT))

    return this.getSnapshot()
  }

  getSnapshot(): DiscoverStateSnapshot {
    return {
      log: [...this.log],
      discoveredIds: [...this.discoveredEventIds],
      discoveredEventIds: [...this.discoveredEventIds],
      completedEventIds: [...this.completedEventIds],
      firstDiscoveredAt: Object.fromEntries(this.firstDiscoveredAt),
      totalXp: this.totalXp,
    }
  }

  private createEntry(event: GeneratedDiscoverEvent): DiscoveryLogEntry {
    const now = Date.now()

    return {
      id: `log-${event.id}`,
      discoveryId: event.id,
      eventId: event.id,
      chunkId: event.chunkId,
      name: event.title,
      description: event.description,
      kind: 'discover_event',
      rarity: event.rarity,
      discoveredAt: now,
      completedAt: now,
      rewardXp: event.reward.xp,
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
}
