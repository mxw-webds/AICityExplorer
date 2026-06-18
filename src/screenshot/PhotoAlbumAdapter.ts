import { saveWorld } from '../services/save/saveService'
import type { SaveFile } from '../types/save'
import type { ScreenshotRecord } from '../types/screenshot'

export class PhotoAlbumAdapter {
  appendToSave(saveFile: SaveFile, record: ScreenshotRecord): SaveFile {
    const nextSaveFile: SaveFile = {
      ...saveFile,
      meta: {
        ...saveFile.meta,
        updatedAt: Date.now(),
      },
      screenshots: [record, ...saveFile.screenshots],
    }

    saveWorld(nextSaveFile)

    return nextSaveFile
  }

  getImageUrl(record: ScreenshotRecord): string {
    return record.imageUrl
  }
}
