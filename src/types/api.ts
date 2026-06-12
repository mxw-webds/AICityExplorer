import type { WorldBlueprint, WorldTheme } from './blueprint'

export interface GenerateWorldRequest {
  prompt: string
  theme?: WorldTheme
  seed?: number
}

export interface GenerateWorldResponse {
  success: boolean
  data?: WorldBlueprint
  error?: AIErrorCode
}

export type AIErrorCode =
  | 'AI_GENERATE_FAILED'
  | 'AI_TIMEOUT'
  | 'INVALID_JSON'
  | 'INVALID_BLUEPRINT'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'
