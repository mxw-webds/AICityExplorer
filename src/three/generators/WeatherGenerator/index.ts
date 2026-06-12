import type { EnvironmentConfig, WorldTheme } from '../../../types/blueprint'
import type { GeneratedEnvironment, GeneratorContext } from '../../../types/generatedWorld'
import type { ThemeConfig } from '../../../types/theme'

export class WeatherGenerator {
  generate(
    config: EnvironmentConfig,
    theme: WorldTheme,
    context: GeneratorContext,
    themeConfig?: ThemeConfig,
  ): GeneratedEnvironment {
    const environment = themeConfig?.environment

    return {
      time: config.time ?? environment?.defaults.time,
      weather: config.weather ?? environment?.defaults.weather,
      fog: config.fog ?? environment?.defaults.fog,
      fogColor:
        config.time === 'day'
          ? this.getSkyBottomColor(theme, environment)
          : this.getFogColor(environment),
      skyTopColor: this.getSkyTopColor(theme, environment),
      skyBottomColor: this.getSkyBottomColor(theme, environment),
      groundColor: this.getGroundColor(theme, environment),
      lightIntensity: this.getLightIntensity(config.time, context.seed),
    }
  }

  private getSkyTopColor(theme: WorldTheme, environment?: ThemeConfig['environment']): string {
    return environment?.skyTopColor ?? this.getFallbackColors(theme).skyTopColor
  }

  private getSkyBottomColor(theme: WorldTheme, environment?: ThemeConfig['environment']): string {
    return environment?.skyBottomColor ?? this.getFallbackColors(theme).skyBottomColor
  }

  private getGroundColor(theme: WorldTheme, environment?: ThemeConfig['environment']): string {
    return environment?.groundColor ?? this.getFallbackColors(theme).groundColor
  }

  private getFogColor(environment?: ThemeConfig['environment']): string {
    return environment?.fogColor ?? '#0B0F19'
  }

  private getFallbackColors(
    theme: WorldTheme,
  ): Pick<GeneratedEnvironment, 'skyTopColor' | 'skyBottomColor' | 'groundColor'> {
    if (theme === 'future_city') {
      return { skyTopColor: '#75C7FF', skyBottomColor: '#DDF6FF', groundColor: '#1B2A35' }
    }

    if (theme === 'seaside_town') {
      return { skyTopColor: '#66D9FF', skyBottomColor: '#FCE9B2', groundColor: '#163447' }
    }

    if (theme === 'cultivation') {
      return { skyTopColor: '#BCEBB7', skyBottomColor: '#EFFDE2', groundColor: '#183120' }
    }

    if (theme === 'steampunk') {
      return { skyTopColor: '#6B4F2D', skyBottomColor: '#1B1510', groundColor: '#221A14' }
    }

    return { skyTopColor: '#18284F', skyBottomColor: '#080A12', groundColor: '#111827' }
  }

  private getLightIntensity(time: EnvironmentConfig['time'], seed: number): number {
    const tinySeedVariation = (seed % 7) * 0.01

    if (time === 'night') return 0.62 + tinySeedVariation
    if (time === 'sunset') return 1.15 + tinySeedVariation

    return 1.6 + tinySeedVariation
  }
}
