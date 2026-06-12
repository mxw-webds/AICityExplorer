import type { EnvironmentTime, EnvironmentWeather, LandmarkRarity, WorldTheme } from './blueprint'
import type { DiscoveryPoint, GeneratedDiscoverEvent } from './discover'

export interface GeneratorContext {
  seed: number
  chunkId: string
}

export interface GeneratedWorld {
  seed: number
  chunkId: string
  theme: WorldTheme
  roads: GeneratedRoad[]
  buildings: GeneratedBuilding[]
  landmarks: GeneratedLandmark[]
  discoveries: DiscoveryPoint[]
  events: GeneratedDiscoverEvent[]
  environment: GeneratedEnvironment
}

export interface GeneratedRoad {
  id: string
  chunkId: string
  seed: number
  position: Vector2Data
  length: number
  width: number
  rotationY: number
  type: 'main' | 'secondary' | 'path'
}

export interface GeneratedBuilding {
  id: string
  chunkId: string
  seed: number
  position: Vector2Data
  size: Vector3Data
  color: string
  accentColor: string
  facade: BuildingFacade
  type: 'residential' | 'office' | 'shop' | 'factory' | 'temple' | 'tower'
}

export interface BuildingFacade {
  floorCount: number
  windowColumns: number
  roofStyle: 'flat' | 'antenna' | 'crown'
  hasNeonStripe: boolean
}

export interface GeneratedLandmark {
  id: string
  chunkId: string
  seed: number
  name: string
  position: Vector2Data
  size: Vector3Data
  color: string
  accentColor: string
  rarity: LandmarkRarity
  area: LandmarkArea
  trigger: LandmarkTrigger
  event: LandmarkEvent
}

export interface LandmarkArea {
  id: string
  radius: number
  position: Vector2Data
}

export interface LandmarkTrigger {
  id: string
  type: 'enter_area'
  radius: number
}

export interface LandmarkEvent {
  id: string
  title: string
  description: string
  reward: number
}

export interface GeneratedEnvironment {
  time: EnvironmentTime
  weather: EnvironmentWeather
  fog: boolean
  fogColor: string
  skyTopColor: string
  skyBottomColor: string
  groundColor: string
  lightIntensity: number
}

export interface Vector2Data {
  x: number
  z: number
}

export interface Vector3Data {
  x: number
  y: number
  z: number
}
