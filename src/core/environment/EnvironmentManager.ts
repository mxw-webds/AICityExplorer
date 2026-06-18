import type { WorldTheme } from '../../types/blueprint'
import { CinematicAtmosphereManager } from './CinematicAtmosphereManager'
import { FogSystem } from './FogSystem'
import { LightingSystem } from './LightingSystem'
import { ParticleSystem } from './ParticleSystem'
import { SkySystem } from './SkySystem'
import { THEME_ENVIRONMENT_PACKS } from './ThemeEnvironmentPack'
import { TimeSystem } from './TimeSystem'
import { WeatherSystem } from './WeatherSystem'
import type {
  EnvironmentDebugOptions,
  EnvironmentState,
  EnvironmentTimeOfDay,
  EnvironmentWeatherType,
  ParticleConfig,
  ThemeEnvironmentPack,
} from './types'

export class EnvironmentManager {
  private activeTheme: WorldTheme = 'cyberpunk'
  private initialized = false
  private state: EnvironmentState | null = null

  readonly skySystem = new SkySystem()
  readonly lightingSystem = new LightingSystem()
  readonly fogSystem = new FogSystem()
  readonly weatherSystem = new WeatherSystem()
  readonly particleSystem = new ParticleSystem()
  readonly timeSystem = new TimeSystem()
  readonly cinematicAtmosphereManager = new CinematicAtmosphereManager()

  initialize(theme: WorldTheme = 'cyberpunk'): EnvironmentState {
    this.initialized = true

    return this.applyTheme(theme)
  }

  update(delta: number): EnvironmentState {
    this.ensureInitialized()
    this.timeSystem.tick(delta)
    this.weatherSystem.update()
    this.skySystem.updateSky()
    this.lightingSystem.updateLighting()
    this.fogSystem.updateFog()
    this.particleSystem.update(delta)
    this.cinematicAtmosphereManager.update()

    return this.getState()
  }

  applyTheme(theme: WorldTheme): EnvironmentState {
    const pack = this.getPack(theme)

    this.activeTheme = theme
    this.skySystem.setSky(pack.sky)
    this.cinematicAtmosphereManager.applyTheme(pack.cinematic)
    this.lightingSystem.setLighting(
      this.cinematicAtmosphereManager.enhanceLighting(pack.lighting),
    )
    this.fogSystem.setFog(this.cinematicAtmosphereManager.enhanceFog(pack.fog))
    this.weatherSystem.setWeather(pack.weather)
    this.particleSystem.spawn(this.cinematicAtmosphereManager.enhanceParticle(pack.particle))
    this.timeSystem.setTime(pack.time)
    this.state = this.createState(theme)

    return this.state
  }

  applyDebugOptions(options: EnvironmentDebugOptions): EnvironmentState {
    if (options.theme) {
      this.applyTheme(options.theme)
    }

    if (options.time) {
      this.setTime(options.time)
    }

    if (options.weather) {
      this.setWeather(options.weather)
    }

    if (typeof options.fogEnabled === 'boolean') {
      this.fogSystem.setEnabled(options.fogEnabled)
    }

    if (typeof options.particleEnabled === 'boolean') {
      this.particleSystem.setEnabled(options.particleEnabled)
    }

    if (options.atmospherePreset) {
      this.cinematicAtmosphereManager.applyPreset(options.atmospherePreset, this.activeTheme)
    }

    if (typeof options.fogDensity === 'number') {
      this.cinematicAtmosphereManager.applyFogDensity(options.fogDensity)
      this.fogSystem.setFog(this.cinematicAtmosphereManager.enhanceFog(this.fogSystem.getFog()))
    }

    if (typeof options.bloomStrength === 'number') {
      this.cinematicAtmosphereManager.applyBloomStrength(options.bloomStrength)
    }

    if (typeof options.weatherIntensity === 'number') {
      this.cinematicAtmosphereManager.applyWeatherIntensity(options.weatherIntensity)
      this.particleSystem.spawn(
        this.cinematicAtmosphereManager.enhanceParticle(this.particleSystem.getParticle()),
      )
    }

    this.state = this.createState(this.activeTheme)

    return this.state
  }

  setTime(time: EnvironmentTimeOfDay): EnvironmentState {
    this.timeSystem.setTime(time)
    this.applyTimeVisuals(time)
    this.state = this.createState(this.activeTheme)

    return this.state
  }

  setWeather(weather: EnvironmentWeatherType): EnvironmentState {
    this.weatherSystem.setWeatherType(weather)
    this.cinematicAtmosphereManager.applyWeather(weather)
    this.particleSystem.spawn(
      this.cinematicAtmosphereManager.enhanceParticle(
        this.createParticleForWeather(weather, this.particleSystem.getParticle()),
      ),
    )
    this.state = this.createState(this.activeTheme)

    return this.state
  }

  getState(): EnvironmentState {
    this.ensureInitialized()

    if (!this.state) {
      throw new Error('EnvironmentManager has no state.')
    }

    return this.state
  }

  dispose(): void {
    this.skySystem.dispose()
    this.lightingSystem.dispose()
    this.fogSystem.dispose()
    this.particleSystem.clear()
    this.cinematicAtmosphereManager.dispose()
    this.initialized = false
    this.state = null
  }

  private createState(theme: WorldTheme): EnvironmentState {
    return {
      theme,
      time: this.timeSystem.getTime(),
      sky: this.skySystem.getSky(),
      lighting: this.lightingSystem.getLighting(),
      fog: this.fogSystem.getFog(),
      weather: this.weatherSystem.getWeather(),
      particle: this.particleSystem.getParticle(),
      cinematic: this.cinematicAtmosphereManager.getConfig(),
    }
  }

