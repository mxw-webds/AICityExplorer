import type {
  DiscoverConfig,
  EnvironmentConfig,
  LandmarkConfig,
  WorldBlueprint,
  WorldConfig,
} from '../../types/blueprint'
import { WORLD_THEMES } from '../../constants/themes'
import { AIServiceError } from './errors'

const WORLD_SIZES = ['small', 'medium', 'large'] as const
const ENVIRONMENT_TIMES = ['day', 'sunset', 'night'] as const
const ENVIRONMENT_WEATHERS = ['sunny', 'cloudy', 'rain', 'snow'] as const
const LANDMARK_RARITIES = ['common', 'rare', 'legendary'] as const

export function validateWorldBlueprint(value: unknown): WorldBlueprint {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  const blueprint = value
  validateTopLevel(blueprint)
  validateWorld(blueprint.world)
  validateEnvironment(blueprint.environment)
  validateRoads(blueprint.roads)
  validateBuildings(blueprint.buildings)
  validateLandmarks(blueprint.landmarks)
  validateDiscover(blueprint.discover)

  return blueprint as unknown as WorldBlueprint
}

function validateTopLevel(
  value: Record<string, unknown>,
): asserts value is Record<keyof WorldBlueprint, unknown> {
  if (
    typeof value.version !== 'string' ||
    !Number.isInteger(value.seed) ||
    !isRecord(value.world) ||
    !isRecord(value.environment) ||
    !isRecord(value.roads) ||
    !isRecord(value.buildings) ||
    !Array.isArray(value.landmarks) ||
    !isRecord(value.discover)
  ) {
    throwInvalidBlueprint()
  }
}

function validateWorld(value: unknown): asserts value is WorldConfig {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (
    typeof value.name !== 'string' ||
    !isAllowed(WORLD_THEMES, value.theme) ||
    typeof value.description !== 'string' ||
    !isAllowed(WORLD_SIZES, value.size) ||
    !isPositiveNumber(value.chunkSize)
  ) {
    throwInvalidBlueprint()
  }
}

function validateEnvironment(value: unknown): asserts value is EnvironmentConfig {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (
    !isAllowed(ENVIRONMENT_TIMES, value.time) ||
    !isAllowed(ENVIRONMENT_WEATHERS, value.weather) ||
    typeof value.fog !== 'boolean' ||
    typeof value.temperature !== 'number' ||
    typeof value.skyStyle !== 'string'
  ) {
    throwInvalidBlueprint()
  }
}

function validateRoads(value: unknown): void {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (!isRatio(value.density) || !isInRange(value.width, 1, 10) || !isRatio(value.complexity)) {
    throwInvalidBlueprint()
  }
}

function validateBuildings(value: unknown): void {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (
    !isRatio(value.density) ||
    typeof value.style !== 'string' ||
    typeof value.minHeight !== 'number' ||
    typeof value.maxHeight !== 'number' ||
    value.minHeight > value.maxHeight ||
    !isStringArray(value.colorPalette)
  ) {
    throwInvalidBlueprint()
  }
}

function validateLandmarks(value: unknown): asserts value is LandmarkConfig[] {
  if (!Array.isArray(value) || value.length > 5) {
    throwInvalidBlueprint()
  }

  value.forEach(validateLandmark)
}

function validateLandmark(value: unknown): void {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.type !== 'string' ||
    !isAllowed(LANDMARK_RARITIES, value.rarity)
  ) {
    throwInvalidBlueprint()
  }

  if (value.position !== undefined) {
    validatePosition(value.position)
  }
}

function validateDiscover(value: unknown): asserts value is DiscoverConfig {
  if (!isRecord(value)) {
    throwInvalidBlueprint()
  }

  if (
    typeof value.enabled !== 'boolean' ||
    !isRatio(value.eventRate) ||
    !isNonNegativeInteger(value.hiddenLocations)
  ) {
    throwInvalidBlueprint()
  }
}

function validatePosition(value: unknown): void {
  if (!isRecord(value) || typeof value.x !== 'number' || typeof value.z !== 'number') {
    throwInvalidBlueprint()
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isAllowed<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return typeof value === 'string' && values.includes(value)
}

function isPositiveNumber(value: unknown): boolean {
  return typeof value === 'number' && value > 0
}

function isRatio(value: unknown): boolean {
  return isInRange(value, 0, 1)
}

function isNonNegativeInteger(value: unknown): boolean {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0
}

function isInRange(value: unknown, min: number, max: number): boolean {
  return typeof value === 'number' && value >= min && value <= max
}

function throwInvalidBlueprint(): never {
  throw new AIServiceError('INVALID_BLUEPRINT', 'AI returned an invalid WorldBlueprint.')
}
