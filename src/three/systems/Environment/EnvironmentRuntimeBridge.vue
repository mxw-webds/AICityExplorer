<template>
  <TresGroup />
</template>

<script setup lang="ts">
import { useLoop } from '@tresjs/core'

const emit = defineEmits<{
  tick: [delta: number]
}>()

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  emit('tick', delta)
})
</script>
