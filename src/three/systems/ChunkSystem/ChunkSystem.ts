import type { WorldBlueprint } from '../../../types/blueprint'
import type { Chunk, ChunkCoordinate, ChunkStreamState } from '../../../types/chunk'
import type { Vector3Data } from '../../../types/generatedWorld'
import { ChunkGenerator } from '../../generators/ChunkGenerator'

const MAX_RETAINED_CHUNKS = 9

export class ChunkSystem {
  private readonly blueprint: WorldBlueprint

  private readonly chunkGenerator = new ChunkGenerator()

  private readonly chunks = new Map<string, Chunk>()

  constructor(blueprint: WorldBlueprint) {
    this.blueprint = blueprint
  }

  update(playerPosition: Pick<Vector3Data, 'x' | 'z'>): ChunkStreamState {
    const activeCoordinate = this.chunkGenerator.getCoordinateFromPosition(playerPosition)
    const requiredCoordinates = this.chunkGenerator.getRequiredCoordinates(activeCoordinate)

    requiredCoordinates.forEach((coordinate) => this.ensureChunk(coordinate))
    this.trimRetainedChunks(activeCoordinate)

    return {
      activeChunkId: this.getChunkId(activeCoordinate),
      activeCoordinate,
      chunks: [...this.chunks.values()].sort((left, right) => left.id.localeCompare(right.id)),
    }
  }

  private ensureChunk(coordinate: ChunkCoordinate): void {
    const id = this.getChunkId(coordinate)

    if (this.chunks.has(id)) {
      return
    }

    this.chunks.set(id, this.chunkGenerator.generate(this.blueprint, coordinate))
  }

  private getChunkId(coordinate: ChunkCoordinate): string {
    return this.chunkGenerator.getChunkId(coordinate)
  }

  private trimRetainedChunks(activeCoordinate: ChunkCoordinate): void {
    if (this.chunks.size <= MAX_RETAINED_CHUNKS) {
      return
    }

    const chunksByDistance = [...this.chunks.values()].sort((left, right) => {
      return (
        this.getChunkDistance(right, activeCoordinate) -
        this.getChunkDistance(left, activeCoordinate)
      )
    })

    chunksByDistance.slice(0, this.chunks.size - MAX_RETAINED_CHUNKS).forEach((chunk) => {
      this.chunks.delete(chunk.id)
    })
  }

  private getChunkDistance(chunk: Chunk, activeCoordinate: ChunkCoordinate): number {
    return Math.abs(chunk.x - activeCoordinate.x) + Math.abs(chunk.z - activeCoordinate.z)
  }
}
