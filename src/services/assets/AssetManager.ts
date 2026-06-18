import type { Texture } from 'three'

import { AssetRegistry } from './AssetRegistry'
import { AudioLoader } from './AudioLoader'
import { ModelLoader } from './ModelLoader'
import { TextureLoader } from './TextureLoader'
import { THEME_ASSET_PACKS } from './themeAssetPacks'
import type {
  AssetDefinition,
  AssetPreloadTarget,
  LoadedAsset,
  LoadedModelAsset,
  ThemeAssetPack,
} from './types'
import { AssetNotFoundError } from './types'

export interface AssetManagerLoaders {
  model: ModelLoader
  texture: TextureLoader
  audio: AudioLoader
}

export class AssetManager {
  private readonly registry: AssetRegistry
  private readonly loaders: AssetManagerLoaders
  private readonly cache = new Map<string, Promise<LoadedAsset>>()
  private readonly themePacks = new Map(Object.entries(THEME_ASSET_PACKS))

  constructor(registry = new AssetRegistry(), loaders?: Partial<AssetManagerLoaders>) {
    this.registry = registry
    this.loaders = {
      model: loaders?.model ?? new ModelLoader(),
      texture: loaders?.texture ?? new TextureLoader(),
      audio: loaders?.audio ?? new AudioLoader(),
    }
  }

  register(asset: AssetDefinition | readonly AssetDefinition[] | ThemeAssetPack): void {
    if (this.isThemeAssetPack(asset)) {
      this.themePacks.set(asset.theme, asset)
      this.registry.register(asset.assets)
      return
    }

    this.registry.register(asset)
  }

  async load(assetId: string): Promise<LoadedAsset> {
    if (this.cache.has(assetId)) {
      return this.getCachedAsset(assetId)
    }

    const definition = this.registry.get(assetId)
    const promise = this.loadByDefinition(definition)

    this.cache.set(assetId, promise)

    return promise
  }

  async preload(target?: AssetPreloadTarget): Promise<void> {
    const definitions = this.getPreloadDefinitions(target)

    await Promise.all(definitions.map((definition) => this.load(definition.id)))
  }

  async preloadTheme(theme: ThemeAssetPack['theme']): Promise<void> {
    const pack = this.themePacks.get(theme)

    if (!pack) {
      throw new AssetNotFoundError(`theme-pack:${theme}`)
    }

    if (pack.assets.length > 0) {
      this.registerMissingPackAssets(pack)
    }

    await this.preload({
      ids: pack.preloadIds,
    })
  }

  async getModel(assetId: string): Promise<LoadedModelAsset> {
    const definition = this.registry.get(assetId)

    if (definition.type !== 'model') {
      throw new AssetNotFoundError(assetId)
    }

    return (await this.load(assetId)) as LoadedModelAsset
  }

  async getTexture(assetId: string): Promise<Texture> {
    const definition = this.registry.get(assetId)

    if (definition.type !== 'texture') {
      throw new AssetNotFoundError(assetId)
    }

    return (await this.load(assetId)) as Texture
  }

  async getAudio(assetId: string): Promise<AudioBuffer> {
    const definition = this.registry.get(assetId)

    if (definition.type !== 'audio') {
      throw new AssetNotFoundError(assetId)
    }

    return (await this.load(assetId)) as AudioBuffer
  }

  dispose(assetId?: string): void {
    if (assetId) {
      this.cache.delete(assetId)
      return
    }

    this.cache.clear()
  }

  getRegistry(): AssetRegistry {
    return this.registry
  }

  getCachedIds(): string[] {
    return [...this.cache.keys()]
  }

  private getCachedAsset(assetId: string): Promise<LoadedAsset> {
    const asset = this.cache.get(assetId)

    if (!asset) {
      throw new AssetNotFoundError(assetId)
    }

    return asset
  }

  private loadByDefinition(definition: AssetDefinition): Promise<LoadedAsset> {
    if (definition.type === 'model') {
      return this.loaders.model.load(definition)
    }

    if (definition.type === 'texture') {
      return this.loaders.texture.load(definition)
    }

    return this.loaders.audio.load(definition)
  }

  private getPreloadDefinitions(target?: AssetPreloadTarget): AssetDefinition[] {
    if (!target) {
      return this.registry.getPreloadAssets()
    }

    if ('theme' in target) {
      return this.registry.getByTheme(target.theme)
    }

    return target.ids.map((assetId) => this.registry.get(assetId))
  }

  private registerMissingPackAssets(pack: ThemeAssetPack): void {
    this.registry.register(pack.assets.filter((asset) => !this.registry.has(asset.id)))
  }

  private isThemeAssetPack(value: unknown): value is ThemeAssetPack {
    return (
      typeof value === 'object' &&
      value !== null &&
      'theme' in value &&
      'assets' in value &&
      'preloadIds' in value
    )
  }
}
