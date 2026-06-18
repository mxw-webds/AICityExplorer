import type { Vector3Tuple } from 'three'

import type { WorldTheme } from '../../types/blueprint'

export type EnvironmentTimeOfDay = 'morning' | 'day' | 'evening' | 'night'

export type EnvironmentWeatherType = 'clear' | 'cloudy' | 'rain' | 'fog' | 'storm'

export type EnvironmentParticleType =
  | 'none'
  | 'rain'
  | 'fog'
  | 'dust'
  | 'spirit'
  | 'wind'
  | 'steam'
  | 'energy'

export type SkyMode = 'day' | 'night' | 'sunset' | 'future' | 'industrial'

export interface SkyConfig {
  mode: SkyMode
  topColor: string
  bottomColor: string
  starColor: string
  starCount: number
  sunColor: string
  sunPosition: Vector3Tuple
  moonColor: string
  moonPosition: Vector3Tuple
}

export interface LightingConfig {
  ambientColor: string
  ambientIntensity: number
  directionalColor: string
  directionalIntensity: number
  directionalPosition: Vector3Tuple
  hemisphereSkyColor: string
  hemisphereGroundColor: string
  hemisphereIntensity: number
}

export interface FogConfig {
  enabled: boolean
  color: string
  density: number
}

export interface VolumetricFogConfig {
  enabled: boolean
  color: string
  density: number
  layerCount: number
  layerOpacity: number
  verticalFalloff: number
  horizonBlend: number
  depthSoftness: number
}

export interface WeatherConfig {
  type: EnvironmentWeatherType
  cloudOpacity: number
  precipitationIntensity: number
}

export interface ParticleConfig {
  enabled: boolean
  type: EnvironmentParticleType
  count: number
  color: string
  size: number
  opacity: number
  speed: number
  wind: number
  verticalSpan: number
}

export interface CinematicWeatherConfig {
  intensity: number
  exposure: number
  contrast: number
  saturation: number
  rainStreaks: boolean
  windShift: number
  wetness: number
}

export interface PostProcessingConfig {
  bloomStrength: number
  bloomRadius: number
  vignetteStrength: number
  toneMappingExposure: number
  saturation: number
  contrast: number
}

export interface LightingMoodConfig {
  keyColor: string
  rimColor: string
  shadowContrast: number
  intensityCurve: [number, number, number, number]
  transitionSeconds: number
}

export interface CinematicAtmosphereConfig {
  preset: string
  fog: VolumetricFogConfig
  weather: CinematicWeatherConfig
  postProcessing: PostProcessingConfig
  lightingMood: LightingMoodConfig
}

export interface ThemeEnvironmentPack {
  theme: WorldTheme
  sky: SkyConfig
  lighting: LightingConfig
  fog: FogConfig
  weather: WeatherConfig
  particle: ParticleConfig
  time: EnvironmentTimeOfDay
  cinematic: CinematicAtmosphereConfig
}

export interface EnvironmentState {
  theme: WorldTheme
  time: EnvironmentTimeOfDay
  sky: SkyConfig
  lighting: LightingConfig
  fog: FogConfig
  weather: WeatherConfig
  particle: ParticleConfig
  cinematic: CinematicAtmosphereConfig
}

export interface EnvironmentDebugOptions {
  theme?: WorldTheme
  weather?: EnvironmentWeatherType
  time?: EnvironmentTimeOfDay
  fogEnabled?: boolean
  particleEnabled?: boolean
  atmospherePreset?: string
  fogDensity?: number
  bloomStrength?: number
  weatherIntensity?: number
}
