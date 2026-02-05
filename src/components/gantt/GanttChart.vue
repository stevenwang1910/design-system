<template>
  <div class="gantt-chart" :style="{ height: `${props.height}px` }">
    <div class="gantt-container">
      <!-- 左侧任务表格 -->
      <div class="gantt-table" :style="{ width: `${props.tableWidth}px` }">
        <div class="gantt-table-header" :style="{ height: `${config.headerHeight}px` }">
          <div class="header-cell" v-for="col in props.columns" :key="col.key" :style="{ width: col.width ? `${col.width}px` : 'auto' }">
            {{ col.title }}
          </div>
        </div>
        <div class="gantt-table-body" ref="tableBodyRef" @scroll="onTableScroll">
          <div class="virtual-scroll-spacer" :style="{ height: `${totalHeight}px` }">
            <div class="virtual-scroll-content" :style="{ transform: `translateY(${offsetY}px)` }">
              <div
                v-for="task in visibleTasks"
                :key="task.id"
                class="table-row"
                :style="{ height: `${config.rowHeight}px` }"
              >
                <div
                  class="table-cell"
                  v-for="col in props.columns"
                  :key="col.key"
                  :style="{ width: col.width ? `${col.width}px` : 'auto' }"
                >
                  <template v-if="col.key === 'name'">
                    <span
                      class="expand-icon"
                      v-if="task.children && task.children.length"
                      @click="toggleExpand(task)"
                    >
                      {{ task.collapsed ? '▶' : '▼' }}
                    </span>
                    <span class="indent" v-for="n in getTaskLevel(task)" :key="n"></span>
                    {{ task[col.key] }}
                  </template>
                  <template v-else-if="col.key === 'startDate' || col.key === 'endDate'">
                    {{ formatDate(task[col.key]) }}
                  </template>
                  <template v-else-if="col.key === 'progress'">
                    {{ task.progress || 0 }}%
                  </template>
                  <template v-else>
                    {{ task[col.key] }}
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧时间轴画布 -->
      <div class="gantt-timeline" ref="timelineRef">
        <div class="gantt-timeline-header" :style="{ height: `${config.headerHeight}px` }" ref="timelineHeaderRef">
          <div class="timeline-header-cells" :style="{ width: `${totalWidth}px`, transform: `translateX(${-scrollLeft}px)` }">
            <div
              v-for="cell in headerCells"
              :key="cell.date.getTime()"
              class="timeline-header-cell"
              :style="{ width: `${cell.width}px` }"
            >
              {{ cell.label }}
            </div>
          </div>
        </div>
        <div class="gantt-timeline-body" ref="timelineBodyRef" @scroll="onTimelineScroll">
          <div class="virtual-scroll-spacer" :style="{ height: `${totalHeight}px`, width: `${totalWidth}px` }">
            <div class="virtual-scroll-content" :style="{ transform: `translateY(${offsetY}px)` }">
              <!-- 时间网格线 -->
              <div class="timeline-grid">
                <div
                  v-for="cell in headerCells"
                  :key="`grid-${cell.date.getTime()}`"
                  class="grid-column"
                  :style="{ width: `${cell.width}px` }"
                ></div>
              </div>

              <!-- 任务条 -->
              <div
                v-for="task in visibleTasks"
                :key="task.id"
                class="timeline-row"
                :style="{ height: `${config.rowHeight}px` }"
              >
                <div
                  class="task-bar"
                  :class="{
                    'is-dragging': dragState.isDragging && dragState.taskId === task.id,
                    [`drag-type-${dragState.dragType}`]: dragState.isDragging && dragState.taskId === task.id
                  }"
                  :style="{
                    ...getTaskStyle(task),
                    backgroundColor: task.color || '#3b82f6'
                  }"
                  @mousedown="(e) => onTaskMouseDown(e, task, 'move')"
                >
                  <!-- 左侧拖拽手柄 -->
                  <div
                    class="resize-handle resize-handle-left"
                    @mousedown.stop="(e) => onTaskMouseDown(e, task, 'resize-left')"
                  ></div>

                  <!-- 进度条 -->
                  <div
                    class="task-progress"
                    :style="{ width: `${task.progress || 0}%` }"
                  ></div>

                  <!-- 任务标签 -->
                  <span class="task-label">{{ task.name }}</span>

                  <!-- 右侧拖拽手柄 -->
                  <div
                    class="resize-handle resize-handle-right"
                    @mousedown.stop="(e) => onTaskMouseDown(e, task, 'resize-right')"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import type { GanttTask, TimeScaleConfig, ViewRange, MagneticConfig } from './types';
