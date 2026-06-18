<template>
  <section class="environment-debug">
    <header>
      <p>环境调试</p>
      <strong>{{ themeLabel }}</strong>
    </header>

    <label>
      氛围预设
      <select
        :value="state.cinematic.preset"
        @change="handlePresetChange"
      >
        <option
          v-for="preset in presets"
          :key="preset"
          :value="preset"
        >
          {{ getPresetLabel(preset) }}
        </option>
      </select>
    </label>

    <label>
      主题
      <select
        :value="state.theme"
        @change="handleThemeChange"
      >
        <option
          v-for="theme in themes"
          :key="theme"
          :value="theme"
        >
          {{ getThemeLabel(theme) }}
        </option>
      </select>
    </label>

    <label>
      天气
      <select
        :value="state.weather.type"
        @change="handleWeatherChange"
      >
        <option
          v-for="weather in weathers"
          :key="weather"
          :value="weather"
        >
          {{ getWeatherLabel(weather) }}
        </option>
      </select>
    </label>

    <label>
      时间
      <select
        :value="state.time"
        @change="handleTimeChange"
      >
        <option
          v-for="time in times"
          :key="time"
          :value="time"
        >
          {{ getTimeLabel(time) }}
        </option>
      </select>
    </label>

    <label class="toggle">
      <input
        :checked="state.fog.enabled"
        type="checkbox"
        @change="handleFogChange"
      >
      雾效
    </label>

    <label class="toggle">
      <input
        :checked="state.particle.enabled"
        type="checkbox"
        @change="handleParticleChange"
      >
      粒子
    </label>

    <label>
      雾浓度
      <input
        :value="state.cinematic.fog.density"
        max="0.03"
        min="0"
        step="0.001"
        type="range"
        @input="handleFogDensityChange"
      >
    </label>

    <label>
      Bloom 强度
      <input
        :value="state.cinematic.postProcessing.bloomStrength"
        max="1.2"
        min="0"
        step="0.02"
        type="range"
        @input="handleBloomChange"
      >
    </label>

    <label>
      天气强度
      <input
        :value="state.cinematic.weather.intensity"
        max="1.4"
        min="0"
        step="0.02"
        type="range"
        @input="handleWeatherIntensityChange"
      >
    </label>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { WORLD_THEMES } from '../../constants/themes'
import type { WorldTheme } from '../../types/blueprint'
import type {
  EnvironmentState,
  EnvironmentTimeOfDay,
  EnvironmentWeatherType,
} from '../../core/environment'

type AtmospherePreset = 'neon-rain' | 'cloud-sea' | 'sea-haze' | 'deep-fog' | 'dreamy' | 'noir'

const props = defineProps<{
  state: EnvironmentState
}>()
const emit = defineEmits<{
  theme: [theme: WorldTheme]
  weather: [weather: EnvironmentWeatherType]
  time: [time: EnvironmentTimeOfDay]
  fog: [enabled: boolean]
  particle: [enabled: boolean]
  preset: [preset: string]
  fogDensity: [density: number]
  bloom: [strength: number]
  weatherIntensity: [intensity: number]
}>()

const themes = WORLD_THEMES
const weathers: EnvironmentWeatherType[] = ['clear', 'cloudy', 'rain', 'fog', 'storm']
const times: EnvironmentTimeOfDay[] = ['morning', 'day', 'evening', 'night']
const presets: AtmospherePreset[] = ['neon-rain', 'cloud-sea', 'sea-haze', 'deep-fog', 'dreamy', 'noir']
const themeLabel = computed(() => getThemeLabel(props.state.theme))

function handleThemeChange(event: globalThis.Event): void {
  const theme = getSelectValue(event) as WorldTheme

  if (theme !== props.state.theme) {
    emit('theme', theme)
  }
}

function handleWeatherChange(event: globalThis.Event): void {
  const weather = getSelectValue(event) as EnvironmentWeatherType

  if (weather !== props.state.weather.type) {
    emit('weather', weather)
  }
}

function handleTimeChange(event: globalThis.Event): void {
  const time = getSelectValue(event) as EnvironmentTimeOfDay

  if (time !== props.state.time) {
    emit('time', time)
  }
}

function handleFogChange(event: globalThis.Event): void {
  const enabled = getCheckedValue(event)

  if (enabled !== props.state.fog.enabled) {
    emit('fog', enabled)
  }
}

function handleParticleChange(event: globalThis.Event): void {
  const enabled = getCheckedValue(event)

  if (enabled !== props.state.particle.enabled) {
    emit('particle', enabled)
  }
}

function handlePresetChange(event: globalThis.Event): void {
  const preset = getSelectValue(event)

  if (preset !== props.state.cinematic.preset) {
    emit('preset', preset)
  }
}

function handleFogDensityChange(event: globalThis.Event): void {
  emit('fogDensity', getNumberValue(event))
}

function handleBloomChange(event: globalThis.Event): void {
  emit('bloom', getNumberValue(event))
}

function handleWeatherIntensityChange(event: globalThis.Event): void {
  emit('weatherIntensity', getNumberValue(event))
}

function getSelectValue(event: globalThis.Event): string {
  return event.target instanceof globalThis.HTMLSelectElement ? event.target.value : ''
}

function getCheckedValue(event: globalThis.Event): boolean {
  return event.target instanceof globalThis.HTMLInputElement ? event.target.checked : false
}

function getNumberValue(event: globalThis.Event): number {
  return event.target instanceof globalThis.HTMLInputElement ? Number(event.target.value) : 0
}

function getThemeLabel(theme: WorldTheme): string {
  if (theme === 'cyberpunk') return '赛博朋克'
  if (theme === 'future_city') return '未来城市'
  if (theme === 'cultivation') return '修仙世界'
  if (theme === 'steampunk') return '蒸汽朋克'

  return '海边小镇'
}

function getWeatherLabel(weather: EnvironmentWeatherType): string {
  if (weather === 'clear') return '晴朗'
  if (weather === 'cloudy') return '多云'
  if (weather === 'rain') return '下雨'
  if (weather === 'fog') return '雾天'

  return '暴雨'
}

function getTimeLabel(time: EnvironmentTimeOfDay): string {
  if (time === 'morning') return '清晨'
  if (time === 'day') return '白天'
  if (time === 'evening') return '黄昏'

  return '夜晚'
}

function getPresetLabel(preset: AtmospherePreset): string {
  if (preset === 'neon-rain') return '霓虹雨夜'
  if (preset === 'cloud-sea') return '云海仙境'
  if (preset === 'sea-haze') return '海雾日落'
  if (preset === 'deep-fog') return '深雾远景'
  if (preset === 'dreamy') return '柔光梦境'

  return '暗角电影'
}
</script>

<style scoped>
.environment-debug {
  position: absolute;
  right: 24px;
  top: 24px;
  z-index: 4;
  display: grid;
  width: 210px;
  gap: 10px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.76);
  color: #ffffff;
  backdrop-filter: blur(14px);
}

header p,
header strong {
  margin: 0;
}

header p,
label {
  color: #aab3c5;
  font-size: 12px;
}

label {
  display: grid;
  gap: 4px;
}

select {
  height: 30px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 6px;
  background: #101827;
  color: #ffffff;
}

input[type='range'] {
  width: 100%;
}

.toggle {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
