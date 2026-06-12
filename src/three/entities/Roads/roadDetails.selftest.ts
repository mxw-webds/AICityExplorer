import type { GeneratedRoad } from '../../../types/generatedWorld'
import { createLaneLines, createStreetLamps } from './roadDetails'

const roads: GeneratedRoad[] = [
  {
    id: 'main-road',
    chunkId: 'chunk-0-0',
    seed: 1,
    position: { x: 0, z: 0 },
    length: 120,
    width: 6,
    rotationY: 0,
    type: 'main',
  },
  {
    id: 'path-road',
    chunkId: 'chunk-0-0',
    seed: 2,
    position: { x: 12, z: 0 },
    length: 40,
    width: 2,
    rotationY: 0,
    type: 'path',
  },
]

if (createLaneLines(roads).length !== 1) {
  throw new Error('Road details should create lane lines only for driveable roads.')
}

const lamps = createStreetLamps(roads)

if (lamps.length < 2) {
  throw new Error('Road details should create street lamps for driveable roads.')
}

const offsets = new Set(lamps.map((lamp) => lamp.offset))

offsets.forEach((offset) => {
  const pairedLamps = lamps.filter((lamp) => lamp.offset === offset)
  const hasLeft = pairedLamps.some((lamp) => lamp.side === 'left')
  const hasRight = pairedLamps.some((lamp) => lamp.side === 'right')

  if (pairedLamps.length !== 2 || !hasLeft || !hasRight) {
    throw new Error('Road details should place street lamps as left/right pairs.')
  }
})

if (lamps.length > 4) {
  throw new Error('Road details should keep lamp spacing wide for performance and readability.')
}
