import type { EnvironmentWeather } from '../../../types/blueprint'

export interface ParticlePolishConfig {
  count: number
  color: string
  size: number
  opacity: number
  speed: number
  wind: number
  verticalSpan: number
  variant: ParticleWeatherVariant
}

export type ParticleWeatherVariant =
  | 'clear_dust'
  | 'light_rain'
  | 'heavy_rain'
  | 'light_snow'
  | 'blizzard'

export class PolishSystem {
  readonly pixelRatioRange: [number, number] = [1, 1.3]

  readonly shadows = false

  getParticleConfig(weather: EnvironmentWeather, seed = 0): ParticlePolishConfig {
    if (weather === 'rain') {
      return seed % 2 === 0 ? this.getLightRainConfig() : this.getHeavyRainConfig()
    }

    if (weather === 'snow') {
      return seed % 2 === 0 ? this.getLightSnowConfig() : this.getBlizzardConfig()
    }

    return {
      count: 120,
      color: '#FFD166',
      size: 0.24,
      opacity: 0.58,
      speed: 1.4,
      wind: 0.45,
      verticalSpan: 42,
      variant: 'clear_dust',
    }
  }

  private getLightRainConfig(): ParticlePolishConfig {
    return {
      count: 220,
      color: '#A5D8FF',
      size: 0.22,
      opacity: 0.86,
      speed: 16,
      wind: 1.8,
      verticalSpan: 56,
      variant: 'light_rain',
    }
  }

  private getHeavyRainConfig(): ParticlePolishConfig {
    return {
      count: 360,
      color: '#BFDBFE',
      size: 0.32,
      opacity: 0.94,
      speed: 28,
      wind: 5.2,
      verticalSpan: 64,
      variant: 'heavy_rain',
    }
  }

  private getLightSnowConfig(): ParticlePolishConfig {
    return {
      count: 190,
      color: '#FFFFFF',
      size: 0.46,
      opacity: 0.9,
      speed: 3.2,
      wind: 1.4,
      verticalSpan: 48,
      variant: 'light_snow',
    }
  }

  private getBlizzardConfig(): ParticlePolishConfig {
    return {
      count: 320,
      color: '#F8FAFC',
      size: 0.62,
      opacity: 0.96,
      speed: 9,
      wind: 8,
      verticalSpan: 58,
      variant: 'blizzard',
    }
  }
}
