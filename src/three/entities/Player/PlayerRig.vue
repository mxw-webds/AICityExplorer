<template>
  <FPSControllerBridge
    :camera="camera"
    :colliders="colliders"
  />
</template>

<script setup lang="ts">
import type { PerspectiveCamera } from 'three'

import type { CollisionBox } from '../../../types/collision'
import FPSControllerBridge from '../../controls/FPSController/FPSControllerBridge.vue'

defineProps<{
  camera: PerspectiveCamera
  colliders: CollisionBox[]
}>()
</script>
