import type { WorldTheme } from '../../types/blueprint'
import type { SkylineConfig } from './types'

export class SkylineSystem {
  createConfig(theme: WorldTheme): SkylineConfig {
    return {
      enabled: true,
      count: theme === 'cyberpunk' ? 1400 : 900,
      color: theme === 'cyberpunk' ? '#071225' : '#101827',
      opacity: theme === 'seaside_town' ? 0.66 : 0.74,
      radius: theme === 'cyberpunk' ? 260 : 235,
      megaTowerEvery: theme === 'cyberpunk' ? 19 : 31,
    }
  }
}
