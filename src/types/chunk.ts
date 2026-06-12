import type { GeneratedWorld, Vector2Data } from './generatedWorld'

export interface ChunkCoordinate {
  x: number
  z: number
}

export interface Chunk {
  id: string
  x: number
  z: number
  seed: number
  state: ChunkState
  world: GeneratedWorld
  worldPosition: Vector2Data
}

export type ChunkState = 'loading' | 'active' | 'unloading'

export interface ChunkStreamState {
  activeChunkId: string
  activeCoordinate: ChunkCoordinate
  chunks: Chunk[]
}
