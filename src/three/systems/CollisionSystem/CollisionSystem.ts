import type { Chunk } from '../../../types/chunk'
import type { CollisionBox } from '../../../types/collision'
import type { Vector3Data } from '../../../types/generatedWorld'

const PLAYER_RADIUS = 1.35

export class CollisionSystem {
  createBuildingColliders(chunks: Chunk[]): CollisionBox[] {
    return chunks.flatMap((chunk) =>
      chunk.world.buildings.map((building) => {
        const worldX = chunk.worldPosition.x + building.position.x
        const worldZ = chunk.worldPosition.z + building.position.z

        return {
          id: building.id,
          minX: worldX - building.size.x / 2,
          maxX: worldX + building.size.x / 2,
          minZ: worldZ - building.size.z / 2,
          maxZ: worldZ + building.size.z / 2,
        }
      }),
    )
  }

  resolvePosition(
    previousPosition: Pick<Vector3Data, 'x' | 'z'>,
    nextPosition: Pick<Vector3Data, 'x' | 'z'>,
    colliders: CollisionBox[],
  ): Pick<Vector3Data, 'x' | 'z'> {
    const xResolved = {
      x: this.canOccupy({ x: nextPosition.x, z: previousPosition.z }, colliders)
        ? nextPosition.x
        : previousPosition.x,
      z: previousPosition.z,
    }

    return {
      x: xResolved.x,
      z: this.canOccupy({ x: xResolved.x, z: nextPosition.z }, colliders)
        ? nextPosition.z
        : previousPosition.z,
    }
  }

  private canOccupy(position: Pick<Vector3Data, 'x' | 'z'>, colliders: CollisionBox[]): boolean {
    return !colliders.some((collider) => {
      return (
        position.x > collider.minX - PLAYER_RADIUS &&
        position.x < collider.maxX + PLAYER_RADIUS &&
        position.z > collider.minZ - PLAYER_RADIUS &&
        position.z < collider.maxZ + PLAYER_RADIUS
      )
    })
  }
}
