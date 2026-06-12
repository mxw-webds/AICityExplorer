import { defineStore } from 'pinia'

import type { SaveMeta } from '../types/save'

interface SaveState {
  activeSaveId: string | null
  history: SaveMeta[]
  statusMessage: string | null
}

export const useSaveStore = defineStore('save', {
  state: (): SaveState => ({
    activeSaveId: null,
    history: [],
    statusMessage: null,
  }),
})
