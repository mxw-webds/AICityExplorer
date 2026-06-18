import { defineStore } from 'pinia'

import { AlbumService } from '../album/AlbumService'
import type { AlbumTab, WorldAlbum } from '../types/album'

interface AlbumState {
  activeTab: AlbumTab
  album: WorldAlbum
}

const EMPTY_ALBUM: WorldAlbum = {
  worlds: [],
  landmarks: [],
  events: [],
  screenshots: [],
  stats: {
    worldCount: 0,
    landmarkCount: 0,
    hiddenPlaceCount: 0,
    rareBuildingCount: 0,
    eventCount: 0,
    totalXp: 0,
  },
}

export const useAlbumStore = defineStore('album', {
  state: (): AlbumState => ({
    activeTab: 'worlds',
    album: EMPTY_ALBUM,
  }),
  actions: {
    refresh(): void {
      this.album = new AlbumService().loadAlbum()
    },
    setActiveTab(tab: AlbumTab): void {
      this.activeTab = tab
    },
  },
})
