<template>
  <TresGroup>
    <GLTFLandmarkInstance
      v-for="landmark in landmarks"
      :key="landmark.definition.id"
      :landmark="landmark"
      @status="handleStatus"
    />
  </TresGroup>
</template>

<script setup lang="ts">
import type { ActiveLandmark, LandmarkLoadStatus } from '../../../core/landmark/LandmarkManager'
import GLTFLandmarkInstance from './GLTFLandmarkInstance.vue'

defineProps<{
  landmarks: ActiveLandmark[]
}>()

const emit = defineEmits<{
  status: [id: string, status: LandmarkLoadStatus]
}>()

function handleStatus(id: string, status: LandmarkLoadStatus): void {
  emit('status', id, status)
}
</script>

