import type { Vector3Tuple } from 'three'

export class SceneManager {
  readonly clearColor = '#0B0F19'

  readonly fogColor = '#0B0F19'

  readonly fogNear = 60

  readonly fogFar = 180

  readonly sceneRootPosition: Vector3Tuple = [0, 0, 0]
}
