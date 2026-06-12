import { defineStore } from 'pinia'

interface SettingsState {
  quality: 'low' | 'medium' | 'high'
  music: boolean
  shadow: boolean
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    quality: 'medium',
    music: true,
    shadow: true,
  }),
})
