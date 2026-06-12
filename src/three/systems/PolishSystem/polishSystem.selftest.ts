import { PolishSystem } from './PolishSystem'

const polishSystem = new PolishSystem()
const lightRain = polishSystem.getParticleConfig('rain', 2)
const heavyRain = polishSystem.getParticleConfig('rain', 3)
const lightSnow = polishSystem.getParticleConfig('snow', 2)
const blizzard = polishSystem.getParticleConfig('snow', 3)
const sunny = polishSystem.getParticleConfig('sunny')

if (polishSystem.pixelRatioRange[0] < 1 || polishSystem.pixelRatioRange[1] > 2) {
  throw new Error('PolishSystem should cap canvas pixel ratio for stable rendering cost.')
}

if (polishSystem.shadows) {
  throw new Error('PolishSystem should disable shadows for stable exploration performance.')
}

if (lightRain.speed <= lightSnow.speed) {
  throw new Error('Rain particles should move faster than snow particles.')
}

if (heavyRain.count <= lightRain.count || blizzard.count <= lightSnow.count) {
  throw new Error('PolishSystem should support light and heavy particle variants.')
}

if (heavyRain.size < 0.3 || blizzard.size < 0.6 || sunny.count < 100) {
  throw new Error('PolishSystem particles should stay visible enough after the polish pass.')
}

if (sunny.count <= 0 || heavyRain.count <= 0 || blizzard.count <= 0) {
  throw new Error('PolishSystem should provide visible particle counts for all weather states.')
}
