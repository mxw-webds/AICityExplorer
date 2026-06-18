import type { EnvironmentWeatherType } from '../environment'
import type { WetSurfaceConfig } from './types'

export class WetSurfaceSystem {
  createConfig(weather: EnvironmentWeatherType): WetSurfaceConfig {
    const enabled = weather === 'rain' || weather === 'storm'

    return {
      enabled,
      opacity: 0,
      roughness: enabled ? (weather === 'storm' ? 0.15 : 0.22) : 0.8,
      metalness: enabled ? (weather === 'storm' ? 0.8 : 0.68) : 0.1,
      reflectionIntensity: enabled ? (weather === 'storm' ? 1.65 : 1.25) : 0.18,
      puddleIntensity: enabled ? (weather === 'storm' ? 1 : 0.82) : 0,
      surfaceVariation: enabled ? (weather === 'storm' ? 0.56 : 0.42) : 0.08,
    }
  }
}
