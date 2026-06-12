import type { Vector3Tuple } from 'three'

export class CameraManager {
  readonly position: Vector3Tuple = [0, 3, 12]

  readonly rotation: Vector3Tuple = [-0.18, 0, 0]

  readonly fieldOfView = 65

  readonly near = 0.1

  readonly far = 500
}
