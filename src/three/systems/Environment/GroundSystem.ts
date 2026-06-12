import type { Vector3Tuple } from 'three'

export class GroundSystem {
  private readonly colorOverride?: string

  constructor(colorOverride?: string) {
    this.colorOverride = colorOverride
  }

  readonly position: Vector3Tuple = [0, 0, 0]

  readonly rotation: Vector3Tuple = [-Math.PI / 2, 0, 0]

  readonly size: [number, number] = [240, 240]

  get color(): string {
    return this.colorOverride ?? '#131A2A'
  }

  readonly metalness = 0.1

  readonly roughness = 0.82

  readonly gridArgs: [number, number, string, string] = [240, 80, '#2A3448', '#1C2538']
}
