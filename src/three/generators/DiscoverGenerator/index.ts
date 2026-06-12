import { DISCOVER_TRIGGER_RADIUS } from '../../../constants/discover'
import type { WorldBlueprint } from '../../../types/blueprint'
import type { DiscoveryPoint } from '../../../types/discover'
import type { GeneratedBuilding, GeneratorContext } from '../../../types/generatedWorld'
import type { ThemeConfig } from '../../../types/theme'
import { SeedRandom } from '../../utils/SeedRandom'

const HIDDEN_LOCATION_MIN_RADIUS = 32
const HIDDEN_LOCATION_MAX_RADIUS = 82

export class DiscoverGenerator {
  generate(
    blueprint: WorldBlueprint,
    buildings: GeneratedBuilding[],
    context: GeneratorContext,
    theme: ThemeConfig,
  ): DiscoveryPoint[] {
    if (!blueprint.discover.enabled) {
      return []
    }

    const random = new SeedRandom(context.seed + 404)

    return [
      ...this.generateHiddenLocations(blueprint, random, context, theme),
      ...this.generateRareBuildings(blueprint, random, buildings, context),
    ]
  }

  private generateHiddenLocations(
    blueprint: WorldBlueprint,
    random: SeedRandom,
    context: GeneratorContext,
    theme: ThemeConfig,
  ): DiscoveryPoint[] {
    const events = theme.discoverEvents

    return Array.from({ length: blueprint.discover.hiddenLocations }, (_, index) => {
      const angle = random.nextFloat(0, Math.PI * 2)
      const radius = random.nextFloat(HIDDEN_LOCATION_MIN_RADIUS, HIDDEN_LOCATION_MAX_RADIUS)
      const event = events[index % events.length]
      const name = event?.title ?? '隐藏地点'

      return {
        id: `${context.chunkId}-hidden-${index}`,
        chunkId: context.chunkId,
        seed: context.seed + 4_000 + index,
        name,
        description: `你在「${blueprint.world.name}」发现了「${name}」。`,
        kind: 'hidden_place',
        rarity: 'hidden',
        position: {
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
        },
        radius: DISCOVER_TRIGGER_RADIUS,
      }
    })
  }

  private generateRareBuildings(
    blueprint: WorldBlueprint,
    random: SeedRandom,
    buildings: GeneratedBuilding[],
    context: GeneratorContext,
  ): DiscoveryPoint[] {
    const candidates = buildings.filter((building) => this.isRareBuildingCandidate(building))
    const rareCount = Math.min(
      candidates.length,
      Math.max(1, Math.round(buildings.length * blueprint.discover.eventRate)),
    )
    const usedIndexes = new Set<number>()
    const discoveries: DiscoveryPoint[] = []

    while (discoveries.length < rareCount && usedIndexes.size < candidates.length) {
      const index = random.nextInt(0, candidates.length - 1)

      if (usedIndexes.has(index)) {
        continue
      }

      usedIndexes.add(index)
      const building = candidates[index]

      if (!building) {
        continue
      }

      discoveries.push(this.createRareBuildingDiscovery(building, discoveries.length, context))
    }

    return discoveries
  }

  private createRareBuildingDiscovery(
    building: GeneratedBuilding,
    index: number,
    context: GeneratorContext,
  ): DiscoveryPoint {
    const name = `稀有${this.formatBuildingType(building.type)}`

    return {
      id: `${context.chunkId}-rare-building-${index}`,
      chunkId: context.chunkId,
      seed: building.seed,
      name,
      description: `发现了一座拥有独特外立面特征的${name}。`,
      kind: 'rare_building',
      rarity: 'rare',
      position: building.position,
      radius: DISCOVER_TRIGGER_RADIUS,
      sourceId: building.id,
    }
  }

  private isRareBuildingCandidate(building: GeneratedBuilding): boolean {
    return (
      building.type === 'tower' ||
      building.type === 'office' ||
      building.type === 'temple' ||
      building.facade.roofStyle !== 'flat'
    )
  }

  private formatBuildingType(type: GeneratedBuilding['type']): string {
    if (type === 'residential') return '住宅'
    if (type === 'office') return '办公楼'
    if (type === 'shop') return '商铺'
    if (type === 'factory') return '工厂'
    if (type === 'temple') return '殿阁'

    return '高塔'
  }
}