  private getPack(theme: WorldTheme): ThemeEnvironmentPack {
    return THEME_ENVIRONMENT_PACKS[theme] ?? THEME_ENVIRONMENT_PACKS.cyberpunk
  }

  private createParticleForWeather(
    weather: EnvironmentWeatherType,
    previous: ParticleConfig,
  ): ParticleConfig {
    if (weather === 'rain' || weather === 'storm') {
      return {
        ...this.createBaseParticle(previous),
        enabled: true,
        type: 'rain',
        count: weather === 'storm' ? 1000 : 760,
        color: '#bfe3ff',
        size: weather === 'storm' ? 0.34 : 0.28,
        speed: weather === 'storm' ? 42 : 30,
        wind: weather === 'storm' ? 9 : 4.8,
        opacity: 0.92,
        verticalSpan: 70,
      }
    }

    if (weather === 'fog') {
      return {
        ...this.createBaseParticle(previous),
        enabled: true,
        type: 'fog',
        count: 420,
        color: '#dbeafe',
        size: 0.52,
        speed: 1.2,
        wind: 1.6,
        opacity: 0.48,
        verticalSpan: 48,
      }
    }

    return {
      ...previous,
      enabled: false,
      type: 'none',
      count: 0,
      opacity: 0,
      speed: 0,
      wind: 0,
    }
  }

  private createBaseParticle(previous: ParticleConfig): ParticleConfig {
    return {
      ...previous,
      enabled: false,
      type: 'none',
      count: 0,
      opacity: 0,
      speed: 0,
      wind: 0,
    }
  }

  private applyTimeVisuals(time: EnvironmentTimeOfDay): void {
    const pack = this.getPack(this.activeTheme)
    const sky = pack.sky
    const lighting = pack.lighting

    if (time === 'morning') {
      this.skySystem.setSky({
        ...sky,
        mode: 'day',
        topColor: this.mixThemeSkyTop('#7fcfff'),
        bottomColor: '#ffd7a3',
        starCount: Math.min(sky.starCount, 12),
        sunPosition: [38, 42, -58],
        moonPosition: [-72, -22, -92],
      })
      this.lightingSystem.setLighting({
        ...this.cinematicAtmosphereManager.enhanceLighting(lighting),
        ambientIntensity: Math.max(lighting.ambientIntensity * 0.9, 0.5),
        directionalColor: '#ffd6a5',
        directionalIntensity: Math.max(lighting.directionalIntensity * 0.82, 0.9),
        directionalPosition: [26, 30, 18],
      })

      return
    }

    if (time === 'day') {
      this.skySystem.setSky({
        ...sky,
        mode: sky.mode === 'industrial' ? 'industrial' : 'day',
        topColor: this.mixThemeSkyTop('#75c7ff'),
        bottomColor: '#dff7ff',
        starCount: 0,
        sunPosition: [52, 72, -48],
        moonPosition: [-64, -34, -92],
      })
      this.lightingSystem.setLighting({
        ...this.cinematicAtmosphereManager.enhanceLighting(lighting),
        ambientIntensity: Math.max(lighting.ambientIntensity, 0.76),
        directionalColor: '#fff7d6',
        directionalIntensity: Math.max(lighting.directionalIntensity, 1.65),
        directionalPosition: [30, 46, 18],
      })

      return
    }

    if (time === 'evening') {
      this.skySystem.setSky({
        ...sky,
        mode: 'sunset',
        topColor: this.mixThemeSkyTop('#4d79b8'),
        bottomColor: '#f4a261',
        starCount: Math.max(Math.min(sky.starCount, 36), 18),
        sunPosition: [70, 22, -72],
        moonPosition: [-74, 18, -92],
      })
      this.lightingSystem.setLighting({
        ...this.cinematicAtmosphereManager.enhanceLighting(lighting),
        ambientIntensity: Math.max(lighting.ambientIntensity * 0.74, 0.42),
        directionalColor: '#f2a65a',
        directionalIntensity: Math.max(lighting.directionalIntensity * 0.68, 0.78),
        directionalPosition: [38, 24, 18],
      })

      return
    }

    this.skySystem.setSky({
      ...sky,
      mode: 'night',
      topColor: this.mixThemeSkyTop('#16245f'),
      bottomColor: '#070914',
      starCount: Math.max(sky.starCount, 120),
      sunPosition: [60, -24, -80],
      moonPosition: [-42, 58, -86],
    })
    this.lightingSystem.setLighting({
      ...this.cinematicAtmosphereManager.enhanceLighting(lighting),
      ambientIntensity: Math.max(lighting.ambientIntensity * 0.56, 0.32),
      directionalColor: '#b88cff',
      directionalIntensity: Math.max(lighting.directionalIntensity * 0.52, 0.62),
      directionalPosition: [18, 34, 22],
    })
  }

  private mixThemeSkyTop(fallback: string): string {
    if (this.activeTheme === 'cultivation') {
      return fallback === '#16245f' ? '#18364f' : '#bcebb7'
    }

    if (this.activeTheme === 'seaside_town') {
      return fallback === '#16245f' ? '#12304f' : '#64c7ff'
    }

    if (this.activeTheme === 'steampunk') {
      return fallback === '#16245f' ? '#3a2c25' : '#8a6748'
    }

    if (this.activeTheme === 'future_city') {
      return fallback === '#16245f' ? '#102a5c' : '#75c7ff'
    }

    return fallback
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('EnvironmentManager must be initialized before use.')
    }
  }
}
