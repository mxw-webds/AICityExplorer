<template>
  <TresGroup />
</template>

<script setup lang="ts">
import { useLoop, useTres } from '@tresjs/core'
import { nextTick, onBeforeUnmount, watch } from 'vue'
import type { PerspectiveCamera } from 'three'

import { usePlayerStore } from '../../../stores/playerStore'
import type { CollisionBox } from '../../../types/collision'
import type { Vector3Data } from '../../../types/generatedWorld'
import { FPSController } from './FPSController'

interface PlayerSnapshot {
  position: Vector3Data
  rotation: Vector3Data
}

const STORE_SYNC_INTERVAL_MS = 80

const props = defineProps<{
  camera: PerspectiveCamera
  colliders: CollisionBox[]
}>()

const playerStore = usePlayerStore()
let controller: FPSController | null = null
let pendingSnapshot: PlayerSnapshot | null = null
let lastStoreSyncAt = 0

const { renderer } = useTres()
const { onBeforeRender } = useLoop()

nextTick(() => {
  const canvas = renderer.domElement

  if (!canvas) {
    return
  }

  controller = new FPSController({
    camera: props.camera,
    domElement: canvas,
    getColliders: () => props.colliders,
    onUpdate: (snapshot) => {
      pendingSnapshot = snapshot
    },
  })
  controller.connect()
})

onBeforeRender(({ delta, elapsed }) => {
  controller?.update(delta)
  syncStoreFromController(elapsed * 1_000)
})

watch(
  () =>
    [
      playerStore.position.x,
      playerStore.position.y,
      playerStore.position.z,
      playerStore.rotation.x,
      playerStore.rotation.y,
      playerStore.rotation.z,
    ] as const,
  () => {
    syncCameraFromStore()
  },
)

onBeforeUnmount(() => {
  controller?.disconnect()
  flushPendingSnapshot()
})

function syncCameraFromStore(): void {
  props.camera.position.set(playerStore.position.x, playerStore.position.y, playerStore.position.z)
  props.camera.rotation.set(playerStore.rotation.x, playerStore.rotation.y, playerStore.rotation.z)
}

function syncStoreFromController(now: number): void {
  if (!pendingSnapshot || now - lastStoreSyncAt < STORE_SYNC_INTERVAL_MS) {
    return
  }

  flushPendingSnapshot()
  lastStoreSyncAt = now
}

function flushPendingSnapshot(): void {
  if (!pendingSnapshot) {
    return
  }

  playerStore.position = pendingSnapshot.position
  playerStore.rotation = pendingSnapshot.rotation
  pendingSnapshot = null
}
</script>
