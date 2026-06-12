export class SoundService {
  private context: AudioContext | null = null

  playDiscoveryCue(): void {
    const context = this.getContext()

    if (!context) {
      return
    }

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, now)
    oscillator.frequency.exponentialRampToValueAtTime(990, now + 0.16)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)

    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.26)
  }

  private getContext(): AudioContext | null {
    if (this.context) {
      return this.context
    }

    if (typeof window === 'undefined') {
      return null
    }

    const AudioContextConstructor = window.AudioContext ?? window.webkitAudioContext

    if (!AudioContextConstructor) {
      return null
    }

    this.context = new AudioContextConstructor()

    return this.context
  }
}
