import type { GeneratedRoad } from '../../../types/generatedWorld'

export interface LaneLine {
  id: string
  x: number
  z: number
  length: number
  rotationY: number
}

export interface StreetLamp {
  id: string
  x: number
  z: number
  offset: number
  side: 'left' | 'right'
}

const LAMP_SPACING = 70

export function createLaneLines(roads: GeneratedRoad[]): LaneLine[] {
  return roads
    .filter((road) => road.type !== 'path')
    .map((road) => ({
      id: `${road.id}-lane-line`,
      x: road.position.x,
      z: road.position.z,
      length: road.length * 0.82,
      rotationY: road.rotationY,
    }))
}

export function createStreetLamps(roads: GeneratedRoad[]): StreetLamp[] {
  return roads.flatMap((road) => createRoadLamps(road))
}

function createRoadLamps(road: GeneratedRoad): StreetLamp[] {
  if (road.type === 'path') {
    return []
  }

  const lampCount = Math.max(1, Math.floor(road.length / LAMP_SPACING))
  const lampsForRoad: StreetLamp[] = []

  for (let index = 0; index < lampCount; index += 1) {
    const offset = -road.length / 2 + (index + 0.5) * (road.length / lampCount)

    lampsForRoad.push(createStreetLamp(road, index, offset, 'left'))
    lampsForRoad.push(createStreetLamp(road, index, offset, 'right'))
  }

  return lampsForRoad
}

function createStreetLamp(
  road: GeneratedRoad,
  pairIndex: number,
  offset: number,
  side: StreetLamp['side'],
): StreetLamp {
  const sideSign = side === 'left' ? -1 : 1
  const lateral = road.width / 2 + 1.4
  const x = road.rotationY === 0 ? road.position.x + lateral * sideSign : road.position.x + offset
  const z = road.rotationY === 0 ? road.position.z + offset : road.position.z + lateral * sideSign

  return {
    id: `${road.id}-lamp-${pairIndex}-${side}`,
    x,
    z,
    offset,
    side,
  }
}
