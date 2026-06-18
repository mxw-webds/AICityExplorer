import type { WorldTheme } from '../../types/blueprint'
import { EnvironmentManager } from './EnvironmentManager'
import { THEME_ENVIRONMENT_PACKS } from './ThemeEnvironmentPack'

const themes: WorldTheme[] = [
  'cyberpunk',
  'future_city',
  'cultivation',
  'seaside_town',
  'steampunk',
]

themes.forEach((theme) => {
  const pack = THEME_ENVIRONMENT_PACKS[theme]

  if (pack.theme !== theme) {
    throw new Error(`ThemeEnvironmentPack should resolve ${theme}.`)
  }

  if (pack.sky.topColor === '#000000' && pack.sky.bottomColor === '#000000') {
    throw new Error(`Theme ${theme} should not use a pure black sky.`)
  }

  if (pack.particle.count > 1000) {
    throw new Error(`Theme ${theme} particle count should stay within performance budget.`)
  }

  if (pack.cinematic.fog.layerCount > 8) {
    throw new Error(`Theme ${theme} volumetric fog should stay within layer budget.`)
  }

  if (pack.cinematic.postProcessing.bloomStrength > 1.2) {
    throw new Error(`Theme ${theme} bloom strength should stay within cinematic budget.`)
  }
})

const manager = new EnvironmentManager()
const initialState = manager.initialize('cyberpunk')

if (
  initialState.theme !== 'cyberpunk' ||
  initialState.weather.type !== 'rain' ||
  initialState.particle.type !== 'rain' ||
  initialState.cinematic.preset !== 'neon-rain'
) {
  throw new Error('EnvironmentManager should initialize cyberpunk rain environment.')
}

const cultivationState = manager.applyTheme('cultivation')

if (
  cultivationState.theme !== 'cultivation' ||
  cultivationState.weather.type !== 'clear' ||
  cultivationState.particle.type !== 'spirit'
) {
  throw new Error('EnvironmentManager should switch theme environment packs.')
}

const debugState = manager.applyDebugOptions({
  weather: 'storm',
  time: 'night',
  fogEnabled: false,
  particleEnabled: true,
})

if (
  debugState.weather.type !== 'storm' ||
  debugState.time !== 'night' ||
  debugState.fog.enabled ||
  !debugState.particle.enabled
) {
  throw new Error('EnvironmentManager should apply debug overrides.')
}

if (debugState.particle.count > 2000) {
  throw new Error('Rain and storm particles should stay within the 2000 particle budget.')
}

const cinematicDebugState = manager.applyDebugOptions({
  atmospherePreset: 'deep-fog',
  bloomStrength: 0.7,
  fogDensity: 0.02,
  weatherIntensity: 1.1,
})

if (
  cinematicDebugState.cinematic.preset !== 'deep-fog' ||
  cinematicDebugState.cinematic.postProcessing.bloomStrength !== 0.7 ||
  cinematicDebugState.cinematic.fog.density !== 0.02 ||
  cinematicDebugState.cinematic.weather.intensity !== 1.1
) {
  throw new Error('EnvironmentManager should apply cinematic debug controls.')
}

manager.setWeather('fog')

if (manager.getState().particle.count > 500) {
  throw new Error('Fog particles should stay within the 500 particle budget.')
}

manager.setWeather('clear')

if (
  manager.getState().particle.enabled ||
  manager.getState().particle.type !== 'none' ||
  manager.getState().particle.count !== 0
) {
  throw new Error('Clear weather should disable environment particles.')
}

manager.setWeather('rain')

if (
  !manager.getState().particle.enabled ||
  manager.getState().particle.type !== 'rain' ||
  manager.getState().particle.count <= 0
) {
  throw new Error('Rain weather should restore rain particles after clear weather.')
}

const daySky = manager.setTime('day').sky
const nightSky = manager.setTime('night').sky

if (
  daySky.topColor === nightSky.topColor ||
  daySky.bottomColor === nightSky.bottomColor ||
  daySky.starCount === nightSky.starCount
) {
  throw new Error('Time changes should visibly update sky colors and stars.')
}

manager.update(1 / 60)

if (manager.timeSystem.getElapsed() <= 0) {
  throw new Error('EnvironmentManager.update should tick TimeSystem.')
}

manager.dispose()

try {
  manager.getState()
  throw new Error('EnvironmentManager should require initialization after dispose.')
} catch (error) {
  if (!(error instanceof Error) || !error.message.includes('initialized')) {
    throw error
  }
}
