<template>
  <div class="gantt-time-axis" ref="axisContainer">
    <div class="gantt-time-axis-header" :style="headerStyle">
      <div
        v-for="marker in visibleMarkers"
        :key="marker.label + marker.position"
        class="gantt-time-marker"
        :style="getMarkerStyle(marker)"
      >
        <span class="gantt-time-marker-label">{{ marker.label }}</span>
        <div class="gantt-time-marker-line"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface TimeMarker {
  date: Date
  label: string
  position: number
}

const props = defineProps<{
  markers: TimeMarker[]
  scrollLeft: number
  headerHeight: number
  totalWidth: number
}>()

const axisContainer = ref<HTMLElement | null>(null)

const headerStyle = computed(() => ({
  height: `${props.headerHeight}px`,
  width: `${props.totalWidth}px`,
  transform: `translateX(${props.scrollLeft}px)`
}))

const visibleMarkers = computed(() => {
  return props.markers
})

const getMarkerStyle = (marker: TimeMarker) => ({
  left: `${marker.position}px`
})
</script>

<style scoped>
.gantt-time-axis {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
}

.gantt-time-axis-header {
  position: relative;
  display: flex;
  align-items: flex-end;
}

.gantt-time-marker {
  position: absolute;
  bottom: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding-bottom: 4px;
}

.gantt-time-marker-label {
  font-size: 12px;
  color: #64748b;
  white-space: nowrap;
  transform: translateX(-50%);
}

.gantt-time-marker-line {
  width: 1px;
  height: 8px;
  background: #cbd5e1;
  margin-top: 4px;
  margin-left: -0.5px;
}
</style>
