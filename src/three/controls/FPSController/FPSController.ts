import { Euler, MathUtils, Vector3 } from 'three'
import type { PerspectiveCamera } from 'three'

import {
  PLAYER_LOOK_SPEED,
  PLAYER_MAX_PITCH,
  PLAYER_RUN_SPEED,
  PLAYER_VERTICAL_SPEED,
  PLAYER_WALK_SPEED,
} from '../../entities/Player/playerConfig'
import { CollisionSystem } from '../../systems/CollisionSystem/CollisionSystem'
import type { CollisionBox } from '../../../types/collision'

interface FPSControllerSnapshot {
  position: {
    x: number
    y: number
    z: number
  }
  rotation: {
    x: number
    y: number
    z: number
  }
}

type FPSControllerUpdateHandler = (snapshot: FPSControllerSnapshot) => void

interface FPSControllerOptions {
  camera: PerspectiveCamera
  domElement: HTMLElement
  onUpdate?: FPSControllerUpdateHandler
  getColliders?: () => CollisionBox[]
}

interface MovementState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  run: boolean
}

export class FPSController {
  private readonly camera: PerspectiveCamera

  private readonly domElement: HTMLElement

  private readonly onUpdate?: FPSControllerUpdateHandler

  private readonly getColliders?: () => CollisionBox[]

  private readonly collisionSystem = new CollisionSystem()

  private readonly movement: MovementState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    run: false,
  }

  private readonly direction = new Vector3()

  private readonly side = new Vector3()

  private readonly rotation = new Euler(0, 0, 0, 'YXZ')

  constructor(options: FPSControllerOptions) {
    this.camera = options.camera
    this.domElement = options.domElement
    this.onUpdate = options.onUpdate
    this.getColliders = options.getColliders
  }

  connect(): void {
    this.domElement.addEventListener('click', this.handleClick)
    document.addEventListener('pointerlockchange', this.handlePointerLockChange)
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    this.emitUpdate()
  }

  disconnect(): void {
    this.domElement.removeEventListener('click', this.handleClick)
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange)
    document.removeEventListener('mousemove', this.handleMouseMove)
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
  }

  update(delta: number): void {
    this.direction.set(0, 0, 0)

    if (this.movement.forward) this.direction.z -= 1
    if (this.movement.backward) this.direction.z += 1
    if (this.movement.left) this.direction.x -= 1
    if (this.movement.right) this.direction.x += 1
    if (this.movement.up) this.direction.y += 1
    if (this.movement.down) this.direction.y -= 1

    if (this.direction.lengthSq() === 0) {
      return
    }

    this.direction.normalize()
    this.side.setFromMatrixColumn(this.camera.matrix, 0)

    const speed = this.movement.run ? PLAYER_RUN_SPEED : PLAYER_WALK_SPEED
    const forwardDistance = this.direction.z * speed * delta
    const sideDistance = this.direction.x * speed * delta
    const verticalDistance = this.direction.y * PLAYER_VERTICAL_SPEED * delta

    const previousPosition = {
      x: this.camera.position.x,
      z: this.camera.position.z,
    }

    this.camera.getWorldDirection(this.side)
    this.side.y = 0
    this.side.normalize()
    this.camera.position.addScaledVector(this.side, -forwardDistance)

    this.side.setFromMatrixColumn(this.camera.matrix, 0)
    this.side.y = 0
    this.side.normalize()
    this.camera.position.addScaledVector(this.side, sideDistance)

    const resolvedPosition = this.collisionSystem.resolvePosition(
      previousPosition,
      {
        x: this.camera.position.x,
        z: this.camera.position.z,
      },
      this.getColliders?.() ?? [],
    )

    this.camera.position.x = resolvedPosition.x
    this.camera.position.z = resolvedPosition.z
    this.camera.position.y += verticalDistance
    this.emitUpdate()
  }

  private readonly handleClick = (): void => {
    this.domElement.requestPointerLock()
  }

  private readonly handlePointerLockChange = (): void => {
    if (document.pointerLockElement === this.domElement) {
      document.addEventListener('mousemove', this.handleMouseMove)
      return
    }

    document.removeEventListener('mousemove', this.handleMouseMove)
  }

  private readonly handleMouseMove = (event: MouseEvent): void => {
    this.rotation.setFromQuaternion(this.camera.quaternion)
    this.rotation.y -= event.movementX * PLAYER_LOOK_SPEED
    this.rotation.x -= event.movementY * PLAYER_LOOK_SPEED
    this.rotation.x = MathUtils.clamp(this.rotation.x, -PLAYER_MAX_PITCH, PLAYER_MAX_PITCH)
    this.camera.quaternion.setFromEuler(this.rotation)
    this.emitUpdate()
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    this.setKey(event.code, true)
  }

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.setKey(event.code, false)
  }

  private setKey(code: string, active: boolean): void {
    if (code === 'KeyW') this.movement.forward = active
    if (code === 'KeyS') this.movement.backward = active
    if (code === 'KeyA') this.movement.left = active
    if (code === 'KeyD') this.movement.right = active
    if (code === 'Space') this.movement.up = active
    if (code === 'ControlLeft' || code === 'ControlRight') this.movement.down = active
    if (code === 'ShiftLeft' || code === 'ShiftRight') this.movement.run = active
  }

  private emitUpdate(): void {
    this.onUpdate?.({
      position: {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
      },
      rotation: {
        x: this.camera.rotation.x,
        y: this.camera.rotation.y,
        z: this.camera.rotation.z,
      },
    })
  }
}
