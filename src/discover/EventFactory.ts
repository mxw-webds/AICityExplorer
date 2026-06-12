import type { WorldTheme } from '../types/blueprint'
import type { GeneratedDiscoverEvent } from '../types/discover'
import type { GeneratedLandmark, Vector2Data } from '../types/generatedWorld'
import { EventRegistry } from './EventRegistry'

export class EventFactory {
  private readonly registry = new EventRegistry()

  createForTheme(
    theme: WorldTheme,
    chunkId: string,
    seed: number,
    landmarks: GeneratedLandmark[],
  ): GeneratedDiscoverEvent[] {
    return this.registry.getEvents(theme).map((event, index) => {
      const landmark = this.getLandmarkForEvent(event.rarity, index, landmarks)
      const position = this.getEventPosition(index, landmark)

      return {
        ...event,
        id: `${chunkId}-${event.id}`,
        templateId: event.id,
        chunkId,
        seed: seed + 5_000 + index,
        position,
        radius: landmark?.area.radius ?? 18,
        sourceId: landmark?.id,
      }
    })
  }

  private getLandmarkForEvent(
    rarity: GeneratedDiscoverEvent['rarity'],
    index: number,
    landmarks: GeneratedLandmark[],
  ): GeneratedLandmark | undefined {
    if (landmarks.length === 0) {
      return undefined
    }

    if (rarity === 'legendary') {
      return landmarks.find((landmark) => landmark.rarity === 'legendary') ?? landmarks[0]
    }

    const sameRarityLandmarks = landmarks.filter((landmark) => landmark.rarity === rarity)

    if (sameRarityLandmarks.length > 0) {
      return sameRarityLandmarks[index % sameRarityLandmarks.length]
    }

    return landmarks[index % landmarks.length]
  }

  private getEventPosition(index: number, landmark?: GeneratedLandmark): Vector2Data {
    if (landmark) {
      return landmark.area.position
    }

    const angle = (index / 5) * Math.PI * 2

    return {
      x: Math.cos(angle) * 48,
      z: Math.sin(angle) * 48,
    }
  }
}
