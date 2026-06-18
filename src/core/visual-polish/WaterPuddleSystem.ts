import type { WorldTheme } from '../../types/blueprint'
import type { EnvironmentWeatherType } from '../environment'
import type { WaterPuddleConfig } from './types'

export class WaterPuddleSystem {
  createConfig(theme: WorldTheme, weather: EnvironmentWeatherType): WaterPuddleConfig {
    const raining = weather === 'rain' || weather === 'storm'

    if (!raining && theme !== 'seaside_town') {
      return this.createDisabledConfig()
    }

    if (theme === 'cyberpunk') {
      return {
        enabled: raining,
        maxCount: weather === 'storm' ? 480 : 360,
        intensity: weather === 'storm' ? 0.92 : 0.78,
        roughness: 0.08,
        metalness: 0.9,
        minDistance: 4.8,
      }
    }

    if (theme === 'seaside_town') {
      return {
        enabled: true,
        maxCount: raining ? 220 : 90,
        intensity: raining ? 0.42 : 0.22,
        roughness: 0.16,
        metalness: 0.58,
        minDistance: 6.2,
      }
    }

    if (theme === 'cultivation') {
      return {
        enabled: raining,
        maxCount: 80,
        intensity: 0.18,
        roughness: 0.24,
        metalness: 0.34,
        minDistance: 8,
      }
    }

    return {
      enabled: raining,
      maxCount: 140,
      intensity: 0.28,
      roughness: 0.18,
      metalness: 0.48,
      minDistance: 7,
    }
  }

  private createDisabledConfig(): WaterPuddleConfig {
    return {
      enabled: false,
      maxCount: 0,
      intensity: 0,
      roughness: 0.8,
      metalness: 0.1,
      minDistance: 8,
    }
  }
}
