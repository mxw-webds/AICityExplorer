import type { LightingConfig } from './types'

export class LightingSystem {
  private lighting: LightingConfig | null = null

  setLighting(lighting: LightingConfig): void {
    this.lighting = lighting
  }

  updateLighting(): void {
    return
  }

  getLighting(): LightingConfig {
    if (!this.lighting) {
      throw new Error('LightingSystem is not initialized.')
    }

    return this.lighting
  }

  dispose(): void {
    this.lighting = null
  }
}
