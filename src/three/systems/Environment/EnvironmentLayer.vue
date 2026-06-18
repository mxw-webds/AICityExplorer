<template>
  <primitive :object="root">
    <SkyDome
      :bottom-color="state.sky.bottomColor"
      :top-color="state.sky.topColor"
    />
    <StarField
      :color="state.sky.starColor"
      :count="state.sky.starCount"
      :seed="seed"
    />
    <CelestialBodies :sky="state.sky" />
    <EnvironmentLights :lighting="state.lighting" />
    <VolumetricFogLayer
      :camera="camera"
      :fog="state.cinematic.fog"
    />
    <EnvironmentParticles
      :camera="camera"
      :particle="state.particle"
      :seed="seed"
    />
    <ScreenRainLayer
      :camera="camera"
      :seed="seed"
      :weather="state.cinematic.weather"
    />
    <PostProcessingOverlay
      :camera="camera"
      :post-processing="state.cinematic.postProcessing"
    />
  </primitive>
</template>

<script setup lang="ts">
import { Group, type PerspectiveCamera } from 'three'

import type { EnvironmentState } from '../../../core/environment'
import CelestialBodies from './CelestialBodies.vue'
import EnvironmentLights from './EnvironmentLights.vue'
import EnvironmentParticles from './EnvironmentParticles.vue'
import PostProcessingOverlay from './PostProcessingOverlay.vue'
import ScreenRainLayer from './ScreenRainLayer.vue'
import SkyDome from './SkyDome.vue'
import StarField from './StarField.vue'
import VolumetricFogLayer from './VolumetricFogLayer.vue'

defineProps<{
  state: EnvironmentState
  seed: number
  camera: PerspectiveCamera
}>()

const root = new Group()
</script>
