import { defineStore } from 'pinia'

interface VectorState {
  x: number
  y: number
  z: number
}

interface PlayerState {
  position: VectorState
  rotation: VectorState
  currentChunk: string
}

export const usePlayerStore = defineStore('player', {
  state: (): PlayerState => ({
    position: { x: 0, y: 1.7, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    currentChunk: 'chunk-0-0',
  }),
})
