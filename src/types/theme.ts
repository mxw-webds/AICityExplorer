import type { EnvironmentConfig, WorldTheme } from './blueprint'
import type { GeneratedBuilding, GeneratedLandmark } from './generatedWorld'

export interface ThemeConfig {
  id: WorldTheme
  name: string
  description: string
  keywords: string[]
  colors: ThemeColors
  environment: ThemeEnvironment
  buildings: BuildingTheme
  landmarks: LandmarkThemeItem[]
  discoverEvents: DiscoverThemeItem[]
  audio: string[]
}

export interface ThemeColors {
  primary: string
  secondary: string
  background: string
  surface: string
  accent: string
}

export interface ThemeEnvironment {
  defaults: EnvironmentConfig
  skyTopColor: string
  skyBottomColor: string
  groundColor: string
  fogColor: string
}

export interface BuildingTheme {
  style: string
  types: GeneratedBuilding['type'][]
  colorPalette: string[]
  bodyMixTarget: string
}

export interface LandmarkThemeItem {
  name: string
  rarity: GeneratedLandmark['rarity']
}

export interface DiscoverThemeItem {
  id: string
  title: string
  rarity: 'common' | 'rare' | 'legendary'
  reward: number
}
