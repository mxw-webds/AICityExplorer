import type { GenerateWorldRequest } from '../../types/api'
import type { AIProvider } from './aiProvider'
import { AIService } from './aiService'
import { AIServiceError } from './errors'
import { getFallbackBlueprint } from './fallbackBlueprints'

class StaticProvider implements AIProvider {
  private readonly value: string

  constructor(value: string) {
    this.value = value
  }

  async generateWorld(): Promise<string> {
    return this.value
  }
}

class FailingProvider implements AIProvider {
  async generateWorld(): Promise<string> {
    throw new AIServiceError('AI_GENERATE_FAILED', 'Self test failure.')
  }
}

const request: GenerateWorldRequest = {
  prompt: '雨夜赛博东京',
  theme: 'cyberpunk',
  seed: 123456,
}

async function runSelfTest(): Promise<void> {
  const validResponse = await new AIService(
    new StaticProvider(JSON.stringify(getFallbackBlueprint('cyberpunk'))),
  ).generateWorld(request)

  if (!validResponse.success || validResponse.data?.world.theme !== 'cyberpunk') {
    throw new Error('Valid blueprint self test failed.')
  }

  const fallbackResponse = await new AIService(new FailingProvider()).generateWorld(request)

  if (!fallbackResponse.success || fallbackResponse.error !== 'AI_GENERATE_FAILED') {
    throw new Error('Fallback blueprint self test failed.')
  }
}

await runSelfTest()
