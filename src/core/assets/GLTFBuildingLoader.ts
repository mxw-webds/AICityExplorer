import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Object3D } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

import type { BuildingDefinition } from './BuildingRegistry'

export interface LoadedGltfBuilding {
  definition: BuildingDefinition
  source: Object3D
  createInstance(): Object3D
}

export class GLTFBuildingLoader {
  private readonly loader = new GLTFLoader()
  private readonly cache = new Map<string, Promise<LoadedGltfBuilding>>()

  loadBuilding(definition: BuildingDefinition): Promise<LoadedGltfBuilding> {
    const cached = this.cache.get(definition.id)

    if (cached) {
      return cached
    }

    const promise = this.loadDefinition(definition)

    this.cache.set(definition.id, promise)

    return promise
  }

  async preload(definitions: readonly BuildingDefinition[]): Promise<void> {
    await Promise.all(definitions.map((definition) => this.loadBuilding(definition)))
  }

  dispose(): void {
    this.cache.clear()
  }

  getLoadedIds(): string[] {
    return [...this.cache.keys()]
  }

  private async loadDefinition(definition: BuildingDefinition): Promise<LoadedGltfBuilding> {
    if (!definition.modelPath) {
      throw new Error(`GLTF building modelPath missing: ${definition.id}`)
    }

    try {
      const gltf = await this.loader.loadAsync(definition.modelPath)
      const source = this.prepareScene(gltf, definition)

      return {
        definition,
        source,
        createInstance: () => source.clone(true),
      }
    } catch (error) {
      console.error(`GLTF building load failed: ${definition.id}`, error)
      throw error
    }
  }

  private prepareScene(gltf: GLTF, definition: BuildingDefinition): Object3D {
    const scene = gltf.scene

    scene.name = definition.id
    scene.userData = {
      ...scene.userData,
      gltfBuildingId: definition.id,
      gltfBuildingTheme: definition.theme,
    }

    return scene
  }
}

export const gltfBuildingLoader = new GLTFBuildingLoader()
