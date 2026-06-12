import type { Chunk } from '../../../types/chunk'
import { CollisionSystem } from './CollisionSystem'

const collisionSystem = new CollisionSystem()
const chunk: Chunk = {
  id: 'chunk-0-0',
  x: 0,
  z: 0,
  seed: 1,
  state: 'active',
  worldPosition: { x: 0, z: 0 },
  world: {
    seed: 1,
    chunkId: 'chunk-0-0',
    theme: 'cyberpunk',
    roads: [],
    landmarks: [],
    discoveries: [],
    events: [],
    environment: {
      time: 'night',
      weather: 'rain',
      fog: true,
      fogColor: '#000000',
      skyTopColor: '#000000',
      skyBottomColor: '#000000',
      groundColor: '#000000',
      lightIntensity: 1,
    },
    buildings: [
      {
        id: 'building-1',
        chunkId: 'chunk-0-0',
        seed: 1,
        position: { x: 0, z: 0 },
        size: { x: 10, y: 20, z: 10 },
        color: '#111111',
        accentColor: '#FFFFFF',
        facade: {
          floorCount: 4,
          windowColumns: 2,
          roofStyle: 'flat',
          hasNeonStripe: false,
        },
        type: 'office',
      },
    ],
  },
}

const colliders = collisionSystem.createBuildingColliders([chunk])
const blocked = collisionSystem.resolvePosition({ x: 8, z: 0 }, { x: 0, z: 0 }, colliders)
const open = collisionSystem.resolvePosition({ x: 18, z: 0 }, { x: 20, z: 0 }, colliders)

if (colliders.length !== 1) {
  throw new Error('CollisionSystem should create one collider per generated building.')
}

if (blocked.x !== 8 || blocked.z !== 0) {
  throw new Error('CollisionSystem should block movement into building colliders.')
}

if (open.x !== 20 || open.z !== 0) {
  throw new Error('CollisionSystem should allow movement outside building colliders.')
}
