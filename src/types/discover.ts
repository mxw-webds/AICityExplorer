import type { LandmarkRarity, WorldTheme } from './blueprint'
import type { Vector2Data } from './generatedWorld'

export type DiscoveryKind = 'hidden_place' | 'rare_building' | 'landmark_area' | 'discover_event'

export type DiscoveryRarity = 'hidden' | 'rare' | LandmarkRarity

export type DiscoverEventRarity = 'common' | 'rare' | 'legendary'

export type DiscoverEventTriggerType = 'enter_area' | 'reach_landmark' | 'random_chance'

export type DiscoverEventStatus = 'available' | 'discovered' | 'completed'

export interface DiscoverReward {
  xp: number
}

export interface DiscoverEvent {
  id: string
  title: string
  description: string
  rarity: DiscoverEventRarity
  theme: WorldTheme
  trigger: DiscoverEventTriggerType
  reward: DiscoverReward
}

export interface GeneratedDiscoverEvent extends DiscoverEvent {
  templateId: string
  chunkId: string
  seed: number
  position: Vector2Data
  radius: number
  sourceId?: string
}

export interface DiscoveryPoint {
  id: string
  chunkId: string
  seed: number
  name: string
  description: string
  kind: DiscoveryKind
  rarity: DiscoveryRarity
  position: Vector2Data
  radius: number
  sourceId?: string
}

export interface DiscoveryLogEntry {
  id: string
  discoveryId: string
  eventId?: string
  chunkId: string
  name: string
  description: string
  kind: DiscoveryKind
  rarity: DiscoveryRarity
  discoveredAt: number
  completedAt?: number
  rewardXp?: number
}

export interface DiscoveryUpdateResult {
  log: DiscoveryLogEntry[]
  newEntries: DiscoveryLogEntry[]
  discoveredIds: string[]
  discoveredEventIds: string[]
  completedEventIds: string[]
  firstDiscoveredAt: Record<string, number>
  totalXp: number
}

export interface DiscoverStateSnapshot {
  log: DiscoveryLogEntry[]
  discoveredIds: string[]
  discoveredEventIds: string[]
  completedEventIds: string[]
  firstDiscoveredAt: Record<string, number>
  totalXp: number
}
