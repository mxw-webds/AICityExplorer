import type { AnimationClip, Camera, Object3D, Texture } from 'three'
import type { GLTFParser } from 'three/examples/jsm/loaders/GLTFLoader.js'

import type { WorldTheme } from '../../types/blueprint'

export type AssetType = 'model' | 'texture' | 'audio'

export type ModelAssetFormat = 'glb' | 'gltf'

export type TextureAssetFormat = 'png' | 'jpg' | 'webp'

export type AudioAssetFormat = 'mp3' | 'wav' | 'ogg'

export type AssetFormat = ModelAssetFormat | TextureAssetFormat | AudioAssetFormat

export type LoadedAsset = LoadedModelAsset | Texture | AudioBuffer

export interface LoadedModelAsset {
  scene: Object3D
  scenes: Object3D[]
  animations: AnimationClip[]
  cameras: Camera[]
  asset: {
    version?: string
    generator?: string
    copyright?: string
  }
  parser: GLTFParser | null
  userData: Record<string, unknown>
}

export interface AssetDefinitionBase {
  id: string
  path: string
  theme?: WorldTheme
  preload?: boolean
}

export interface ModelAssetDefinition extends AssetDefinitionBase {
  type: 'model'
  format: ModelAssetFormat
}

export interface TextureAssetDefinition extends AssetDefinitionBase {
  type: 'texture'
  format: TextureAssetFormat
}

export interface AudioAssetDefinition extends AssetDefinitionBase {
  type: 'audio'
  format: AudioAssetFormat
}

export type AssetDefinition =
  | ModelAssetDefinition
  | TextureAssetDefinition
  | AudioAssetDefinition

export interface ThemeAssetPack {
  theme: WorldTheme
  assets: AssetDefinition[]
  preloadIds: string[]
}

export type AssetPreloadTarget =
  | {
      theme: WorldTheme
    }
  | {
      ids: readonly string[]
    }

export interface AssetLoader<TDefinition extends AssetDefinition, TAsset extends LoadedAsset> {
  load(definition: TDefinition): Promise<TAsset>
}

export interface ModelLoadAdapter {
  load(path: string): Promise<LoadedModelAsset>
}

export interface TextureLoadAdapter {
  load(path: string): Promise<Texture>
}

export interface AudioLoadAdapter {
  load(path: string): Promise<AudioBuffer>
}

export class AssetNotFoundError extends Error {
  constructor(assetId: string) {
    super(`Asset not found: ${assetId}`)
    this.name = 'AssetNotFoundError'
  }
}

export class DuplicateAssetError extends Error {
  constructor(assetId: string) {
    super(`Duplicate asset registration: ${assetId}`)
    this.name = 'DuplicateAssetError'
  }
}

export class AssetLoadError extends Error {
  constructor(assetId: string, path: string, cause: unknown) {
    super(`Failed to load asset "${assetId}" from "${path}": ${getErrorMessage(cause)}`)
    this.name = 'AssetLoadError'
  }
}

function getErrorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause)
}
