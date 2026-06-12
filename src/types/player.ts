export interface VectorData {
  x: number
  y: number
  z: number
}

export interface PlayerData {
  position: VectorData
  rotation: VectorData
  currentChunk: string
}
