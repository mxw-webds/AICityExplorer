import { Group, Texture } from 'three'

import { AssetManager } from './AssetManager'
import { AssetRegistry } from './AssetRegistry'
import { ModelLoader } from './ModelLoader'
import { ModelPool } from './ModelPool'
import { TextureLoader } from './TextureLoader'
import { AudioLoader } from './AudioLoader'
import {
  CYBERPUNK_ASSET_PACK,
  CULTIVATION_ASSET_PACK,
  DuplicateAssetError,
  FUTURE_ASSET_PACK,
  SEASIDE_ASSET_PACK,
  STEAMPUNK_ASSET_PACK,
  type AudioLoadAdapter,
  type LoadedModelAsset,
  type ModelLoadAdapter,
  type TextureLoadAdapter,
  type ThemeAssetPack,
} from './index'

class MockModelAdapter implements ModelLoadAdapter {
  private loadCount = 0

  async load(): Promise<LoadedModelAsset> {
    this.loadCount += 1

    return {
      scene: new Group(),
      scenes: [],
      animations: [],
      cameras: [],
      asset: {
        version: '2.0',
        generator: 'mock',
      },
      parser: null,
      userData: {},
    }
  }

  getLoadCount(): number {
    return this.loadCount
  }
}

class MockTextureAdapter implements TextureLoadAdapter {
  private loadCount = 0

  async load(): Promise<Texture> {
    this.loadCount += 1

    return new Texture()
  }

  getLoadCount(): number {
    return this.loadCount
  }
}

class MockAudioAdapter implements AudioLoadAdapter {
  private loadCount = 0

  async load(): Promise<AudioBuffer> {
    this.loadCount += 1

    return createMockAudioBuffer()
  }

  getLoadCount(): number {
    return this.loadCount
  }
}

const modelAdapter = new MockModelAdapter()
const textureAdapter = new MockTextureAdapter()
const audioAdapter = new MockAudioAdapter()
const manager = new AssetManager(new AssetRegistry(), {
  model: new ModelLoader(modelAdapter),
  texture: new TextureLoader(textureAdapter),
  audio: new AudioLoader(audioAdapter),
})

manager.register([
  {
    id: 'test_model',
    type: 'model',
    format: 'gltf',
    path: '/assets/models/test/model.gltf',
    theme: 'cyberpunk',
    preload: true,
  },
  {
    id: 'test_texture',
    type: 'texture',
    format: 'png',
    path: '/assets/textures/test/texture.png',
    theme: 'cyberpunk',
  },
  {
    id: 'test_audio',
    type: 'audio',
    format: 'ogg',
    path: '/assets/audio/test/audio.ogg',
    theme: 'cyberpunk',
  },
])

const model = await manager.getModel('test_model')
const cachedModel = await manager.getModel('test_model')

if (model !== cachedModel || modelAdapter.getLoadCount() !== 1) {
  throw new Error('AssetManager should cache model assets after the first load.')
}

const texture = await manager.getTexture('test_texture')
const audio = await manager.getAudio('test_audio')

if (!(texture instanceof Texture) || audio.sampleRate !== 44_100) {
  throw new Error('AssetManager should load texture and audio assets through loaders.')
}

if (textureAdapter.getLoadCount() !== 1 || audioAdapter.getLoadCount() !== 1) {
  throw new Error('TextureLoader and AudioLoader should load through their adapters.')
}

await manager.preload()

if (manager.getCachedIds().includes('test_model') === false) {
  throw new Error('AssetManager should preload assets marked for preload.')
}

manager.dispose('test_model')
await manager.getModel('test_model')

if (modelAdapter.getLoadCount() !== 2) {
  throw new Error('AssetManager should reload a disposed asset on demand.')
}

manager.dispose()

if (manager.getCachedIds().length !== 0) {
  throw new Error('AssetManager should clear all cached assets on dispose().')
}

const themePack: ThemeAssetPack = {
  theme: 'cyberpunk',
  assets: [
    {
      id: 'theme_preload_model',
      type: 'model',
      format: 'glb',
      path: '/assets/models/cyberpunk/theme_preload_model.glb',
      theme: 'cyberpunk',
    },
  ],
  preloadIds: ['theme_preload_model'],
}
const themeManager = new AssetManager(new AssetRegistry(), {
  model: new ModelLoader(new MockModelAdapter()),
})

themeManager.register(themePack)
await themeManager.preloadTheme('cyberpunk')

if (!themeManager.getCachedIds().includes('theme_preload_model')) {
  throw new Error('AssetManager should preload assets from ThemeAssetPack.')
}

const duplicateRegistry = new AssetRegistry()

duplicateRegistry.register({
  id: 'duplicate',
  type: 'texture',
  format: 'webp',
  path: '/assets/textures/test/duplicate.webp',
})

try {
  duplicateRegistry.register({
    id: 'duplicate',
    type: 'texture',
    format: 'webp',
    path: '/assets/textures/test/duplicate.webp',
  })
  throw new Error('AssetRegistry should reject duplicate assets.')
} catch (error) {
  if (!(error instanceof DuplicateAssetError)) {
    throw error
  }
}

const pool = new ModelPool(() => new Group())
const pooledModel = pool.acquire()

if (pool.getStats().active !== 1) {
  throw new Error('ModelPool should track acquired models.')
}

pool.release(pooledModel)

if (pool.getStats().available !== 1 || pool.getStats().active !== 0) {
  throw new Error('ModelPool should release models back to the available pool.')
}

pool.clear()

if (pool.getStats().available !== 0 || pool.getStats().active !== 0) {
  throw new Error('ModelPool should clear all pooled models.')
}

const themePackCount = [
  CYBERPUNK_ASSET_PACK,
  CULTIVATION_ASSET_PACK,
  STEAMPUNK_ASSET_PACK,
  SEASIDE_ASSET_PACK,
  FUTURE_ASSET_PACK,
].length

if (themePackCount !== 5) {
  throw new Error('Asset Pipeline should provide five ThemeAssetPack structures.')
}

function createMockAudioBuffer(): AudioBuffer {
  return {
    duration: 1,
    length: 44_100,
    numberOfChannels: 1,
    sampleRate: 44_100,
    copyFromChannel: () => undefined,
    copyToChannel: () => undefined,
    getChannelData: () => new Float32Array(44_100),
  }
}
