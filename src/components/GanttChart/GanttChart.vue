<template>
  <div class="gantt-chart" ref="ganttContainer">
    <div class="gantt-chart-container">
      <div class="gantt-chart-left" :style="{ width: `${leftPanelWidth}px` }">
        <TaskTable
          :tasks="flatTasks"
          :visibleRange="virtualScroll.visibleItems"
          :offsetY="virtualScroll.offsetY.value"
          :rowHeight="options.rowHeight"
          :headerHeight="options.headerHeight"
          :totalHeight="totalHeight"
        />
      </div>
      <div class="gantt-chart-right" ref="rightPanel">
        <div class="gantt-chart-right-header" :style="{ height: `${options.headerHeight}px` }">
          <TimeAxis
            :markers="timeMarkers"
            :scrollLeft="horizontalScroll"
            :headerHeight="options.headerHeight"
            :totalWidth="totalCanvasWidth"
          />
        </div>
        <div
          class="gantt-chart-right-body"
          ref="scrollContainer"
          @scroll="handleVerticalScroll"
        >
          <div class="gantt-chart-right-body-inner" :style="{ height: `${totalHeight}px` }">
            <TaskCanvas
              :tasks="flatTasks"
              :visibleRange="virtualScroll.visibleItems"
              :offsetY="virtualScroll.offsetY.value"
              :scrollLeft="horizontalScroll"
              :rowHeight="options.rowHeight"
              :taskBarHeight="options.taskBarHeight"
              :showProgress="options.showProgress"
              :getTaskBarPosition="getTaskBarPosition"
              :markers="timeMarkers"
              :totalHeight="totalHeight"
              @taskDragStart="handleTaskDragStart"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="gantt-chart-hscroll" ref="horizontalScrollbar">
      <div class="gantt-chart-hscroll-track" :style="{ width: `${totalCanvasWidth}px` }"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import TaskTable from './TaskTable.vue'
import TaskCanvas from './TaskCanvas.vue'
import TimeAxis from './TimeAxis.vue'
import { useTimeScale } from './composables/useTimeScale'
import { useVirtualScroll } from './composables/useVirtualScroll'
import { useDrag } from './composables/useDrag'
import type { GanttTask, GanttOptions } from './types'

const props = withDefaults(defineProps<{
  tasks: GanttTask[]
  options?: Partial<GanttOptions>
  leftPanelWidth?: number
}>(), {
  options: () => ({
    rowHeight: 48,
    headerHeight: 48,
    taskBarHeight: 32,
    columnWidth: 40,
    snapInterval: 1440,
    showProgress: true
  }),
  leftPanelWidth: 320
})

const emit = defineEmits<{
  (e: 'taskUpdate', task: GanttTask): void
}>()

const ganttContainer = ref<HTMLElement | null>(null)
const rightPanel = ref<HTMLElement | null>(null)
const scrollContainer = ref<HTMLElement | null>(null)
const horizontalScrollbar = ref<HTMLElement | null>(null)

const horizontalScroll = ref(0)

const flatTasks = computed(() => props.tasks)
const taskCount = computed(() => flatTasks.value.length)

const defaultOptions: GanttOptions = {
  rowHeight: 48,
  headerHeight: 48,
  taskBarHeight: 32,
  columnWidth: 40,
  snapInterval: 1440,
  showProgress: true,
  ...props.options
}

const options = computed(() => defaultOptions)

const minDate = computed(() => {
  if (flatTasks.value.length === 0) return new Date()
  const dates = flatTasks.value.map(t => new Date(t.startDate).getTime())
  const min = new Date(Math.min(...dates))
  min.setDate(min.getDate() - 7)
  return min
})

const maxDate = computed(() => {
  if (flatTasks.value.length === 0) return new Date()
  const dates = flatTasks.value.map(t => new Date(t.endDate).getTime())
  const max = new Date(Math.max(...dates))
  max.setDate(max.getDate() + 14)
  return max
})

const timeScale = useTimeScale(options.value)
const virtualScroll = useVirtualScroll(taskCount, options.value.rowHeight)

const totalCanvasWidth = computed(() => {
  return timeScale.calculateTotalWidth(minDate.value, maxDate.value)
})

