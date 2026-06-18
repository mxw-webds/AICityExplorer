import { defineStore } from 'pinia'

import { loadLatestWorld, loadWorld } from '../services/save/loadService'
import { getSaveHistory } from '../services/save/saveService'
import { WorldImportService } from '../share/WorldImportService'
import { WorldShareService } from '../share/WorldShareService'
import type { SaveFile } from '../types/save'
import type { WorldImportHistoryEntry, WorldShareHistoryEntry } from '../types/share'

interface ShareState {
  activeSave: SaveFile | null
  exportCode: string
  importCode: string
  statusMessage: string | null
  errorMessage: string | null
  shareHistory: WorldShareHistoryEntry[]
  importHistory: WorldImportHistoryEntry[]
}

export const useShareStore = defineStore('share', {
  state: (): ShareState => ({
    activeSave: null,
    exportCode: '',
    importCode: '',
    statusMessage: null,
    errorMessage: null,
    shareHistory: [],
    importHistory: [],
  }),
  actions: {
    refresh(saveId?: string): void {
      this.activeSave = saveId ? loadWorld(saveId) : loadLatestWorld()
      this.refreshHistories()
    },
    generateShareCode(): void {
      this.clearMessages()

      if (!this.activeSave) {
        this.errorMessage = '暂无可分享的世界，请先保存一个世界'
        return
      }

      try {
        const result = new WorldShareService().exportWorld(this.activeSave)

        this.exportCode = result.code
        this.statusMessage = '分享码已生成'
        this.refresh(this.activeSave.meta.saveId)
      } catch (error) {
        console.error('生成分享码失败', error)
        this.errorMessage = '生成分享码失败'
      }
    },
    async copyShareCode(): Promise<void> {
      this.clearMessages()

      if (!this.exportCode) {
        this.errorMessage = '请先生成分享码'
        return
      }

      try {
        await globalThis.navigator.clipboard.writeText(this.exportCode)
        this.statusMessage = '已复制分享码'
      } catch (error) {
        console.error('复制分享码失败', error)
        this.errorMessage = '复制失败，请手动复制'
      }
    },
    importWorld(): void {
      this.clearMessages()

      const code = this.importCode.trim()

      if (!code) {
        this.errorMessage = '请输入分享码'
        return
      }

      const result = new WorldImportService().importWorld(code)

      if ('ok' in result) {
        this.errorMessage =
          result.reason === 'incompatible' ? '该分享码来自更高版本' : '分享码无效'
        return
      }

      this.importCode = ''
      this.statusMessage = '世界导入成功'
      this.refresh(result.saveId)
    },
    clearMessages(): void {
      this.statusMessage = null
      this.errorMessage = null
    },
    refreshHistories(): void {
      const saves = getSaveHistory()
        .map((meta) => loadWorld(meta.saveId))
        .filter((saveFile): saveFile is SaveFile => saveFile !== null)

      this.shareHistory = saves
        .flatMap((saveFile) => saveFile.shareHistory)
        .sort((left, right) => right.createdAt - left.createdAt)

      this.importHistory = saves
        .flatMap((saveFile) => saveFile.importHistory)
        .sort((left, right) => right.importedAt - left.importedAt)
    },
  },
})
