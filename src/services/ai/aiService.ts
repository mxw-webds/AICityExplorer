import type { GenerateWorldRequest, GenerateWorldResponse } from '../../types/api'
import type { WorldBlueprint } from '../../types/blueprint'
import type { AIProvider } from './aiProvider'
import { validateWorldBlueprint } from './blueprintValidator'
import { AIServiceError } from './errors'
import { getFallbackBlueprint } from './fallbackBlueprints'
import { parseJsonObject } from './jsonParser'

const MAX_RETRY_COUNT = 3

export class AIService {
  private readonly provider: AIProvider

  constructor(provider: AIProvider) {
    this.provider = provider
  }

  async generateWorld(request: GenerateWorldRequest): Promise<GenerateWorldResponse> {
    try {
      const data = await this.generateWithRetry(request)

      return {
        success: true,
        data,
      }
    } catch (error) {
      const code = error instanceof AIServiceError ? error.code : 'UNKNOWN_ERROR'

      return {
        success: true,
        data: getFallbackBlueprint(request.theme),
        error: code,
      }
    }
  }

  private async generateWithRetry(request: GenerateWorldRequest): Promise<WorldBlueprint> {
    let lastError: AIServiceError | null = null

    for (let attempt = 1; attempt <= MAX_RETRY_COUNT; attempt += 1) {
      try {
        const result = await this.provider.generateWorld(request)
        const parsed = typeof result === 'string' ? parseJsonObject(result) : result

        return validateWorldBlueprint(parsed)
      } catch (error) {
        lastError = this.normalizeError(error)
      }
    }

    throw lastError ?? new AIServiceError('UNKNOWN_ERROR', 'AI generation failed.')
  }

  private normalizeError(error: unknown): AIServiceError {
    if (error instanceof AIServiceError) {
      return error
    }

    return new AIServiceError('UNKNOWN_ERROR', 'AI generation failed.')
  }
}
