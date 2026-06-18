import type { EnvironmentWeatherType, WeatherConfig } from './types'

export class WeatherSystem {
  private weather: WeatherConfig = {
    type: 'clear',
    cloudOpacity: 0,
    precipitationIntensity: 0,
  }

  setWeather(weather: WeatherConfig): void {
    this.weather = weather
  }

  setWeatherType(type: EnvironmentWeatherType): void {
    this.weather = {
      ...this.weather,
      type,
      precipitationIntensity: type === 'rain' || type === 'storm' ? 0.9 : 0,
    }
  }

  getWeather(): WeatherConfig {
    return this.weather
  }

  update(): void {
    return
  }
}
