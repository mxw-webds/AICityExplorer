import type { PostProcessingConfig } from './types'

export class PostProcessingController {
  private config: PostProcessingConfig | null = null

  setPostProcessing(config: PostProcessingConfig): void {
    this.config = config
  }

  updateBloomStrength(strength: number): PostProcessingConfig {
    const config = this.getPostProcessing()
    this.config = {
      ...config,
      bloomStrength: strength,
    }

    return this.config
  }

  getPostProcessing(): PostProcessingConfig {
    if (!this.config) {
      throw new Error('PostProcessingController is not initialized.')
    }

    return this.config
  }

  dispose(): void {
    this.config = null
  }
}
