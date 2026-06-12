import { CHUNK_SIZE, CHUNK_STREAM_RADIUS } from '../../../constants/chunk'
import type { WorldBlueprint } from '../../../types/blueprint'
import type { Chunk, ChunkCoordinate } from '../../../types/chunk'
import type { Vector3Data } from '../../../types/generatedWorld'
import { WorldGenerator } from '../WorldGenerator'

const X_SEED_PRIME = 73_856_093
const Z_SEED_PRIME = 19_349_663

export class ChunkGenerator {
  private readonly worldGenerator = new WorldGenerator()

  generate(blueprint: WorldBlueprint, coordinate: ChunkCoordinate): Chunk {
    const id = this.getChunkId(coordinate)
    const seed = this.getChunkSeed(blueprint.seed, coordinate)

    return {
      id,
      x: coordinate.x,
      z: coordinate.z,
      seed,
      state: 'active',
      world: this.worldGenerator.generate(blueprint, {
        chunkId: id,
        seed,
      }),
      worldPosition: this.getChunkWorldPosition(coordinate),
    }
  }

  getChunkId(coordinate: ChunkCoordinate): string {
    return `chunk-${coordinate.x}-${coordinate.z}`
  }

  getCoordinateFromPosition(position: Pick<Vector3Data, 'x' | 'z'>): ChunkCoordinate {
    return {
      x: Math.floor((position.x + CHUNK_SIZE / 2) / CHUNK_SIZE),
      z: Math.floor((position.z + CHUNK_SIZE / 2) / CHUNK_SIZE),
    }
  }

  getRequiredCoordinates(center: ChunkCoordinate): ChunkCoordinate[] {
    const coordinates: ChunkCoordinate[] = []

    for (let x = center.x - CHUNK_STREAM_RADIUS; x <= center.x + CHUNK_STREAM_RADIUS; x += 1) {
      for (let z = center.z - CHUNK_STREAM_RADIUS; z <= center.z + CHUNK_STREAM_RADIUS; z += 1) {
        if (Math.abs(x - center.x) + Math.abs(z - center.z) > CHUNK_STREAM_RADIUS) {
          continue
        }

        coordinates.push({ x, z })
      }
    }

    return coordinates
  }

  private getChunkSeed(baseSeed: number, coordinate: ChunkCoordinate): number {
    return (baseSeed + coordinate.x * X_SEED_PRIME + coordinate.z * Z_SEED_PRIME) >>> 0
  }

  private getChunkWorldPosition(coordinate: ChunkCoordinate): Chunk['worldPosition'] {
    return {
      x: coordinate.x * CHUNK_SIZE,
      z: coordinate.z * CHUNK_SIZE,
    }
  }
}
