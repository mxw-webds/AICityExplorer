import type { Chunk } from '../types/chunk'
import type { GeneratedDiscoverEvent } from '../types/discover'
import type { Vector3Data } from '../types/generatedWorld'

export class EventTriggerSystem {
  canTrigger(
    event: GeneratedDiscoverEvent,
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
    chunk: Chunk,
  ): boolean {
    if (event.trigger === 'random_chance') {
      return this.isRandomChanceTriggered(event, playerPosition, chunk)
    }

    return this.isInsideEventArea(event, playerPosition, chunk)
  }

  private isInsideEventArea(
    event: GeneratedDiscoverEvent,
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
    chunk: Chunk,
  ): boolean {
    const worldX = chunk.worldPosition.x + event.position.x
    const worldZ = chunk.worldPosition.z + event.position.z
    const distance = Math.hypot(playerPosition.x - worldX, playerPosition.z - worldZ)

    return distance <= event.radius
  }

  private isRandomChanceTriggered(
    event: GeneratedDiscoverEvent,
    playerPosition: Pick<Vector3Data, 'x' | 'z'>,
    chunk: Chunk,
  ): boolean {
    const insideArea = this.isInsideEventArea(event, playerPosition, chunk)
    const deterministicGate = event.seed % 3 === 0

    return insideArea && deterministicGate
  }
}
