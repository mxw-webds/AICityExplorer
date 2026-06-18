import type { WorldTheme } from '../../types/blueprint'
import {
  AssetNotFoundError,
  DuplicateAssetError,
  type AssetDefinition,
  type AssetType,
} from './types'

export class AssetRegistry {
  private readonly assets = new Map<string, AssetDefinition>()

  register(asset: AssetDefinition | readonly AssetDefinition[]): void {
    const assets = Array.isArray(asset) ? asset : [asset]

    assets.forEach((definition) => {
      if (this.assets.has(definition.id)) {
        console.error(`Duplicate asset registration: ${definition.id}`)
        throw new DuplicateAssetError(definition.id)
      }

      this.assets.set(definition.id, definition)
    })
  }

  get(assetId: string): AssetDefinition {
    const asset = this.assets.get(assetId)

    if (!asset) {
      console.error(`Asset not found: ${assetId}`)
      throw new AssetNotFoundError(assetId)
    }

    return asset
  }

  getByType(type: AssetType): AssetDefinition[] {
    return this.getAll().filter((asset) => asset.type === type)
  }

  getByTheme(theme: WorldTheme): AssetDefinition[] {
    return this.getAll().filter((asset) => asset.theme === theme)
  }

  getPreloadAssets(): AssetDefinition[] {
    return this.getAll().filter((asset) => asset.preload === true)
  }

  has(assetId: string): boolean {
    return this.assets.has(assetId)
  }

  getAll(): AssetDefinition[] {
    return [...this.assets.values()]
  }

  clear(): void {
    this.assets.clear()
  }
}
