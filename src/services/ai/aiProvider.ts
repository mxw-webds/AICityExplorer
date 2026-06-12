import type { GenerateWorldRequest } from '../../types/api'
import type { WorldBlueprint } from '../../types/blueprint'

export interface AIProvider {
  generateWorld(request: GenerateWorldRequest): Promise<string | WorldBlueprint>
}
