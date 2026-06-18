import type { LightingConfig, LightingMoodConfig } from './types'

export class LightingMoodController {
  applyMood(lighting: LightingConfig, mood: LightingMoodConfig): LightingConfig {
    return {
      ...lighting,
      directionalColor: mood.keyColor,
      directionalIntensity: lighting.directionalIntensity * mood.intensityCurve[1],
      hemisphereSkyColor: mood.rimColor,
      hemisphereIntensity: lighting.hemisphereIntensity * mood.intensityCurve[2],
      ambientIntensity: lighting.ambientIntensity * mood.intensityCurve[0],
    }
  }
}
