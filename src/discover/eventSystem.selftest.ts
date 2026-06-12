import { DEFAULT_WORLD_BLUEPRINT } from '../constants/blueprints'
import type { Chunk } from '../types/chunk'
import type { GeneratedDiscoverEvent } from '../types/discover'
import type { GeneratedWorld } from '../types/generatedWorld'
import { WorldGenerator } from '../three/generators/WorldGenerator'
import { EventFactory } from './EventFactory'
import { EventManager } from './EventManager'
import { EventRegistry } from './EventRegistry'
import { EventTriggerSystem } from './EventTriggerSystem'

const registry = new EventRegistry()
const cyberpunkEvents = registry.getEvents('cyberpunk')

if (cyberpunkEvents.length !== 5) {
  throw new Error('EventRegistry should register all Cyberpunk discover events.')
}

const legendaryEvent = cyberpunkEvents.find((event) => event.rarity === 'legendary')

if (!legendaryEvent || legendaryEvent.reward.xp !== 200) {
  throw new Error('EventRegistry should assign 200 XP to legendary events.')
}

const world = new WorldGenerator().generate(DEFAULT_WORLD_BLUEPRINT)
const events = new EventFactory().createForTheme('cyberpunk', 'chunk-test', 77, world.landmarks)

if (events.length !== cyberpunkEvents.length) {
  throw new Error('EventFactory should create generated event instances for a theme.')
}

if (events.some((event) => event.id === event.templateId || event.chunkId !== 'chunk-test')) {
  throw new Error('EventFactory should scope generated events to the active chunk.')
}

const chunk = createChunk('chunk-test', world, events)
const triggerSystem = new EventTriggerSystem()
const enterAreaEvent = getEvent(events, 'enter_area')
const reachLandmarkEvent = getEvent(events, 'reach_landmark')
const randomChanceEvent = {
  ...getEvent(events, 'random_chance'),
  seed: 78,
}
const playerPosition = {
  x: enterAreaEvent.position.x,
  z: enterAreaEvent.position.z,
}

if (!triggerSystem.canTrigger(enterAreaEvent, playerPosition, chunk)) {
  throw new Error('EventTriggerSystem should support EnterArea triggers.')
}

const landmarkPosition = {
  x: reachLandmarkEvent.position.x,
  z: reachLandmarkEvent.position.z,
}

if (!triggerSystem.canTrigger(reachLandmarkEvent, landmarkPosition, chunk)) {
  throw new Error('EventTriggerSystem should support ReachLandmark triggers.')
}

const randomChancePosition = {
  x: randomChanceEvent.position.x,
  z: randomChanceEvent.position.z,
}

if (!triggerSystem.canTrigger(randomChanceEvent, randomChancePosition, chunk)) {
  throw new Error('EventTriggerSystem should support deterministic RandomChance triggers.')
}

const manager = new EventManager()
const eventsByChunk = new Map([[chunk.id, [enterAreaEvent]]])
const firstUpdate = manager.update(playerPosition, [chunk], eventsByChunk)
const secondUpdate = manager.update(playerPosition, [chunk], eventsByChunk)

if (firstUpdate.newEntries.length !== 1 || secondUpdate.newEntries.length !== 0) {
  throw new Error('EventManager should trigger each event only once.')
}

if (
  firstUpdate.discoveredEventIds.length !== 1 ||
  firstUpdate.completedEventIds.length !== 1 ||
  firstUpdate.totalXp !== enterAreaEvent.reward.xp
) {
  throw new Error('EventManager should track discovered, completed and XP reward state.')
}

if (!firstUpdate.firstDiscoveredAt[enterAreaEvent.id]) {
  throw new Error('EventManager should store first discovered timestamps.')
}

function getEvent(
  eventsToSearch: GeneratedDiscoverEvent[],
  trigger: GeneratedDiscoverEvent['trigger'],
): GeneratedDiscoverEvent {
  const event = eventsToSearch.find((candidate) => candidate.trigger === trigger)

  if (!event) {
    throw new Error(`Expected event trigger missing: ${trigger}.`)
  }

  return event
}

function createChunk(
  id: string,
  generatedWorld: GeneratedWorld,
  generatedEvents: GeneratedDiscoverEvent[],
): Chunk {
  return {
    id,
    x: 0,
    z: 0,
    seed: 77,
    state: 'active',
    worldPosition: { x: 0, z: 0 },
    world: {
      ...generatedWorld,
      chunkId: id,
      events: generatedEvents,
    },
  }
}
