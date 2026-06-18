import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import {
  AssetLoadError,
  type AssetLoader,
  type LoadedModelAsset,
  type ModelAssetDefinition,
  type ModelLoadAdapter,
} from './types'

class ThreeModelLoadAdapter implements ModelLoadAdapter {
  private readonly loader = new GLTFLoader()

  async load(path: string): Promise<LoadedModelAsset> {
    const gltf = await this.loader.loadAsync(path)

    return {
      scene: gltf.scene,
      scenes: gltf.scenes,
      animations: gltf.animations,
      cameras: gltf.cameras,
      asset: gltf.asset,
      parser: gltf.parser,
      userData: gltf.userData,
    }
  }
}

export class ModelLoader implements AssetLoader<ModelAssetDefinition, LoadedModelAsset> {
  private readonly adapter: ModelLoadAdapter

  constructor(adapter: ModelLoadAdapter = new ThreeModelLoadAdapter()) {
    this.adapter = adapter
  }

  async load(definition: ModelAssetDefinition): Promise<LoadedModelAsset> {
    try {
      this.validateFormat(definition)

      return await this.adapter.load(definition.path)
    } catch (error) {
      console.error(`Model asset load failed: ${definition.id}`, error)
      throw new AssetLoadError(definition.id, definition.path, error)
    }
  }

  private validateFormat(definition: ModelAssetDefinition): void {
    if (!definition.path.toLowerCase().endsWith(`.${definition.format}`)) {
      throw new Error(`Model extension does not match format: ${definition.format}`)
    }
  }
}
