import { defineStore } from 'pinia'

import type { WorldBlueprint } from '../types/blueprint'

interface WorldState {
  blueprint: WorldBlueprint | null
  isReady: boolean
}

export const useWorldStore = defineStore('world', {
  state: (): WorldState => ({
    blueprint: null,
    isReady: false,
  }),
})
