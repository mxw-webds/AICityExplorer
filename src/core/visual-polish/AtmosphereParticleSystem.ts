import type { WorldTheme } from '../../types/blueprint'
import type { AtmosphereParticleConfig } from './types'

export class AtmosphereParticleSystem {
  createConfig(theme: WorldTheme): AtmosphereParticleConfig {
    if (theme === 'cyberpunk') {
      return { enabled: true, count: 720, color: '#ff2bd6', speed: 0.42 }
    }

    if (theme === 'cultivation') {
      return { enabled: true, count: 520, color: '#d9ffb3', speed: 0.28 }
    }

    if (theme === 'seaside_town') {
      return { enabled: true, count: 360, color: '#ffffff', speed: 0.34 }
    }

    return { enabled: true, count: 420, color: theme === 'future_city' ? '#4dffb8' : '#d6c0a3', speed: 0.3 }
  }
}
