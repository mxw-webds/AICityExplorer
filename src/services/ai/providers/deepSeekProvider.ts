import type { GenerateWorldRequest } from '../../../types/api'
import type { WorldBlueprint } from '../../../types/blueprint'
import type { AIProvider } from '../aiProvider'
import { AIServiceError } from '../errors'
import { buildWorldBlueprintPrompt, WORLD_BLUEPRINT_SYSTEM_PROMPT } from '../promptTemplate'

interface DeepSeekProviderOptions {
  apiKey: string
  baseUrl?: string
  model?: string
  timeoutMs?: number
}

interface DeepSeekMessage {
  role: 'system' | 'user'
  content: string
}

interface DeepSeekResponse {
  choices?: Array<{
    message?: {
      content?: string
    }
  }>
}

export class DeepSeekProvider implements AIProvider {
  private readonly apiKey: string

  private readonly baseUrl: string

  private readonly model: string

  private readonly timeoutMs: number

  constructor(options: DeepSeekProviderOptions) {
    this.apiKey = options.apiKey
    this.baseUrl = options.baseUrl ?? 'https://api.deepseek.com'
    this.model = options.model ?? 'deepseek-chat'
    this.timeoutMs = options.timeoutMs ?? 20000
  }

  async generateWorld(request: GenerateWorldRequest): Promise<string | WorldBlueprint> {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: this.createMessages(request),
          response_format: { type: 'json_object' },
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new AIServiceError('NETWORK_ERROR', `DeepSeek request failed: ${response.status}.`)
      }

      const data = (await response.json()) as DeepSeekResponse
      const content = data.choices?.[0]?.message?.content

      if (!content) {
        throw new AIServiceError('AI_GENERATE_FAILED', 'DeepSeek returned empty content.')
      }

      return content
    } catch (error) {
      if (error instanceof AIServiceError) {
        throw error
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new AIServiceError('AI_TIMEOUT', 'DeepSeek request timed out.')
      }

      throw new AIServiceError('UNKNOWN_ERROR', 'DeepSeek request failed.')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  private createMessages(request: GenerateWorldRequest): DeepSeekMessage[] {
    return [
      {
        role: 'system',
        content: WORLD_BLUEPRINT_SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: buildWorldBlueprintPrompt(request),
      },
    ]
  }
}
