import type { BuildingConfig } from '../../../types/blueprint'
import type { ThemeConfig } from '../../../types/theme'
import type {
  GeneratedBuilding,
  GeneratedRoad,
  GeneratorContext,
} from '../../../types/generatedWorld'
import { mixColor } from '../../utils/colorUtils'
import { SeedRandom } from '../../utils/SeedRandom'

const WORLD_HALF_SPAN = 85
const SPAWN_CLEAR_RADIUS = 28
const POSITION_ATTEMPTS = 120
const FALLBACK_GRID_STEP = 12
const BUILDING_GAP = 2
const MIN_BUILDING_COUNT = 16
const MAX_BUILDING_COUNT = 72
const BUILDING_TYPES: readonly GeneratedBuilding['type'][] = [
  'residential',
  'office',
  'shop',
  'factory',
  'temple',
  'tower',
]

interface BuildingFootprint {
  x: number
  z: number
}

export class BuildingGenerator {
  generate(
    config: BuildingConfig,
    roads: GeneratedRoad[],
    context: GeneratorContext,
    theme?: ThemeConfig,
  ): GeneratedBuilding[] {
    const random = new SeedRandom(context.seed + 202)
    const count = Math.round(
      MIN_BUILDING_COUNT + config.density * (MAX_BUILDING_COUNT - MIN_BUILDING_COUNT),
    )
    const buildings: GeneratedBuilding[] = []

    for (let index = 0; index < count; index += 1) {
      const width = random.nextFloat(3.5, 8.5)
      const depth = random.nextFloat(3.5, 8.5)
      const footprint = { x: width, z: depth }
      const position = this.getBuildablePosition(random, roads, buildings, footprint)
      const height = this.getSceneHeight(random, config)
      const palette = theme?.buildings.colorPalette ?? config.colorPalette
      const accentColor = random.pick(palette)
      const type = random.pick(theme?.buildings.types ?? BUILDING_TYPES)

      buildings.push({
        id: `${context.chunkId}-building-${index}`,
        chunkId: context.chunkId,
        seed: context.seed + index,
        position,
        size: { x: width, y: height, z: depth },
        color: mixColor(accentColor, theme?.buildings.bodyMixTarget ?? '#101827', 0.72),
        accentColor,
        facade: this.getFacade(random, height, type),
        type,
      })
    }

    return buildings
  }

  private getBuildablePosition(
    random: SeedRandom,
    roads: GeneratedRoad[],
    buildings: GeneratedBuilding[],
    footprint: BuildingFootprint,
  ): GeneratedBuilding['position'] {
    for (let attempt = 0; attempt < POSITION_ATTEMPTS; attempt += 1) {
      const position = {
        x: random.nextFloat(-WORLD_HALF_SPAN, WORLD_HALF_SPAN),
        z: random.nextFloat(-WORLD_HALF_SPAN, WORLD_HALF_SPAN),
      }

      if (this.isBuildablePosition(position, roads, buildings, footprint)) {
        return position
      }
    }

    return this.getFallbackPosition(random, roads, buildings, footprint)
  }

  private getFallbackPosition(
    random: SeedRandom,
    roads: GeneratedRoad[],
    buildings: GeneratedBuilding[],
    footprint: BuildingFootprint,
  ): GeneratedBuilding['position'] {
    for (let x = -WORLD_HALF_SPAN; x <= WORLD_HALF_SPAN; x += FALLBACK_GRID_STEP) {
      for (let z = -WORLD_HALF_SPAN; z <= WORLD_HALF_SPAN; z += FALLBACK_GRID_STEP) {
        const position = {
          x: x + random.nextFloat(-1.5, 1.5),
          z: z + random.nextFloat(-1.5, 1.5),
        }

        if (this.isBuildablePosition(position, roads, buildings, footprint)) {
          return position
        }
      }
    }

    return {
      x: WORLD_HALF_SPAN - footprint.x,
      z: WORLD_HALF_SPAN - footprint.z,
    }
  }

  private getSceneHeight(random: SeedRandom, config: BuildingConfig): number {
    const blueprintHeight = random.nextFloat(config.minHeight, config.maxHeight)
    const normalizedHeight =
      (blueprintHeight - config.minHeight) / (config.maxHeight - config.minHeight)

    return 4 + normalizedHeight * 28
  }

  private getFacade(
    random: SeedRandom,
    height: number,
    type: GeneratedBuilding['type'],
  ): GeneratedBuilding['facade'] {
    return {
      floorCount: Math.max(2, Math.min(12, Math.round(height / 3))),
      windowColumns: type === 'tower' ? random.nextInt(2, 3) : random.nextInt(2, 5),
      roofStyle: this.getRoofStyle(random, type),
      hasNeonStripe: type === 'office' || type === 'tower' || random.next() > 0.62,
    }
  }

  private getRoofStyle(
    random: SeedRandom,
    type: GeneratedBuilding['type'],
  ): GeneratedBuilding['facade']['roofStyle'] {
    if (type === 'tower') return 'antenna'
    if (type === 'office' && random.next() > 0.45) return 'crown'

    return 'flat'
  }

  private isBuildablePosition(
    position: GeneratedBuilding['position'],
    roads: GeneratedRoad[],
    buildings: GeneratedBuilding[],
    footprint: BuildingFootprint,
  ): boolean {
    return (
      !this.isOnRoad(position, roads, footprint) &&
      !this.isInsideSpawnClearRadius(position, footprint) &&
      !this.isOverlappingBuilding(position, buildings, footprint)
    )
  }

  private isOnRoad(
    position: GeneratedBuilding['position'],
    roads: GeneratedRoad[],
    footprint: BuildingFootprint,
  ): boolean {
    return roads.some((road) => {
      const roadHalfWidth = road.width * 0.9
      const footprintHalfWidth = road.rotationY === 0 ? footprint.x / 2 : footprint.z / 2
      const distance =
        road.rotationY === 0
          ? Math.abs(position.x - road.position.x)
          : Math.abs(position.z - road.position.z)

      return distance < roadHalfWidth + footprintHalfWidth
    })
  }

  private isInsideSpawnClearRadius(
    position: GeneratedBuilding['position'],
    footprint: BuildingFootprint,
  ): boolean {
    return (
      Math.hypot(position.x, position.z) < SPAWN_CLEAR_RADIUS + Math.max(footprint.x, footprint.z)
    )
  }

  private isOverlappingBuilding(
    position: GeneratedBuilding['position'],
    buildings: GeneratedBuilding[],
    footprint: BuildingFootprint,
  ): boolean {
    return buildings.some((building) => {
      const minXDistance = footprint.x / 2 + building.size.x / 2 + BUILDING_GAP
      const minZDistance = footprint.z / 2 + building.size.z / 2 + BUILDING_GAP

      return (
        Math.abs(position.x - building.position.x) < minXDistance &&
        Math.abs(position.z - building.position.z) < minZDistance
      )
    })
  }
}
