import type { WorldTheme } from '../../types/blueprint'
import type { NeonReflectionConfig } from './types'

const CYBER_COLORS = ['#25d9ff', '#b65cff', '#ff4fd8'] as const

export class NeonReflectionSystem {
  createConfig(theme: WorldTheme): NeonReflectionConfig {
    if (theme === 'cyberpunk') {
      return {
        enabled: true,
        maxCount: 860,
        intensity: 0.82,
        blurScale: 1.35,
        colors: CYBER_COLORS,
      }
    }

    if (theme === 'seaside_town') {
      return {
        enabled: true,
        maxCount: 180,
        intensity: 0.22,
        blurScale: 1.1,
        colors: ['#7dd3fc', '#ffd166'],
      }
    }

    return {
      enabled: false,
      maxCount: 0,
      intensity: 0,
      blurScale: 1,
      colors: [],
    }
  }
}
