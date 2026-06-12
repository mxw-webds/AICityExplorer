<template>
  <TresGroup :position="[building.position.x, 0, building.position.z]">
    <TresMesh :position="[0, building.size.y / 2, 0]">
      <TresBoxGeometry :args="[building.size.x, building.size.y, building.size.z]" />
      <TresMeshStandardMaterial
        :color="building.color"
        :emissive="building.accentColor"
        :emissive-intensity="getEmissiveIntensity(building.type)"
        :metalness="0.08"
        :roughness="0.78"
      />
    </TresMesh>

    <template
      v-for="detailGroup in detailGroups"
      :key="detailGroup"
    >
      <TresMesh
        v-for="floor in floors"
        :key="floor.id"
        :position="[0, floor.height, building.size.z / 2 + DETAIL_OFFSET]"
        :scale="detailScale"
      >
        <TresBoxGeometry :args="[building.size.x + 0.08, 0.035, 0.035]" />
        <TresMeshBasicMaterial
          :color="lineColor"
          :opacity="detailOpacity"
          transparent
        />
      </TresMesh>

      <TresMesh
        v-for="window in windows"
        :key="window.id"
        :position="window.position"
        :scale="detailScale"
      >
        <TresBoxGeometry :args="window.size" />
        <TresMeshBasicMaterial
          :color="building.accentColor"
          :opacity="detailOpacity"
          transparent
        />
      </TresMesh>
    </template>

    <TresMesh :position="[0, 0.45, building.size.z / 2 + DETAIL_OFFSET]">
      <TresBoxGeometry :args="[building.size.x * 0.34, 0.9, 0.06]" />
      <TresMeshBasicMaterial :color="building.accentColor" />
    </TresMesh>

    <TresMesh
      v-if="building.facade.hasNeonStripe"
      :position="[building.size.x / 2 + DETAIL_OFFSET, building.size.y * 0.52, 0]"
    >
      <TresBoxGeometry :args="[0.08, building.size.y * 0.86, 0.08]" />
      <TresMeshBasicMaterial :color="building.accentColor" />
    </TresMesh>

    <TresMesh :position="[0, building.size.y + roofHeight / 2, 0]">
      <TresBoxGeometry :args="roofSize" />
      <TresMeshStandardMaterial
        :color="roofColor"
        :emissive="building.accentColor"
        :emissive-intensity="0.025"
        :roughness="0.72"
      />
    </TresMesh>

    <TresMesh
      v-if="building.facade.roofStyle === 'crown'"
      :position="[0, building.size.y + roofHeight + 0.12, 0]"
    >
      <TresBoxGeometry :args="[building.size.x * 0.82, 0.18, building.size.z * 0.82]" />
      <TresMeshBasicMaterial :color="building.accentColor" />
    </TresMesh>

    <TresMesh
      v-if="building.facade.roofStyle === 'antenna'"
      :position="[0, building.size.y + roofHeight + 0.65, 0]"
    >
      <TresBoxGeometry :args="[0.08, 1.3, 0.08]" />
      <TresMeshBasicMaterial :color="building.accentColor" />
    </TresMesh>
  </TresGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Vector3Tuple } from 'three'

import type { GeneratedBuilding } from '../../../types/generatedWorld'
import { mixColor } from '../../utils/colorUtils'

const DETAIL_OFFSET = 0.035
const detailGroups = ['facade']

const props = defineProps<{
  building: GeneratedBuilding
  detailLevel: 'full' | 'simple'
}>()

interface WindowDetail {
  id: string
  position: Vector3Tuple
  size: Vector3Tuple
}

const floorHeight = computed(() => props.building.size.y / props.building.facade.floorCount)

interface FloorDetail {
  id: string
  height: number
}

const floors = computed<FloorDetail[]>(() => {
  return Array.from({ length: props.building.facade.floorCount - 1 }, (_, index) => {
    return {
      id: `${props.building.id}-floor-${index}`,
      height: (index + 1) * floorHeight.value,
    }
  })
})

const windows = computed<WindowDetail[]>(() => {
  const details: WindowDetail[] = []
  const columns = props.building.facade.windowColumns

  floors.value.forEach((floor, floorIndex) => {
    for (let column = 0; column < columns; column += 1) {
      const x = getWindowX(column, columns)
      const z = getWindowZ(column, columns)
      const frontId = `${props.building.id}-front-${floorIndex}-${column}`
      const sideId = `${props.building.id}-side-${floorIndex}-${column}`

      details.push({
        id: frontId,
        position: [
          x,
          floor.height - floorHeight.value * 0.36,
          props.building.size.z / 2 + DETAIL_OFFSET,
        ],
        size: [0.42, 0.55, 0.05],
      })
      details.push({
        id: sideId,
        position: [
          props.building.size.x / 2 + DETAIL_OFFSET,
          floor.height - floorHeight.value * 0.36,
          z,
        ],
        size: [0.05, 0.55, 0.42],
      })
    }
  })

  return details
})

const lineColor = computed(() => mixColor(props.building.accentColor, '#FFFFFF', 0.35))

const roofColor = computed(() => mixColor(props.building.color, '#FFFFFF', 0.08))

const roofHeight = computed(() => {
  if (props.building.facade.roofStyle === 'antenna') return 1.8
  if (props.building.facade.roofStyle === 'crown') return 1.2

  return 0.45
})

const roofSize = computed<Vector3Tuple>(() => {
  if (props.building.facade.roofStyle === 'antenna') return [0.28, roofHeight.value, 0.28]
  if (props.building.facade.roofStyle === 'crown') {
    return [props.building.size.x * 0.72, roofHeight.value, props.building.size.z * 0.72]
  }

  return [props.building.size.x * 0.92, roofHeight.value, props.building.size.z * 0.92]
})

const detailOpacity = computed(() => (props.detailLevel === 'full' ? 1 : 0))

const detailScale = computed<Vector3Tuple>(() => {
  return props.detailLevel === 'full' ? [1, 1, 1] : [0.001, 0.001, 0.001]
})

function getEmissiveIntensity(type: GeneratedBuilding['type']): number {
  return type === 'tower' || type === 'office' ? 0.08 : 0.025
}

function getWindowX(column: number, columns: number): number {
  if (columns === 1) return 0

  const usableWidth = props.building.size.x * 0.64
  const step = usableWidth / (columns - 1)

  return -usableWidth / 2 + step * column
}

function getWindowZ(column: number, columns: number): number {
  if (columns === 1) return 0

  const usableDepth = props.building.size.z * 0.64
  const step = usableDepth / (columns - 1)

  return -usableDepth / 2 + step * column
}
</script>
