import type { WorldBlueprint } from '../../../types/blueprint'
import type { ThemeConfig } from '../../../types/theme'
import type {
  GeneratedLandmark,
  GeneratedRoad,
  GeneratorContext,
} from '../../../types/generatedWorld'
import { mixColor } from '../../utils/colorUtils'
import { SeedRandom } from '../../utils/SeedRandom'

const AREA_RADIUS_BY_RARITY: Record<GeneratedLandmark['rarity'], number> = {
  common: 32,
  rare: 42,
  legendary: 56,
}

const REWARD_BY_RARITY: Record<GeneratedLandmark['rarity'], number> = {
  common: 10,
  rare: 50,
  legendary: 200,
}

export class LandmarkGenerator {
  generate(
    blueprint: WorldBlueprint,
    roads: GeneratedRoad[],
    context: GeneratorContext,
    theme: ThemeConfig,
  ): GeneratedLandmark[] {
    const random = new SeedRandom(context.seed + 303)

    return theme.landmarks.map((landmark, index) => {
      const rarity = landmark.rarity
      const height = rarity === 'legendary' ? 28 : rarity === 'rare' ? 20 : 12
      const position = this.getPosition(index, random, roads)
      const accentColor =
        blueprint.buildings.colorPalette[index % blueprint.buildings.colorPalette.length] ??
        '#FFFFFF'

      return {
        id: `${context.chunkId}-landmark-${index}`,
        chunkId: context.chunkId,
        seed: context.seed + index,
        name: landmark.name,
        position,
        size: { x: 9 + index, y: height, z: 9 + index },
        color: mixColor(accentColor, '#111827', 0.55),
        accentColor,
        rarity,
        area: {
          id: `${context.chunkId}-landmark-area-${index}`,
          radius: AREA_RADIUS_BY_RARITY[rarity],
          position,
        },
        trigger: {
          id: `${context.chunkId}-landmark-trigger-${index}`,
          type: 'enter_area',
          radius: AREA_RADIUS_BY_RARITY[rarity],
        },
        event: {
          id: `${context.chunkId}-landmark-event-${index}`,
          title: landmark.name,
          description: `Entered the ${landmark.name} landmark area.`,
          reward: REWARD_BY_RARITY[rarity],
        },
      }
    })
  }

  private getPosition(
    index: number,
    random: SeedRandom,
    roads: GeneratedRoad[],
  ): GeneratedLandmark['position'] {
    const radius = 44 + index * 10
    const angle = (index / 5) * Math.PI * 2 + random.nextFloat(-0.25, 0.25)
    const position = { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius }

    const overlapsRoad = roads.some((road) => {
      const distance =
        road.rotationY === 0
          ? Math.abs(position.x - road.position.x)
          : Math.abs(position.z - road.position.z)

      return distance < road.width
    })

    return overlapsRoad ? { x: position.x + 12, z: position.z + 12 } : position
  }
}
