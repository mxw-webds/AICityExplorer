import type { WorldBlueprint } from '../../../types/blueprint'
import type { GeneratedWorld, GeneratorContext } from '../../../types/generatedWorld'
import { EventFactory } from '../../../discover'
import { ThemeFactory } from '../../../theme'
import { BuildingGenerator } from '../BuildingGenerator'
import { DiscoverGenerator } from '../DiscoverGenerator'
import { LandmarkGenerator } from '../LandmarkGenerator'
import { RoadGenerator } from '../RoadGenerator'
import { WeatherGenerator } from '../WeatherGenerator'

export class WorldGenerator {
  private readonly themeFactory = new ThemeFactory()

  private readonly roadGenerator = new RoadGenerator()

  private readonly buildingGenerator = new BuildingGenerator()

  private readonly landmarkGenerator = new LandmarkGenerator()

  private readonly discoverGenerator = new DiscoverGenerator()

  private readonly eventFactory = new EventFactory()

  private readonly weatherGenerator = new WeatherGenerator()

  generate(blueprint: WorldBlueprint, context?: Partial<GeneratorContext>): GeneratedWorld {
    const generatorContext = this.createContext(blueprint, context)
    const theme = this.themeFactory.getTheme(blueprint)
    const roads = this.roadGenerator.generate(blueprint.roads, generatorContext)
    const buildings = this.buildingGenerator.generate(
      blueprint.buildings,
      roads,
      generatorContext,
      theme,
    )
    const landmarks = this.landmarkGenerator.generate(blueprint, roads, generatorContext, theme)
    const discoveries = this.discoverGenerator.generate(
      blueprint,
      buildings,
      generatorContext,
      theme,
    )
    const events = this.eventFactory.createForTheme(
      theme.id,
      generatorContext.chunkId,
      generatorContext.seed,
      landmarks,
    )
    const environment = this.weatherGenerator.generate(
      blueprint.environment,
      blueprint.world.theme,
      generatorContext,
      theme,
    )

    return {
      seed: generatorContext.seed,
      chunkId: generatorContext.chunkId,
      theme: blueprint.world.theme,
      roads,
      buildings,
      landmarks,
      discoveries,
      events,
      environment,
    }
  }

  private createContext(
    blueprint: WorldBlueprint,
    context?: Partial<GeneratorContext>,
  ): GeneratorContext {
    return {
      seed: context?.seed ?? blueprint.seed,
      chunkId: context?.chunkId ?? 'chunk-0-0',
    }
  }
}
