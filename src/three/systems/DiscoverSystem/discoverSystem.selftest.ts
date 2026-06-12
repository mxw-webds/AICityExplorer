import { DEFAULT_WORLD_BLUEPRINT } from '../../../constants/blueprints'
import { ChunkSystem } from '../ChunkSystem/ChunkSystem'
import { DiscoverSystem } from './DiscoverSystem'

const chunkSystem = new ChunkSystem(DEFAULT_WORLD_BLUEPRINT)
const chunkState = chunkSystem.update({ x: 0, z: 0 })
const discoverSystem = new DiscoverSystem()
const chunkWithDiscovery = chunkState.chunks.find((chunk) => chunk.world.discoveries.length > 0)

if (!chunkWithDiscovery) {
  throw new Error('Milestone 6 should generate discoverable points inside streamed chunks.')
}

const discovery = chunkWithDiscovery.world.discoveries[0]

if (!discovery) {
  throw new Error('Chunk with discoveries should expose at least one discovery point.')
}

const playerPosition = {
  x: chunkWithDiscovery.worldPosition.x + discovery.position.x,
  z: chunkWithDiscovery.worldPosition.z + discovery.position.z,
}

const firstUpdate = discoverSystem.update(playerPosition, chunkState.chunks)

if (firstUpdate.newEntries.length === 0) {
  throw new Error(
    'DiscoverSystem should create a log entry when the player enters discovery range.',
  )
}

const secondUpdate = discoverSystem.update(playerPosition, chunkState.chunks)

if (secondUpdate.newEntries.length !== 0) {
  throw new Error('DiscoverSystem should not log the same discovery twice.')
}

if (secondUpdate.discoveredIds.length !== firstUpdate.discoveredIds.length) {
  throw new Error('DiscoverSystem should keep discovered log and id state in memory.')
}

const landmarkDiscoverSystem = new DiscoverSystem()
const chunkWithLandmark = chunkState.chunks.find((chunk) => chunk.world.events.length > 0)

if (!chunkWithLandmark) {
  throw new Error('Milestone 11 should generate discover events inside streamed chunks.')
}

const landmarkEvent = chunkWithLandmark.world.events.find((event) => event.trigger !== 'random_chance')

if (!landmarkEvent) {
  throw new Error('Chunk with events should expose at least one area-based event.')
}

const landmarkPosition = {
  x: chunkWithLandmark.worldPosition.x + landmarkEvent.position.x,
  z: chunkWithLandmark.worldPosition.z + landmarkEvent.position.z,
}
const landmarkUpdate = landmarkDiscoverSystem.update(landmarkPosition, chunkState.chunks)
const landmarkEntry = landmarkUpdate.newEntries.find((entry) => entry.kind === 'discover_event')

if (!landmarkEntry) {
  throw new Error('DiscoverSystem should trigger discover events when player enters event area.')
}

if (landmarkUpdate.totalXp <= 0 || landmarkUpdate.completedEventIds.length === 0) {
  throw new Error('DiscoverSystem should record event XP and completed event state.')
}
