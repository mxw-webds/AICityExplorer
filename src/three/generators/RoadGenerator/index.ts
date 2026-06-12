import type { GeneratedRoad, GeneratorContext } from '../../../types/generatedWorld'
import type { RoadConfig } from '../../../types/blueprint'
import { SeedRandom } from '../../utils/SeedRandom'

const WORLD_SPAN = 180
const MIN_ROAD_COUNT = 4
const MAX_ROAD_COUNT = 18

export class RoadGenerator {
  generate(config: RoadConfig, context: GeneratorContext): GeneratedRoad[] {
    const random = new SeedRandom(context.seed + 101)
    const roadCount = Math.round(
      MIN_ROAD_COUNT + config.density * (MAX_ROAD_COUNT - MIN_ROAD_COUNT),
    )
    const roads: GeneratedRoad[] = []

    for (let index = 0; index < roadCount; index += 1) {
      const vertical = index % 2 === 0
      const type = this.getRoadType(index, roadCount)
      const width = this.getWidth(type, config.width)
      const offset = random.nextFloat(-WORLD_SPAN / 2, WORLD_SPAN / 2)

      roads.push({
        id: `${context.chunkId}-road-${index}`,
        chunkId: context.chunkId,
        seed: context.seed + index,
        position: vertical ? { x: offset, z: 0 } : { x: 0, z: offset },
        length: WORLD_SPAN,
        width,
        rotationY: vertical ? 0 : Math.PI / 2,
        type,
      })
    }

    return roads
  }

  private getRoadType(index: number, roadCount: number): GeneratedRoad['type'] {
    if (index < 2) {
      return 'main'
    }

    return index < Math.ceil(roadCount * 0.55) ? 'secondary' : 'path'
  }

  private getWidth(type: GeneratedRoad['type'], blueprintWidth: number): number {
    if (type === 'main') return Math.max(8, blueprintWidth)
    if (type === 'secondary') return Math.max(4, blueprintWidth * 0.75)
    return Math.max(2, blueprintWidth * 0.5)
  }
}
