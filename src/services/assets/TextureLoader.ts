import { TextureLoader as ThreeTextureLoader } from 'three'
import type { Texture } from 'three'

import {
  AssetLoadError,
  type AssetLoader,
  type TextureAssetDefinition,
  type TextureLoadAdapter,
} from './types'

class ThreeTextureLoadAdapter implements TextureLoadAdapter {
  private readonly loader = new ThreeTextureLoader()

  load(path: string): Promise<Texture> {
    return this.loader.loadAsync(path)
  }
}

export class TextureLoader implements AssetLoader<TextureAssetDefinition, Texture> {
  private readonly adapter: TextureLoadAdapter

  constructor(adapter: TextureLoadAdapter = new ThreeTextureLoadAdapter()) {
    this.adapter = adapter
  }

  async load(definition: TextureAssetDefinition): Promise<Texture> {
    try {
      this.validateFormat(definition)

      return await this.adapter.load(definition.path)
    } catch (error) {
      console.error(`Texture asset load failed: ${definition.id}`, error)
      throw new AssetLoadError(definition.id, definition.path, error)
    }
  }

  private validateFormat(definition: TextureAssetDefinition): void {
    if (!definition.path.toLowerCase().endsWith(`.${definition.format}`)) {
      throw new Error(`Texture extension does not match format: ${definition.format}`)
    }
  }
}
