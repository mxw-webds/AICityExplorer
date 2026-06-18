import type { PhotoModeConfig } from './types'

export class PhotoModeSystem {
  private active = false

  enterPhotoMode(): PhotoModeConfig {
    this.active = true

    return this.getConfig()
  }

  exitPhotoMode(): PhotoModeConfig {
    this.active = false

    return this.getConfig()
  }

  getConfig(): PhotoModeConfig {
    return {
      active: this.active,
      bloomBoost: this.active ? 0.2 : 0,
      exposureBoost: this.active ? 0.1 : 0,
      fogBoost: this.active ? 0.1 : 0,
      reflectionBoost: this.active ? 0.2 : 0,
    }
  }
}
