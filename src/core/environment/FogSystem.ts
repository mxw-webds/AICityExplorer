import type { FogConfig } from './types'

export class FogSystem {
  private fog: FogConfig | null = null

  setFog(fog: FogConfig): void {
    this.fog = fog
  }

  setEnabled(enabled: boolean): void {
    this.fog = {
      ...this.getFog(),
      enabled,
    }
  }

  updateFog(): void {
    return
  }

  getFog(): FogConfig {
    if (!this.fog) {
      throw new Error('FogSystem is not initialized.')
    }

    return this.fog
  }

  dispose(): void {
    this.fog = null
  }
}
