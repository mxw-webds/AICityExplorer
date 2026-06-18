import type { WorldBlueprint, WorldTheme } from '../types/blueprint'
import {
  WORLD_SHARE_VERSION,
  type ShareDecodeFailureReason,
  type ShareDecodeResult,
  type WorldShareData,
} from '../types/share'
import { SHARE_CODE_PREFIX } from './ShareEncoder'

const SUPPORTED_MAJOR_VERSION = getMajorVersion(WORLD_SHARE_VERSION)

export class ShareDecoder {
  decode(code: string): ShareDecodeResult {
    try {
      const normalizedCode = code.trim()

      if (!normalizedCode.startsWith(`${SHARE_CODE_PREFIX}:`)) {
        return this.fail('invalid')
      }

      const payload = normalizedCode.slice(SHARE_CODE_PREFIX.length + 1)
      const data = this.parseShareData(this.fromBase64Url(payload))

      if (getMajorVersion(data.version) > SUPPORTED_MAJOR_VERSION) {
        return this.fail('incompatible')
      }

      return {
        ok: true,
        data,
      }
    } catch (error) {
      console.error('Failed to decode world share code.', error)
      return this.fail('invalid')
    }
  }

  private fail(reason: ShareDecodeFailureReason): ShareDecodeResult {
    return {
      ok: false,
      reason,
    }
  }

  private fromBase64Url(value: string): string {
    const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))

    return new TextDecoder().decode(bytes)
  }

  private parseShareData(value: string): WorldShareData {
    const parsed: unknown = JSON.parse(value)

    if (!isWorldShareData(parsed)) {
      throw new Error('Invalid WorldShareData payload.')
    }

    return parsed
  }
}

function isWorldShareData(value: unknown): value is WorldShareData {
  if (!isRecord(value) || !isWorldBlueprint(value.blueprint)) {
    return false
  }

  return (
    typeof value.version === 'string' &&
    typeof value.worldName === 'string' &&
    isWorldTheme(value.theme) &&
    typeof value.seed === 'number' &&
    typeof value.createdAt === 'number'
  )
}

function isWorldBlueprint(value: unknown): value is WorldBlueprint {
  if (!isRecord(value) || !isRecord(value.world)) {
    return false
  }

  return (
    typeof value.version === 'string' &&
    typeof value.seed === 'number' &&
    typeof value.world.name === 'string' &&
    isWorldTheme(value.world.theme) &&
    isRecord(value.environment) &&
    isRecord(value.roads) &&
    isRecord(value.buildings) &&
    Array.isArray(value.landmarks) &&
    isRecord(value.discover)
  )
}

function isWorldTheme(value: unknown): value is WorldTheme {
  return (
    value === 'cyberpunk' ||
    value === 'future_city' ||
    value === 'seaside_town' ||
    value === 'cultivation' ||
    value === 'steampunk'
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getMajorVersion(version: string): number {
  const [major] = version.split('.')
  const value = Number(major)

  return Number.isFinite(value) ? value : 0
}
