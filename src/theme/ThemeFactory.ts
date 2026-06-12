import type { WorldBlueprint, WorldTheme } from '../types/blueprint'
import type { ThemeConfig } from '../types/theme'
import { THEME_REGISTRY } from './themeRegistry'

export class ThemeFactory {
  getTheme(blueprint: WorldBlueprint): ThemeConfig {
    return this.getThemeById(blueprint.world.theme)
  }

  getThemeById(theme: WorldTheme): ThemeConfig {
    return THEME_REGISTRY[theme] ?? THEME_REGISTRY.cyberpunk
  }
}
