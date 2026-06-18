import type { SkyConfig } from './types'

export class SkySystem {
  private sky: SkyConfig | null = null

  setSky(sky: SkyConfig): void {
    this.sky = sky
  }

  updateSky(): void {
    return
  }

  getSky(): SkyConfig {
    if (!this.sky) {
      throw new Error('SkySystem is not initialized.')
    }

    return this.sky
  }

  dispose(): void {
    this.sky = null
  }
}
