<template>
  <TresGroup />
</template>

<script setup lang="ts">
import { useLoop, useTres } from '@tresjs/core'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { Vector2, WebGLRenderer } from 'three'
import type { Camera, Scene } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { VisualPolishState } from '../../../core/visual-polish'

const props = defineProps<{
  state: VisualPolishState
}>()

const { renderer, scene, camera } = useTres()
const { render } = useLoop()
const webGLRenderer = getWebGLRenderer()
const composer = new EffectComposer(webGLRenderer)
const renderPass = new RenderPass(scene.value as Scene, camera.value as Camera)
const bloomPass = new UnrealBloomPass(
  new Vector2(webGLRenderer.domElement.width, webGLRenderer.domElement.height),
  props.state.postProcessing.bloomStrength,
  props.state.postProcessing.bloomRadius,
  props.state.postProcessing.bloomThreshold,
)

composer.addPass(renderPass)
composer.addPass(bloomPass)
syncBloom()

render((notifySuccess) => {
  if (!camera.value) {
    notifySuccess()
    return
  }

  renderPass.camera = camera.value
  composer.render()
  notifySuccess()
})

watch(
  () => props.state.postProcessing,
  () => {
    syncBloom()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  composer.dispose()
})

function syncBloom(): void {
  const postProcessing = props.state.postProcessing
  const rect = webGLRenderer.domElement.getBoundingClientRect()
  const width = Math.max(rect.width, webGLRenderer.domElement.width)
  const height = Math.max(rect.height, webGLRenderer.domElement.height)

  bloomPass.strength = postProcessing.bloomStrength
  bloomPass.radius = postProcessing.bloomRadius
  bloomPass.threshold = postProcessing.bloomThreshold
  webGLRenderer.toneMappingExposure = postProcessing.toneMappingExposure
  composer.setSize(width, height)
}

function getWebGLRenderer(): WebGLRenderer {
  if (renderer instanceof WebGLRenderer) {
    return renderer
  }

  throw new Error('BloomComposerBridge requires a WebGLRenderer.')
}
</script>
