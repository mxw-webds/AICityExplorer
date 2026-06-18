<template>
  <section class="gltf-debug">
    <p>GLTF Debug</p>
    <dl>
      <div>
        <dt>Loaded Models</dt>
        <dd>{{ stats.loadedModels }}</dd>
      </div>
      <div>
        <dt>Active Models</dt>
        <dd>{{ stats.activeModels }}</dd>
      </div>
      <div>
        <dt>Memory Usage</dt>
        <dd>{{ stats.memoryUsage }}</dd>
      </div>
      <div>
        <dt>LOD State</dt>
        <dd>LOD0 {{ stats.lodState.LOD0 }} / LOD1 {{ stats.lodState.LOD1 }} / LOD2 {{ stats.lodState.LOD2 }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import type { GLTFBuildingRuntimeStats } from '../../core/assets/GLTFBuildingRuntime'

defineProps<{
  stats: GLTFBuildingRuntimeStats
}>()
</script>

<style scoped>
.gltf-debug {
  position: absolute;
  right: 24px;
  bottom: 24px;
  z-index: 4;
  width: 240px;
  padding: 12px;
  border: 1px solid rgba(125, 211, 252, 0.28);
  border-radius: 8px;
  background: rgba(8, 13, 24, 0.76);
  color: #ffffff;
  backdrop-filter: blur(14px);
}

p,
dl,
dd {
  margin: 0;
}

p {
  color: #67e8f9;
  font-size: 12px;
  font-weight: 700;
}

dl {
  display: grid;
  gap: 6px;
  margin-top: 8px;
}

div {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  font-size: 12px;
}

dt {
  color: #aab3c5;
}

dd {
  color: #ffffff;
  text-align: right;
}
</style>
