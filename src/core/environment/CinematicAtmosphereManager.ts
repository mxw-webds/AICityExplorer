import type { WorldTheme } from '../../types/blueprint'
import { LightingMoodController } from './LightingMoodController'
import { PostProcessingController } from './PostProcessingController'
import type {
  CinematicAtmosphereConfig,
  EnvironmentWeatherType,
  FogConfig,
  LightingConfig,
  ParticleConfig,
} from './types'

export class CinematicAtmosphereManager {
  private config: CinematicAtmosphereConfig | null = null

  readonly lightingMoodController = new LightingMoodController()
  readonly postProcessingController = new PostProcessingController()

  applyTheme(config: CinematicAtmosphereConfig): CinematicAtmosphereConfig {
    this.config = config
    this.postProcessingController.setPostProcessing(config.postProcessing)

    return this.getConfig()
  }

  update(): CinematicAtmosphereConfig {
    return this.getConfig()
  }

  applyWeather(weather: EnvironmentWeatherType): CinematicAtmosphereConfig {
    const config = this.getConfig()

    this.config = {
      ...config,
      weather: this.createWeatherConfig(weather, config),
    }

    return this.getConfig()
  }

  applyFogDensity(density: number): CinematicAtmosphereConfig {
    const config = this.getConfig()

    this.config = {
      ...config,
      fog: {
        ...config.fog,
        density,
      },
    }

    return this.getConfig()
  }

  applyBloomStrength(strength: number): CinematicAtmosphereConfig {
    const config = this.getConfig()

    this.config = {
      ...config,
      postProcessing: this.postProcessingController.updateBloomStrength(strength),
    }

    return this.getConfig()
  }

  applyWeatherIntensity(intensity: number): CinematicAtmosphereConfig {
    const config = this.getConfig()

    this.config = {
      ...config,
      weather: {
        ...config.weather,
        intensity,
      },
    }

    return this.getConfig()
  }

  applyPreset(preset: string, theme: WorldTheme): CinematicAtmosphereConfig {
    const config = this.getConfig()

    this.config = {
      ...config,
      preset,
      fog: {
        ...config.fog,
        density: preset === 'deep-fog' ? config.fog.density * 1.35 : config.fog.density,
        layerOpacity: preset === 'dreamy' ? 0.32 : config.fog.layerOpacity,
      },
      postProcessing: {
        ...config.postProcessing,
        bloomStrength: theme === 'cyberpunk' ? 0.82 : config.postProcessing.bloomStrength,
        vignetteStrength: preset === 'noir' ? 0.48 : config.postProcessing.vignetteStrength,
      },
    }

    this.postProcessingController.setPostProcessing(this.config.postProcessing)

    return this.getConfig()
  }

  enhanceFog(fog: FogConfig): FogConfig {
    const config = this.getConfig()

    return {
      ...fog,
      density: fog.enabled ? Math.max(fog.density, config.fog.density) : 0,
      color: config.fog.color,
    }
  }

  enhanceLighting(lighting: LightingConfig): LightingConfig {
    return this.lightingMoodController.applyMood(lighting, this.getConfig().lightingMood)
  }

  enhanceParticle(particle: ParticleConfig): ParticleConfig {
    const config = this.getConfig()
    const weatherBoost = Math.max(config.weather.intensity, 0.1)

    return {
      ...particle,
      count: Math.min(Math.round(particle.count * weatherBoost), 2000),
      opacity: Math.min(particle.opacity * (0.86 + weatherBoost * 0.22), 1),
      wind: particle.wind + config.weather.windShift,
    }
  }

  getConfig(): CinematicAtmosphereConfig {
    if (!this.config) {
      throw new Error('CinematicAtmosphereManager is not initialized.')
    }

    return this.config
  }

  dispose(): void {
    this.config = null
    this.postProcessingController.dispose()
  }

  private createWeatherConfig(
    weather: EnvironmentWeatherType,
    config: CinematicAtmosphereConfig,
  ): CinematicAtmosphereConfig['weather'] {
    if (weather === 'clear') {
      return {
        ...config.weather,
        intensity: 0.16,
        exposure: 1.08,
        contrast: 1.18,
        saturation: 1.16,
        rainStreaks: false,
        windShift: 0.4,
        wetness: 0,
      }
    }

    if (weather === 'cloudy') {
      return {
        ...config.weather,
        intensity: 0.38,
        exposure: 0.86,
        contrast: 0.9,
        saturation: 0.82,
        rainStreaks: false,
        windShift: 1.2,
        wetness: 0.08,
      }
    }

    if (weather === 'rain') {
      return {
        ...config.weather,
        intensity: 0.86,
        exposure: 0.92,
        contrast: 1.08,
        saturation: 1.04,
        rainStreaks: true,
        windShift: 4.8,
        wetness: 0.72,
      }
    }

    return {
      ...config.weather,
      intensity: weather === 'storm' ? 1.15 : 0.72,
      exposure: 0.78,
      contrast: 0.86,
      saturation: 0.74,
      rainStreaks: weather === 'storm',
      windShift: weather === 'storm' ? 8.5 : 2.4,
      wetness: weather === 'storm' ? 0.86 : 0.16,
    }
  }
}
