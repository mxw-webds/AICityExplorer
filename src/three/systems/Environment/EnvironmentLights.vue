<template>
  <primitive :object="ambientLight" />
  <primitive :object="hemisphereLight" />
  <primitive :object="directionalLight" />
</template>

<script setup lang="ts">
import { AmbientLight, Color, DirectionalLight, HemisphereLight } from 'three'
import { watch } from 'vue'

import type { LightingConfig } from '../../../core/environment'

const props = defineProps<{
  lighting: LightingConfig
}>()

const ambientLight = new AmbientLight(
  props.lighting.ambientColor,
  props.lighting.ambientIntensity,
)
const hemisphereLight = new HemisphereLight(
  props.lighting.hemisphereSkyColor,
  props.lighting.hemisphereGroundColor,
  props.lighting.hemisphereIntensity,
)
const directionalLight = new DirectionalLight(
  props.lighting.directionalColor,
  props.lighting.directionalIntensity,
)

directionalLight.position.set(...props.lighting.directionalPosition)

watch(
  () => props.lighting,
  (lighting) => {
    ambientLight.color = new Color(lighting.ambientColor)
    ambientLight.intensity = lighting.ambientIntensity
    hemisphereLight.color = new Color(lighting.hemisphereSkyColor)
    hemisphereLight.groundColor = new Color(lighting.hemisphereGroundColor)
    hemisphereLight.intensity = lighting.hemisphereIntensity
    directionalLight.color = new Color(lighting.directionalColor)
    directionalLight.intensity = lighting.directionalIntensity
    directionalLight.position.set(...lighting.directionalPosition)
  },
)
</script>
