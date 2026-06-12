import type { WorldBlueprint } from '../../../types/blueprint'
import type { GeneratedWorld, GeneratorContext } from '../../../types/generatedWorld'

export interface GeneratorInput {
  blueprint: WorldBlueprint
  context: GeneratorContext
}

export interface WorldGeneratorContract {
  generate(input: GeneratorInput): GeneratedWorld
}
