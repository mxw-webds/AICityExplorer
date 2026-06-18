import { VisualPolishManager } from './VisualPolishManager'

const manager = new VisualPolishManager()
const cyberpunk = manager.initialize('cyberpunk', 'rain')

if (!cyberpunk.billboard.enabled || !cyberpunk.wetSurface.enabled) {
  throw new Error('Cyberpunk rain should enable billboards and wet surfaces.')
}

if (!cyberpunk.neonReflection.enabled || !cyberpunk.waterPuddle.enabled) {
  throw new Error('Cyberpunk rain should enable neon reflections and water puddles.')
}

if (cyberpunk.atmosphereParticle.count > 1000) {
  throw new Error('Atmosphere particles should stay within the 1000 particle budget.')
}

if (
  cyberpunk.beacon.maxCount > 100 ||
  cyberpunk.billboard.maxCount > 200 ||
  cyberpunk.skyline.count > 2000 ||
  cyberpunk.waterPuddle.maxCount > 500 ||
  cyberpunk.neonReflection.maxCount > 1000
) {
  throw new Error('Visual polish counts should stay within performance budgets.')
}

if (cyberpunk.skyline.count < 500) {
  throw new Error('Skyline should be dense enough to create a visible city horizon.')
}

if (
  cyberpunk.wetSurface.roughness > 0.25 ||
  cyberpunk.wetSurface.metalness < 0.6 ||
  cyberpunk.wetSurface.reflectionIntensity < 1 ||
  cyberpunk.wetSurface.opacity !== 0
) {
  throw new Error('Rain wet surface should use material reflection values without overlay opacity.')
}

const clear = manager.applyWeather('clear')

if (clear.wetSurface.enabled || clear.waterPuddle.enabled) {
  throw new Error('Clear weather should disable wet surfaces and water puddles.')
}

const cultivation = manager.applyTheme('cultivation')

if (
  cultivation.billboard.enabled ||
  cultivation.neonReflection.enabled ||
  cultivation.postProcessing.colorGrade !== '#ffe4a3'
) {
  throw new Error('Cultivation should use warm polish and disable cyberpunk billboards.')
}

const photoMode = manager.enterPhotoMode()

if (
  !photoMode.photoMode.active ||
  photoMode.postProcessing.bloomStrength <= cultivation.postProcessing.bloomStrength ||
  photoMode.wetSurface.reflectionIntensity < cultivation.wetSurface.reflectionIntensity
) {
  throw new Error('Photo mode should boost post processing.')
}

const normalMode = manager.exitPhotoMode()

if (normalMode.photoMode.active) {
  throw new Error('Photo mode should exit cleanly.')
}

if (
  normalMode.postProcessing.bloomStrength !== cultivation.postProcessing.bloomStrength ||
  normalMode.postProcessing.toneMappingExposure !== cultivation.postProcessing.toneMappingExposure ||
  normalMode.wetSurface.reflectionIntensity !== cultivation.wetSurface.reflectionIntensity
) {
  throw new Error('Photo mode should restore base post processing values after exit.')
}
