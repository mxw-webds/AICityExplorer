<template>
  <section class="landmark-debug-panel">
    <h2>Landmark Debug</h2>
    <dl>
      <div>
        <dt>Loaded Landmark</dt>
        <dd>{{ state.loadedLandmark }}</dd>
      </div>
      <div>
        <dt>Distance</dt>
        <dd>{{ formattedDistance }}m</dd>
      </div>
      <div>
        <dt>LOD Level</dt>
        <dd>{{ state.lodLevel }}</dd>
      </div>
      <div>
        <dt>GLTF Status</dt>
        <dd>{{ state.gltfStatus }}</dd>
      </div>
      <div>
        <dt>Active</dt>
        <dd>{{ state.activeCount }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import type { LandmarkDebugState } from '../../core/landmark/LandmarkManager'

const props = defineProps<{
  state: LandmarkDebugState
}>()

const formattedDistance = computed(() => props.state.distance.toFixed(1))
</script>

<style scoped>
.landmark-debug-panel {
  position: absolute;
  right: 24px;
  top: 214px;
  width: 210px;
  padding: 12px;
  border: 1px solid rgba(255, 92, 216, 0.28);
  border-radius: 8px;
  background: rgba(9, 12, 24, 0.78);
  color: #ffffff;
  font-size: 12px;
  backdrop-filter: blur(18px);
}

.landmark-debug-panel h2 {
  margin: 0 0 8px;
  color: #ff7ce5;
  font-size: 13px;
}

.landmark-debug-panel dl {
  display: grid;
  gap: 6px;
  margin: 0;
}

.landmark-debug-panel div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.landmark-debug-panel dt {
  color: #9ca8bd;
}

.landmark-debug-panel dd {
  margin: 0;
  color: #ffffff;
  text-align: right;
}
</style>

