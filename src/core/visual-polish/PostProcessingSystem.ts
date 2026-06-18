import type { WorldTheme } from '../../types/blueprint'
import type { VisualPostProcessingConfig } from './types'

export class PostProcessingSystem {
  createConfig(theme: WorldTheme): VisualPostProcessingConfig {
    if (theme === 'cyberpunk') {
      return {
        bloomStrength: 1.5,
        bloomRadius: 0.62,
        bloomThreshold: 0.68,
        toneMappingExposure: 1.12,
        colorGrade: '#7c3cff',
        vignetteStrength: 0.34,
      }
    }

    if (theme === 'cultivation') {
      return {
        bloomStrength: 0.8,
        bloomRadius: 0.72,
        bloomThreshold: 0.76,
        toneMappingExposure: 1.18,
        colorGrade: '#ffe4a3',
        vignetteStrength: 0.12,
      }
    }

    if (theme === 'seaside_town') {
      return {
        bloomStrength: 1,
        bloomRadius: 0.58,
        bloomThreshold: 0.72,
        toneMappingExposure: 1.08,
        colorGrade: '#ff9f45',
        vignetteStrength: 0.18,
      }
    }

    return {
      bloomStrength: 0.7,
      bloomRadius: 0.48,
      bloomThreshold: 0.76,
      toneMappingExposure: 1.04,
      colorGrade: theme === 'future_city' ? '#4dffb8' : '#c8925f',
      vignetteStrength: 0.24,
    }
  }
}