const totalHeight = computed(() => {
  return taskCount.value * options.value.rowHeight
})

const timeMarkers = computed(() => {
  return timeScale.generateTimeMarkers(minDate.value, maxDate.value, {
    unit: 'day',
    count: 1,
    format: 'MM-DD'
  })
})

const getTaskBarPosition = (task: GanttTask, index: number) => {
  const style = timeScale.getTaskBarStyle(
    new Date(task.startDate),
    new Date(task.endDate),
    minDate.value,
    index
  )
  return {
    left: style.left,
    width: style.width
  }
}

const drag = useDrag(
  timeScale.snapPositionToDate,
  timeScale.pixelToDate,
  () => minDate.value,
  options.value.snapInterval
)

const handleTaskDragStart = (
  event: MouseEvent,
  task: GanttTask,
  type: 'move' | 'resize-start' | 'resize-end'
) => {
  drag.startDrag(event, task, type)
}

watch(() => drag.dragState.value.currentX, () => {
  if (drag.dragState.value.isDragging && drag.dragState.value.taskId) {
    const snapped = drag.getSnappedDates(horizontalScroll.value)
    if (snapped) {
      const taskIndex = flatTasks.value.findIndex(t => t.id === drag.dragState.value.taskId)
      if (taskIndex !== -1) {
        const task = flatTasks.value[taskIndex]
        emit('taskUpdate', {
          ...task,
          startDate: snapped.startDate,
          endDate: snapped.endDate
        })
      }
    }
  }
})

const handleVerticalScroll = (event: Event) => {
  const target = event.target as HTMLElement
  virtualScroll.scrollTop.value = target.scrollTop
}

const handleHorizontalScroll = () => {
  if (horizontalScrollbar.value) {
    horizontalScroll.value = horizontalScrollbar.value.scrollLeft
    timeScale.setScrollLeft(horizontalScroll.value)
  }
}

onMounted(() => {
  if (scrollContainer.value) {
    virtualScroll.setScrollContainer(scrollContainer.value)
    virtualScroll.observeContainerHeight(scrollContainer.value)
    const initialHeight = scrollContainer.value.clientHeight || 400
    virtualScroll.updateContainerHeight(initialHeight)
  }

  if (horizontalScrollbar.value) {
    horizontalScrollbar.value.addEventListener('scroll', handleHorizontalScroll)
  }

  if (rightPanel.value) {
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault()
        if (horizontalScrollbar.value) {
          horizontalScrollbar.value.scrollLeft += e.deltaX
        }
      }
    }
    rightPanel.value.addEventListener('wheel', onWheel, { passive: false })
  }
})

onUnmounted(() => {
  drag.cleanup()
  if (horizontalScrollbar.value) {
    horizontalScrollbar.value.removeEventListener('scroll', handleHorizontalScroll)
  }
})

watch(() => virtualScroll.scrollTop.value, (newTop) => {
  if (scrollContainer.value && scrollContainer.value.scrollTop !== newTop) {
    scrollContainer.value.scrollTop = newTop
  }
})
</script>

<style scoped>
.gantt-chart {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.gantt-chart-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.gantt-chart-left {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.gantt-chart-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.gantt-chart-right-header {
  flex-shrink: 0;
  overflow: hidden;
}

.gantt-chart-right-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.gantt-chart-right-body-inner {
  position: relative;
}

.gantt-chart-hscroll {
  height: 12px;
  overflow-x: auto;
  overflow-y: hidden;
  background: #f1f5f9;
  border-top: 1px solid #e2e8f0;
}

.gantt-chart-hscroll-track {
  height: 1px;
}

.gantt-chart-hscroll::-webkit-scrollbar {
  height: 12px;
}

.gantt-chart-hscroll::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.gantt-chart-hscroll::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 6px;
  border: 2px solid #f1f5f9;
}

.gantt-chart-hscroll::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.gantt-chart-right-body::-webkit-scrollbar {
  width: 12px;
}

.gantt-chart-right-body::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.gantt-chart-right-body::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 6px;
  border: 2px solid #f1f5f9;
}

.gantt-chart-right-body::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
