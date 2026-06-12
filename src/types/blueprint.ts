export type WorldSize = 'small' | 'medium' | 'large'

export type EnvironmentTime = 'day' | 'sunset' | 'night'

export type EnvironmentWeather = 'sunny' | 'cloudy' | 'rain' | 'snow'

export type WorldTheme = 'cyberpunk' | 'future_city' | 'seaside_town' | 'cultivation' | 'steampunk'

export type LandmarkRarity = 'common' | 'rare' | 'legendary'

export interface WorldBlueprint {
  version: string
  seed: number
  world: WorldConfig
  environment: EnvironmentConfig
  roads: RoadConfig
  buildings: BuildingConfig
  landmarks: LandmarkConfig[]
  discover: DiscoverConfig
}

export interface WorldConfig {
  name: string
  theme: WorldTheme
  description: string
  size: WorldSize
  chunkSize: number
}

export interface EnvironmentConfig {
  time: EnvironmentTime
  weather: EnvironmentWeather
  fog: boolean
  temperature: number
  skyStyle: string
}

export interface RoadConfig {
  density: number
  width: number
  complexity: number
}

export interface BuildingConfig {
  density: number
  style: string
  minHeight: number
  maxHeight: number
  colorPalette: string[]
}

export interface LandmarkConfig {
  id: string
  name: string
  type: string
  rarity: LandmarkRarity
  position?: {
    x: number
    z: number
  }
}

export interface DiscoverConfig {
  enabled: boolean
  eventRate: number
  hiddenLocations: number
}
