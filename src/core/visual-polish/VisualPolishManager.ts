import type { WorldTheme } from '../../types/blueprint'
import type { EnvironmentWeatherType } from '../environment'
import { AtmosphereParticleSystem } from './AtmosphereParticleSystem'
import { BillboardSystem } from './BillboardSystem'
import { EventBeaconSystem } from './EventBeaconSystem'
import { NeonReflectionSystem } from './NeonReflectionSystem'
import { PhotoModeSystem } from './PhotoModeSystem'
import { PostProcessingSystem } from './PostProcessingSystem'
import { SkylineSystem } from './SkylineSystem'
import type { VisualPolishState } from './types'
import { WaterPuddleSystem } from './WaterPuddleSystem'
import { WetSurfaceSystem } from './WetSurfaceSystem'

export class VisualPolishManager {
  private state: VisualPolishState | null = null
  private elapsed = 0

  readonly postProcessingSystem = new PostProcessingSystem()
  readonly wetSurfaceSystem = new WetSurfaceSystem()
  readonly billboardSystem = new BillboardSystem()
  readonly skylineSystem = new SkylineSystem()
  readonly eventBeaconSystem = new EventBeaconSystem()
  readonly neonReflectionSystem = new NeonReflectionSystem()
  readonly photoModeSystem = new PhotoModeSystem()
  readonly atmosphereParticleSystem = new AtmosphereParticleSystem()
  readonly waterPuddleSystem = new WaterPuddleSystem()

  initialize(theme: WorldTheme, weather: EnvironmentWeatherType): VisualPolishState {
    this.state = this.createState(theme, weather)

    return this.state
  }

  update(delta: number): VisualPolishState {
    this.elapsed += delta

    return this.getState()
  }

  applyTheme(theme: WorldTheme): VisualPolishState {
    const weather = this.getState().weather

    this.state = this.createState(theme, weather)

    return this.state
  }

  applyWeather(weather: EnvironmentWeatherType): VisualPolishState {
    const theme = this.getState().theme

    this.state = this.createState(theme, weather)

    return this.state
  }

  enterPhotoMode(): VisualPolishState {
    const state = this.getState()

    this.state = {
      ...state,
      photoMode: this.photoModeSystem.enterPhotoMode(),
    }

    return this.applyPhotoBoost()
  }

  exitPhotoMode(): VisualPolishState {
    const state = this.getState()

    this.state = {
      ...state,
      photoMode: this.photoModeSystem.exitPhotoMode(),
    }

    return this.applyPhotoBoost()
  }

  getState(): VisualPolishState {
    if (!this.state) {
      throw new Error('VisualPolishManager is not initialized.')
    }

    return this.state
  }

  dispose(): void {
    this.state = null
    this.elapsed = 0
  }

  private createState(theme: WorldTheme, weather: EnvironmentWeatherType): VisualPolishState {
    return {
      theme,
      weather,
      postProcessing: this.postProcessingSystem.createConfig(theme),
      wetSurface: this.wetSurfaceSystem.createConfig(weather),
      billboard: this.billboardSystem.createConfig(theme),
      atmosphereParticle: this.atmosphereParticleSystem.createConfig(theme),
      skyline: this.skylineSystem.createConfig(theme),
      beacon: this.eventBeaconSystem.createConfig(),
      neonReflection: this.neonReflectionSystem.createConfig(theme),
      waterPuddle: this.waterPuddleSystem.createConfig(theme, weather),
      photoMode: this.photoModeSystem.getConfig(),
    }
  }

  private applyPhotoBoost(): VisualPolishState {
    const state = this.getState()
    const basePostProcessing = this.postProcessingSystem.createConfig(state.theme)
    const baseWetSurface = this.wetSurfaceSystem.createConfig(state.weather)
    const baseNeonReflection = this.neonReflectionSystem.createConfig(state.theme)
    const baseWaterPuddle = this.waterPuddleSystem.createConfig(state.theme, state.weather)

    this.state = {
      ...state,
      postProcessing: {
        ...basePostProcessing,
        bloomStrength: basePostProcessing.bloomStrength * (1 + state.photoMode.bloomBoost),
        toneMappingExposure:
          basePostProcessing.toneMappingExposure * (1 + state.photoMode.exposureBoost),
      },
      wetSurface: {
        ...baseWetSurface,
        reflectionIntensity:
          baseWetSurface.reflectionIntensity * (1 + state.photoMode.reflectionBoost),
        puddleIntensity:
          baseWetSurface.puddleIntensity * (1 + state.photoMode.reflectionBoost),
      },
      neonReflection: {
        ...baseNeonReflection,
        intensity: baseNeonReflection.intensity * (1 + state.photoMode.reflectionBoost),
      },
      waterPuddle: {
        ...baseWaterPuddle,
        intensity: baseWaterPuddle.intensity * (1 + state.photoMode.reflectionBoost),
      },
    }

    return this.state
  }
}
