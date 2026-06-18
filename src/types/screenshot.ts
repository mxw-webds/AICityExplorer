import type { WorldTheme } from './blueprint'
import type { Vector3Data } from './generatedWorld'

export interface ScreenshotRecord {
  id: string
  worldId: string
  theme: WorldTheme
  imageUrl: string
  createdAt: number
  position: Vector3Data
}
