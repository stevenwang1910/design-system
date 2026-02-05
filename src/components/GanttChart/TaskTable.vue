<template>
  <div class="gantt-task-table" ref="tableRef" :style="{ height: `${props.totalHeight}px` }">
    <div class="gantt-task-table-header" :style="headerStyle">
      <div class="gantt-task-table-header-cell">任务名称</div>
      <div class="gantt-task-table-header-cell">开始时间</div>
      <div class="gantt-task-table-header-cell">结束时间</div>
    </div>
    <div class="gantt-task-table-body" :style="bodyStyle">
      <div
        v-for="(task, index) in visibleTasks"
        :key="task.id"
        class="gantt-task-table-row"
        :style="getRowStyle(index)"
      >
        <div class="gantt-task-table-cell gantt-task-name">
          <span class="gantt-task-indicator" :style="{ backgroundColor: task.color || '#3b82f6' }"></span>
          <span class="gantt-task-text">{{ task.name }}</span>
        </div>
        <div class="gantt-task-table-cell gantt-task-date">
          {{ formatDate(task.startDate) }}
        </div>
        <div class="gantt-task-table-cell gantt-task-date">
          {{ formatDate(task.endDate) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GanttTask } from './types'

const props = defineProps<{
  tasks: GanttTask[]
  visibleRange: { start: number; end: number }
  offsetY: number
  rowHeight: number
  headerHeight: number
  totalHeight?: number
}>()

const tableRef = ref<HTMLElement | null>(null)

const visibleTasks = computed(() => {
  return props.tasks.slice(props.visibleRange.start, props.visibleRange.end)
})

const headerStyle = computed(() => ({
  height: `${props.headerHeight}px`
}))

const bodyStyle = computed(() => ({
  transform: `translateY(${props.offsetY}px)`
}))

const getRowStyle = (index: number) => {
  const actualIndex = props.visibleRange.start + index
  return {
    height: `${props.rowHeight}px`,
    top: `${actualIndex * props.rowHeight}px`
  }
}

const formatDate = (date: Date): string => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
</script>

<style scoped>
.gantt-task-table {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 2px solid #e2e8f0;
  overflow: hidden;
  height: 100%;
  min-height: 100%;
}

.gantt-task-table-header {
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.gantt-task-table-header-cell {
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.gantt-task-table-header-cell:first-child {
  flex: 2;
}

.gantt-task-table-header-cell {
  flex: 1;
  min-width: 100px;
}

.gantt-task-table-body {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.gantt-task-table-row {
  position: absolute;
  left: 0;
  right: 0;
  display: flex;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.15s;
}

.gantt-task-table-row:hover {
  background-color: #f8fafc;
}

.gantt-task-table-cell {
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 13px;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gantt-task-table-cell:first-child {
  flex: 2;
}

.gantt-task-table-cell {
  flex: 1;
  min-width: 100px;
}

.gantt-task-name {
  gap: 8px;
}

.gantt-task-indicator {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.gantt-task-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gantt-task-date {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, monospace;
  font-size: 12px;
  color: #64748b;
}
</style>
