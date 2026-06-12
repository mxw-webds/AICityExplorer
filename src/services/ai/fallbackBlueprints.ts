import { FALLBACK_BLUEPRINTS } from '../../constants/blueprints'
import type { WorldBlueprint, WorldTheme } from '../../types/blueprint'

export function getFallbackBlueprint(theme: WorldTheme = 'cyberpunk'): WorldBlueprint {
  return FALLBACK_BLUEPRINTS[theme]
}
