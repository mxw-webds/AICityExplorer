import { defineStore } from 'pinia'

interface ScreenshotState {
  isCapturing: boolean
  hudHidden: boolean
  statusMessage: string | null
}

export const useScreenshotStore = defineStore('screenshot', {
  state: (): ScreenshotState => ({
    isCapturing: false,
    hudHidden: false,
    statusMessage: null,
  }),
})
