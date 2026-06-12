import type { Vector3Tuple } from 'three'

export class LightManager {
  readonly ambientIntensity = 0.65

  readonly hemisphereSkyColor = '#7EA4FF'

  readonly hemisphereGroundColor = '#101522'

  readonly hemisphereIntensity = 0.72

  readonly directionalColor = '#FFFFFF'

  readonly directionalIntensity = 1.9

  readonly directionalPosition: Vector3Tuple = [18, 28, 12]
}
