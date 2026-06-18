<template>
  <primitive :object="mesh" />
</template>

<script setup lang="ts">
import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { PerspectiveCamera } from 'three'
import { onBeforeUnmount, watch } from 'vue'

import type { PostProcessingConfig } from '../../../core/environment'

const props = defineProps<{
  camera: PerspectiveCamera
  postProcessing: PostProcessingConfig
}>()

const geometry = new PlaneGeometry(2, 2)
const material = new ShaderMaterial({
  blending: AdditiveBlending,
  depthTest: false,
  depthWrite: false,
  transparent: true,
  uniforms: {
    bloomStrength: { value: props.postProcessing.bloomStrength },
    vignetteStrength: { value: props.postProcessing.vignetteStrength },
    saturation: { value: props.postProcessing.saturation },
  },
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    uniform float bloomStrength;
    uniform float vignetteStrength;
    uniform float saturation;
    varying vec2 vUv;

    void main() {
      float distanceFromCenter = distance(vUv, vec2(0.5));
      float bloom = smoothstep(0.72, 0.0, distanceFromCenter) * bloomStrength * 0.08;
      float vignette = smoothstep(0.42, 0.82, distanceFromCenter) * vignetteStrength * 0.2;
      vec3 bloomColor = vec3(0.58, 0.72, 1.0) * bloom * saturation;
      vec3 edgeColor = vec3(0.08, 0.04, 0.16) * vignette;
      gl_FragColor = vec4(bloomColor - edgeColor, max(bloom, vignette));
    }
  `,
})
const mesh = new Mesh(geometry, material)

mesh.frustumCulled = false

watch(
  () => props.postProcessing,
  (postProcessing) => {
    material.uniforms.bloomStrength.value = postProcessing.bloomStrength
    material.uniforms.vignetteStrength.value = postProcessing.vignetteStrength
    material.uniforms.saturation.value = postProcessing.saturation
  },
  { deep: true },
)

onBeforeUnmount(() => {
  geometry.dispose()
  material.dispose()
})
</script>