import { useTimeScale } from './useTimeScale';
import { useVirtualScroll } from './useVirtualScroll';
import { useTaskDrag } from './useTaskDrag';

export interface GanttColumn {
  key: string;
  title: string;
  width?: number;
}

export interface GanttChartProps {
  tasks: GanttTask[];
  columns?: GanttColumn[];
  height?: number;
  tableWidth?: number;
  viewRange: ViewRange;
  timeScale?: Partial<TimeScaleConfig>;
  magnetic?: Partial<MagneticConfig>;
  onTaskUpdate?: (task: GanttTask) => void;
}

const props = withDefaults(defineProps<GanttChartProps>(), {
  columns: () => [
    { key: 'name', title: '任务名称', width: 200 },
    { key: 'startDate', title: '开始时间', width: 120 },
    { key: 'endDate', title: '结束时间', width: 120 },
    { key: 'progress', title: '进度', width: 80 }
  ],
  height: 600,
  tableWidth: 300,
  timeScale: () => ({}),
  magnetic: () => ({})
});

const emit = defineEmits<{
  'update:tasks': [tasks: GanttTask[]];
}>();

// 配置
const config = computed<TimeScaleConfig>(() => ({
  unit: 'day',
  columnWidth: 50,
  headerHeight: 40,
  rowHeight: 40,
  ...props.timeScale
}));

const magneticConfig = computed<MagneticConfig>(() => ({
  enabled: true,
  threshold: 10,
  snapTo: 'day',
  ...props.magnetic
}));

// 响应式数据
const tasksRef = computed(() => props.tasks);
const viewRangeRef = computed(() => props.viewRange);
const configRef = computed(() => config.value);

// DOM 引用
const tableBodyRef = ref<HTMLElement | null>(null);
const timelineBodyRef = ref<HTMLElement | null>(null);
const timelineRef = ref<HTMLElement | null>(null);
const timelineHeaderRef = ref<HTMLElement | null>(null);

// 水平滚动位置
const scrollLeft = ref(0);

// 容器高度
const containerHeight = computed(() => props.height - config.value.headerHeight);

// 时间刻度逻辑
const { totalWidth, headerCells, getPositionByDate, getDateByPosition, formatDate, snapDate } = useTimeScale({
  config: configRef,
  viewRange: viewRangeRef
});

// 虚拟滚动逻辑
const { virtualState, visibleTasks, totalHeight, offsetY, onScroll, scrollToIndex } = useVirtualScroll({
  tasks: tasksRef,
  rowHeight: computed(() => config.value.rowHeight),
  containerHeight: containerHeight,
  bufferSize: 5
});

// 任务拖拽逻辑
const { dragState, onTaskMouseDown, getTaskStyle, getDraggingTask } = useTaskDrag({
  tasks: tasksRef,
  getDateByPosition,
  getPositionByDate,
  snapDate,
  magneticConfig,
  onTaskUpdate: props.onTaskUpdate
});

// 同步滚动状态
let isScrolling = false;

function onTableScroll(e: Event) {
  if (isScrolling) return;
  isScrolling = true;

  const target = e.target as HTMLElement;
  const scrollTop = target.scrollTop;

  // 同步时间轴滚动
  if (timelineBodyRef.value && timelineBodyRef.value.scrollTop !== scrollTop) {
    timelineBodyRef.value.scrollTop = scrollTop;
  }

  // 更新虚拟滚动
  onScroll(scrollTop);

  nextTick(() => {
    isScrolling = false;
  });
}

