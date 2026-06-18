import type { WorldTheme } from '../types/blueprint'
import type { Vector3Data } from '../types/generatedWorld'
import type { ScreenshotRecord } from '../types/screenshot'

let screenshotSequence = 0

export interface CreateScreenshotRecordInput {
  worldId: string
  theme: WorldTheme
  imageUrl: string
  position: Vector3Data
}

export class PhotoManager {
  createRecord(input: CreateScreenshotRecordInput): ScreenshotRecord {
    const createdAt = Date.now()
    screenshotSequence += 1

    return {
      id: `screenshot-${createdAt}-${screenshotSequence}`,
      worldId: input.worldId,
      theme: input.theme,
      imageUrl: input.imageUrl,
      createdAt,
      position: { ...input.position },
    }
  }
}
