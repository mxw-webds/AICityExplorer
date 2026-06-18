import type { WorldTheme } from '../../types/blueprint'
import type { BillboardConfig } from './types'

const BILLBOARD_TEXTS = ['AI CITY', 'NEON', '404', 'SYNTH', 'WELCOME']

export class BillboardSystem {
  createConfig(theme: WorldTheme): BillboardConfig {
    return {
      enabled: theme === 'cyberpunk',
      maxCount: theme === 'cyberpunk' ? 80 : 12,
      texts: BILLBOARD_TEXTS,
      color: theme === 'cyberpunk' ? '#ff2bd6' : '#8bdcff',
    }
  }
}