function onTimelineScroll(e: Event) {
  if (isScrolling) return;
  isScrolling = true;

  const target = e.target as HTMLElement;
  const scrollTop = target.scrollTop;
  const newScrollLeft = target.scrollLeft;

  // 同步表格滚动
  if (tableBodyRef.value && tableBodyRef.value.scrollTop !== scrollTop) {
    tableBodyRef.value.scrollTop = scrollTop;
  }

  // 同步水平滚动位置（表头跟随）
  scrollLeft.value = newScrollLeft;

  // 更新虚拟滚动
  onScroll(scrollTop);

  nextTick(() => {
    isScrolling = false;
  });
}

// 任务展开/折叠
function toggleExpand(task: GanttTask) {
  task.collapsed = !task.collapsed;
  // 这里可以触发任务列表的重新计算来显示/隐藏子任务
}

// 获取任务层级（用于缩进）
function getTaskLevel(task: GanttTask): number {
  let level = 0;
  let parent = task.parentId;

  while (parent) {
    level++;
    const parentTask = props.tasks.find(t => t.id === parent);
    parent = parentTask?.parentId;
  }

  return level;
}

// 监听任务变化，重新计算虚拟滚动
watch(() => props.tasks, () => {
  onScroll(virtualState.value.scrollTop);
}, { deep: true });
</script>

<style scoped>
.gantt-chart {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  font-size: 14px;
  background: white;
}

.gantt-container {
  display: flex;
  height: 100%;
  overflow: hidden;
}

/* 左侧表格样式 */
.gantt-table {
  flex-shrink: 0;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  background: #fafafa;
}

.gantt-table-header {
  display: flex;
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 600;
  color: #374151;
}

.header-cell {
  padding: 0 12px;
  display: flex;
  align-items: center;
  border-right: 1px solid #e5e7eb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-cell:last-child {
  border-right: none;
}

.gantt-table-body {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #f3f4f6;
}

.table-row:hover {
  background: #f9fafb;
}

.table-cell {
  padding: 0 12px;
  display: flex;
  align-items: center;
  border-right: 1px solid #f3f4f6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-cell:last-child {
  border-right: none;
}

.expand-icon {
  cursor: pointer;
  margin-right: 8px;
  font-size: 10px;
  color: #6b7280;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.indent {
  display: inline-block;
  width: 20px;
}

/* 右侧时间轴样式 */
.gantt-timeline {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.gantt-timeline-header {
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
  overflow: hidden;
}

.timeline-header-cells {
  display: flex;
  height: 100%;
}

.timeline-header-cell {
  padding: 0 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #e5e7eb;
  font-weight: 500;
  color: #374151;
  white-space: nowrap;
  font-size: 12px;
}

.gantt-timeline-body {
  flex: 1;
  overflow: auto;
  position: relative;
}

.virtual-scroll-spacer {
  position: relative;
}

.virtual-scroll-content {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}

/* 时间网格 */
.timeline-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  pointer-events: none;
}

.grid-column {
  border-right: 1px solid #f3f4f6;
  height: 100%;
}

/* 任务条样式 */
.timeline-row {
  position: relative;
  border-bottom: 1px solid #f3f4f6;
}

.task-bar {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 24px;
  border-radius: 4px;
  cursor: move;
  display: flex;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
  user-select: none;
}

.task-bar:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.task-bar.is-dragging {
  opacity: 0.8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 100;
}

.task-progress {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

.task-label {
  position: relative;
  z-index: 1;
  padding: 0 8px;
  font-size: 12px;
  color: white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* 拖拽手柄 */
.resize-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  opacity: 0;
  transition: opacity 0.2s;
  background: rgba(255, 255, 255, 0.5);
}

.task-bar:hover .resize-handle,
.task-bar.is-dragging .resize-handle {
  opacity: 1;
}

.resize-handle-left {
  left: 0;
  border-radius: 4px 0 0 4px;
}

.resize-handle-right {
  right: 0;
  border-radius: 0 4px 4px 0;
}

/* 滚动条样式 */
.gantt-timeline-body::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.gantt-timeline-body::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.gantt-timeline-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.gantt-timeline-body::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
