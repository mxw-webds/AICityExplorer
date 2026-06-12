import { CHUNK_SIZE } from '../../../constants/chunk'
import { DEFAULT_WORLD_BLUEPRINT } from '../../../constants/blueprints'
import { ChunkSystem } from '../../systems/ChunkSystem/ChunkSystem'
import { ChunkGenerator } from './index'

const chunkGenerator = new ChunkGenerator()
const firstChunk = chunkGenerator.generate(DEFAULT_WORLD_BLUEPRINT, { x: 1, z: -2 })
const secondChunk = chunkGenerator.generate(DEFAULT_WORLD_BLUEPRINT, { x: 1, z: -2 })
const differentChunk = chunkGenerator.generate(DEFAULT_WORLD_BLUEPRINT, { x: 2, z: -2 })

if (JSON.stringify(firstChunk) !== JSON.stringify(secondChunk)) {
  throw new Error('ChunkGenerator must be deterministic for the same coordinate and blueprint.')
}

if (firstChunk.seed === differentChunk.seed) {
  throw new Error('ChunkGenerator should create different seeds for different chunk coordinates.')
}

const chunkSystem = new ChunkSystem(DEFAULT_WORLD_BLUEPRINT)
const originState = chunkSystem.update({ x: 0, z: 0 })
const movedState = chunkSystem.update({ x: CHUNK_SIZE + 1, z: 0 })

if (originState.chunks.length !== 5) {
  throw new Error('ChunkSystem should stream a cross-shaped chunk set around the player.')
}

if (originState.activeChunkId !== 'chunk-0-0') {
  throw new Error('ChunkSystem should start in chunk-0-0 at the world origin.')
}

if (movedState.activeChunkId !== 'chunk-1-0') {
  throw new Error(
    'ChunkSystem should update active chunk when the player crosses a chunk boundary.',
  )
}

if (movedState.chunks.length <= originState.chunks.length) {
  throw new Error('ChunkSystem should keep existing chunks while streaming new ones.')
}

if (!movedState.chunks.some((chunk) => chunk.id === 'chunk-0-0')) {
  throw new Error('ChunkSystem should keep previous chunks mounted during movement.')
}

let latestState = movedState

for (let index = 2; index <= 8; index += 1) {
  latestState = chunkSystem.update({ x: CHUNK_SIZE * index + 1, z: 0 })
}

if (latestState.chunks.length > 9) {
  throw new Error('ChunkSystem should cap retained chunks after streaming new areas.')
}
