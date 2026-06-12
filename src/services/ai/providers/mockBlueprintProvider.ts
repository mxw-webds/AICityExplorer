import type { GenerateWorldRequest } from '../../../types/api'
import type { WorldBlueprint } from '../../../types/blueprint'
import type { AIProvider } from '../aiProvider'
import { getFallbackBlueprint } from '../fallbackBlueprints'

export class MockBlueprintProvider implements AIProvider {
  async generateWorld(request: GenerateWorldRequest): Promise<string | WorldBlueprint> {
    return JSON.stringify(getFallbackBlueprint(request.theme))
  }
}
