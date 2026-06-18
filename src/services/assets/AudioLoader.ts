import { AudioLoader as ThreeAudioLoader } from 'three'

import {
  AssetLoadError,
  type AssetLoader,
  type AudioAssetDefinition,
  type AudioLoadAdapter,
} from './types'

class ThreeAudioLoadAdapter implements AudioLoadAdapter {
  private readonly loader = new ThreeAudioLoader()

  load(path: string): Promise<AudioBuffer> {
    return this.loader.loadAsync(path)
  }
}

export class AudioLoader implements AssetLoader<AudioAssetDefinition, AudioBuffer> {
  private readonly adapter: AudioLoadAdapter

  constructor(adapter: AudioLoadAdapter = new ThreeAudioLoadAdapter()) {
    this.adapter = adapter
  }

  async load(definition: AudioAssetDefinition): Promise<AudioBuffer> {
    try {
      this.validateFormat(definition)

      return await this.adapter.load(definition.path)
    } catch (error) {
      console.error(`Audio asset load failed: ${definition.id}`, error)
      throw new AssetLoadError(definition.id, definition.path, error)
    }
  }

  private validateFormat(definition: AudioAssetDefinition): void {
    if (!definition.path.toLowerCase().endsWith(`.${definition.format}`)) {
      throw new Error(`Audio extension does not match format: ${definition.format}`)
    }
  }
}
