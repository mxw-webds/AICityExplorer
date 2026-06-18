import type { ParticleConfig } from './types'

export class ParticleSystem {
  private particle: ParticleConfig | null = null
  private positions: Float32Array = new Float32Array()

  spawn(particle: ParticleConfig): void {
    this.particle = particle
    this.positions = new Float32Array(particle.count * 3)
  }

  setEnabled(enabled: boolean): void {
    const particle = this.getParticle()

    this.particle = {
      ...particle,
      enabled,
    }
  }

  update(delta: number): void {
    if (!this.particle?.enabled) {
      return
    }

    for (let index = 1; index < this.positions.length; index += 3) {
      this.positions[index] -= this.particle.speed * delta
    }
  }

  clear(): void {
    this.positions = new Float32Array()
  }

  getParticle(): ParticleConfig {
    if (!this.particle) {
      throw new Error('ParticleSystem is not initialized.')
    }

    return this.particle
  }

  getPoolSize(): number {
    return this.positions.length / 3
  }
}
