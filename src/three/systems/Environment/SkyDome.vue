<template>
  <TresMesh :scale="sky.scale">
    <TresSphereGeometry :args="sky.geometryArgs" />
    <TresShaderMaterial
      :depth-write="false"
      :fragment-shader="sky.fragmentShader"
      :side="sky.side"
      :uniforms="sky.uniforms"
      :vertex-shader="sky.vertexShader"
    />
  </TresMesh>
</template>

<script setup lang="ts">
import { watch } from 'vue'

import { SkySystem } from './SkySystem'

const props = defineProps<{
  bottomColor?: string
  topColor?: string
}>()

const sky = new SkySystem(props.topColor, props.bottomColor)

watch(
  () => [props.topColor, props.bottomColor] as const,
  ([topColor, bottomColor]) => {
    if (topColor) {
      sky.uniforms.topColor.value.set(topColor)
    }

    if (bottomColor) {
      sky.uniforms.bottomColor.value.set(bottomColor)
    }
  },
)
</script>
