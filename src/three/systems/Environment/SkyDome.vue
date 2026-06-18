<template>
  <primitive :object="skyMesh" />
</template>

<script setup lang="ts">
import { Mesh, ShaderMaterial, SphereGeometry } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import { SkySystem } from './SkySystem'

const props = defineProps<{
  bottomColor?: string
  topColor?: string
}>()

const sky = new SkySystem(props.topColor, props.bottomColor)
const geometry = new SphereGeometry(...sky.geometryArgs)
const material = new ShaderMaterial({
  depthWrite: false,
  fragmentShader: sky.fragmentShader,
  side: sky.side,
  uniforms: sky.uniforms,
  vertexShader: sky.vertexShader,
})
const skyMesh = new Mesh(geometry, material)

skyMesh.scale.set(...sky.scale)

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

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})
</script>
