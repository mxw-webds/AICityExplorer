import type { BeaconConfig } from './types'

export class EventBeaconSystem {
  createConfig(): BeaconConfig {
    return {
      enabled: true,
      maxCount: 100,
    }
  }
}
