import { DEFAULT_WORLD_BLUEPRINT } from '../../../constants/blueprints'
import { WorldGenerator } from './index'

const generator = new WorldGenerator()
const firstWorld = generator.generate(DEFAULT_WORLD_BLUEPRINT)
const secondWorld = generator.generate(DEFAULT_WORLD_BLUEPRINT)

if (JSON.stringify(firstWorld) !== JSON.stringify(secondWorld)) {
  throw new Error('WorldGenerator must be deterministic for the same blueprint and seed.')
}

if (firstWorld.roads.length === 0) {
  throw new Error('WorldGenerator should create roads in Milestone 4.')
}

if (firstWorld.buildings.length === 0) {
  throw new Error('WorldGenerator should create buildings in Milestone 4.')
}

for (let leftIndex = 0; leftIndex < firstWorld.buildings.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < firstWorld.buildings.length; rightIndex += 1) {
    const left = firstWorld.buildings[leftIndex]
    const right = firstWorld.buildings[rightIndex]

    if (!left || !right) {
      continue
    }

    if (buildingsOverlap(left, right)) {
      throw new Error(`Generated buildings should not overlap: ${left.id} overlaps ${right.id}.`)
    }
  }
}

if (firstWorld.landmarks.length !== 5) {
  throw new Error('WorldGenerator should create five V1 landmarks in Milestone 4.')
}

firstWorld.landmarks.forEach((landmark) => {
  if (landmark.area.radius <= 0 || landmark.trigger.type !== 'enter_area') {
    throw new Error('WorldGenerator should create Landmark 2.0 area triggers.')
  }

  if (landmark.event.reward <= 0) {
    throw new Error('WorldGenerator should create Landmark 2.0 discovery rewards.')
  }
})

if (firstWorld.discoveries.length === 0) {
  throw new Error('WorldGenerator should create discoverable points in Milestone 6.')
}

if (firstWorld.events.length === 0) {
  throw new Error('WorldGenerator should create Discover Events in Milestone 11.')
}

if (firstWorld.events.some((event) => event.reward.xp <= 0 || event.templateId.length === 0)) {
  throw new Error('WorldGenerator should create rewarded Discover Event instances.')
}

function buildingsOverlap(
  left: (typeof firstWorld.buildings)[number],
  right: (typeof firstWorld.buildings)[number],
): boolean {
  const xDistance = Math.abs(left.position.x - right.position.x)
  const zDistance = Math.abs(left.position.z - right.position.z)
  const minXDistance = left.size.x / 2 + right.size.x / 2
  const minZDistance = left.size.z / 2 + right.size.z / 2

  return xDistance < minXDistance && zDistance < minZDistance
}
