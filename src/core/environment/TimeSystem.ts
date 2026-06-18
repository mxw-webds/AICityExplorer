import type { EnvironmentTimeOfDay } from './types'

export class TimeSystem {
  private time: EnvironmentTimeOfDay = 'day'
  private elapsed = 0

  setTime(time: EnvironmentTimeOfDay): void {
    this.time = time
  }

  getTime(): EnvironmentTimeOfDay {
    return this.time
  }

  tick(delta: number): void {
    this.elapsed += delta
  }

  getElapsed(): number {
    return this.elapsed
  }
}
