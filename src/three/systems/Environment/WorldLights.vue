<template>
  <primitive :object="ambientLight" />
  <primitive :object="hemisphereLight" />
  <primitive :object="directionalLight" />
</template>

<script setup lang="ts">
import { AmbientLight, DirectionalLight, HemisphereLight } from 'three'
import { watch } from 'vue'

import { LightManager } from '../../managers/LightManager'

const props = withDefaults(
  defineProps<{
    intensity?: number
  }>(),
  {
    intensity: 1,
  },
)

const lightManager = new LightManager()
const ambientLight = new AmbientLight('#FFFFFF', lightManager.ambientIntensity)
const hemisphereLight = new HemisphereLight(
  lightManager.hemisphereSkyColor,
  lightManager.hemisphereGroundColor,
  lightManager.hemisphereIntensity * props.intensity,
)
const directionalLight = new DirectionalLight(
  lightManager.directionalColor,
  lightManager.directionalIntensity * props.intensity,
)

directionalLight.position.set(...lightManager.directionalPosition)

watch(
  () => props.intensity,
  (intensity) => {
    hemisphereLight.intensity = lightManager.hemisphereIntensity * intensity
    directionalLight.intensity = lightManager.directionalIntensity * intensity
  },
)
</script>
