import { AIServiceError } from './errors'

export function parseJsonObject(value: string): unknown {
  const text = stripCodeFence(value).trim()

  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new AIServiceError('INVALID_JSON', 'AI returned invalid JSON.')
  }
}

function stripCodeFence(value: string): string {
  const fencePattern = /^```(?:json)?\s*([\s\S]*?)\s*```$/i
  const match = value.trim().match(fencePattern)

  if (!match) {
    return value
  }

  return match[1] ?? value
}
