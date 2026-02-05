<template>
  <div class="gantt-task-canvas" ref="canvasRef" :style="{ height: `${props.totalHeight}px` }">
    <div class="gantt-task-canvas-inner" :style="canvasStyle">
      <div
        v-for="(task, index) in visibleTasks"
        :key="task.id"
        class="gantt-task-row"
        :style="getRowStyle(index)"
      >
        <div
          class="gantt-task-bar"
          :style="getTaskBarStyle(task, index)"
          @mousedown="(e) => handleTaskDrag(e, task, 'move')"
        >
          <div
            class="gantt-task-bar-resize gantt-task-bar-resize-start"
            @mousedown.stop="(e) => handleTaskDrag(e, task, 'resize-start')"
          ></div>
          <div class="gantt-task-bar-content">
            <span class="gantt-task-bar-name">{{ task.name }}</span>
            <span v-if="showProgress && task.progress !== undefined" class="gantt-task-bar-progress">
              {{ Math.round(task.progress * 100) }}%
            </span>
          </div>
          <div
            v-if="showProgress && task.progress !== undefined"
            class="gantt-task-bar-progress-bar"
            :style="{ width: `${task.progress * 100}%` }"
          ></div>
          <div
            class="gantt-task-bar-resize gantt-task-bar-resize-end"
            @mousedown.stop="(e) => handleTaskDrag(e, task, 'resize-end')"
          ></div>
        </div>
      </div>
      <div
        v-for="marker in visibleGridLines"
        :key="'grid-' + marker.position"
        class="gantt-grid-line"
        :style="{ left: `${marker.position}px` }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GanttTask } from './types'

interface TimeMarker {
  date: Date
  label: string
  position: number
}

const props = defineProps<{
  tasks: GanttTask[]
  visibleRange: { start: number; end: number }
  offsetY: number
  scrollLeft: number
  rowHeight: number
  taskBarHeight: number
  showProgress: boolean
  getTaskBarPosition: (task: GanttTask, index: number) => { left: number; width: number }
  markers: TimeMarker[]
  taskColor?: string
  totalHeight?: number
}>()

const emit = defineEmits<{
  (e: 'taskDragStart', event: MouseEvent, task: GanttTask, type: 'move' | 'resize-start' | 'resize-end'): void
}>()

const canvasRef = ref<HTMLElement | null>(null)

const visibleTasks = computed(() => {
  return props.tasks.slice(props.visibleRange.start, props.visibleRange.end)
})

const visibleGridLines = computed(() => {
  return props.markers.filter(m => m.position >= -props.scrollLeft)
})

const canvasStyle = computed(() => ({
  transform: `translateY(${props.offsetY}px) translateX(${-props.scrollLeft}px)`
}))

const getRowStyle = (index: number) => {
  const actualIndex = props.visibleRange.start + index
  return {
    height: `${props.rowHeight}px`,
    top: `${actualIndex * props.rowHeight}px`
  }
}

const getTaskBarStyle = (task: GanttTask, index: number) => {
  const position = props.getTaskBarPosition(task, props.visibleRange.start + index)
  const color = props.taskColor || task.color || '#3b82f6'
  
  return {
    left: `${position.left}px`,
    width: `${position.width}px`,
    height: `${props.taskBarHeight}px`,
    top: `${(props.rowHeight - props.taskBarHeight) / 2}px`,
    backgroundColor: color,
    borderColor: color
  }
}

const handleTaskDrag = (
  event: MouseEvent,
  task: GanttTask,
  type: 'move' | 'resize-start' | 'resize-end'
) => {
  emit('taskDragStart', event, task, type)
}
</script>

<style scoped>
.gantt-task-canvas {
  position: relative;
  overflow: hidden;
  background: #fff;
  height: 100%;
  min-height: 100%;
}

.gantt-task-canvas-inner {
  position: relative;
  width: 100%;
  height: 100%;
}

.gantt-task-row {
  position: absolute;
  left: 0;
  right: 0;
  border-bottom: 1px solid #f1f5f9;
}

.gantt-task-bar {
  position: absolute;
  display: flex;
  align-items: center;
  padding: 0 8px;
  border-radius: 4px;
  cursor: grab;
  user-select: none;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s, transform 0.1s;
}

.gantt-task-bar:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.gantt-task-bar:active {
  cursor: grabbing;
}

.gantt-task-bar-content {
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 1;
  color: white;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gantt-task-bar-progress-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px 0 0 4px;
}

.gantt-task-bar-resize {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 8px;
  cursor: ew-resize;
  z-index: 2;
}

.gantt-task-bar-resize-start {
  left: 0;
}

.gantt-task-bar-resize-end {
  right: 0;
}

.gantt-task-bar-resize:hover {
  background: rgba(255, 255, 255, 0.3);
}

.gantt-grid-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: #e2e8f0;
  pointer-events: none;
}
</style>
