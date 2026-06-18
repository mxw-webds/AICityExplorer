import type { WorldTheme } from '../../types/blueprint'
import type { EnvironmentWeatherType } from '../environment'

export interface VisualPostProcessingConfig {
  bloomStrength: number
  bloomRadius: number
  bloomThreshold: number
  toneMappingExposure: number
  colorGrade: string
  vignetteStrength: number
}

export interface WetSurfaceConfig {
  enabled: boolean
  opacity: number
  roughness: number
  metalness: number
  reflectionIntensity: number
  puddleIntensity: number
  surfaceVariation: number
}

export interface NeonReflectionConfig {
  enabled: boolean
  maxCount: number
  intensity: number
  blurScale: number
  colors: readonly string[]
}

export interface WaterPuddleConfig {
  enabled: boolean
  maxCount: number
  intensity: number
  roughness: number
  metalness: number
  minDistance: number
}

export interface BillboardConfig {
  enabled: boolean
  maxCount: number
  texts: string[]
  color: string
}

export interface AtmosphereParticleConfig {
  enabled: boolean
  count: number
  color: string
  speed: number
}

export interface SkylineConfig {
  enabled: boolean
  count: number
  color: string
  opacity: number
  radius: number
  megaTowerEvery: number
}

export interface BeaconConfig {
  enabled: boolean
  maxCount: number
}

export interface PhotoModeConfig {
  active: boolean
  bloomBoost: number
  exposureBoost: number
  fogBoost: number
  reflectionBoost: number
}

export interface VisualPolishState {
  theme: WorldTheme
  weather: EnvironmentWeatherType
  postProcessing: VisualPostProcessingConfig
  wetSurface: WetSurfaceConfig
  billboard: BillboardConfig
  atmosphereParticle: AtmosphereParticleConfig
  skyline: SkylineConfig
  beacon: BeaconConfig
  neonReflection: NeonReflectionConfig
  waterPuddle: WaterPuddleConfig
  photoMode: PhotoModeConfig
}
