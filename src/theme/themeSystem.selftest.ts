import { WORLD_THEMES } from '../constants/themes'
import { FALLBACK_BLUEPRINTS } from '../constants/blueprints'
import { WorldGenerator } from '../three/generators/WorldGenerator'
import { ThemeFactory, THEME_REGISTRY } from './index'

const themeFactory = new ThemeFactory()
const worldGenerator = new WorldGenerator()

WORLD_THEMES.forEach((themeId) => {
  const theme = themeFactory.getThemeById(themeId)
  const blueprint = FALLBACK_BLUEPRINTS[themeId]
  const world = worldGenerator.generate(blueprint)

  if (theme.id !== themeId) {
    throw new Error(`ThemeFactory should resolve ${themeId}.`)
  }

  if (theme.buildings.types.length < 3) {
    throw new Error(`Theme ${themeId} should provide at least three building types.`)
  }

  if (theme.landmarks.length < 5) {
    throw new Error(`Theme ${themeId} should provide the V1 landmark set.`)
  }

  if (theme.discoverEvents.length < 3) {
    throw new Error(`Theme ${themeId} should provide at least three discover events.`)
  }

  if (world.theme !== themeId) {
    throw new Error(`WorldGenerator should preserve generated world theme ${themeId}.`)
  }

  if (world.landmarks[0]?.name !== theme.landmarks[0]?.name) {
    throw new Error(`WorldGenerator should use ThemeConfig landmarks for ${themeId}.`)
  }

  if (world.discoveries.length === 0) {
    throw new Error(`WorldGenerator should create theme discoveries for ${themeId}.`)
  }
})

if (Object.keys(THEME_REGISTRY).length !== WORLD_THEMES.length) {
  throw new Error('ThemeRegistry should contain exactly the supported V1 themes.')
}
