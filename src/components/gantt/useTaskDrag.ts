import { ref, type Ref } from 'vue';
import type { GanttTask, DragState, MagneticConfig } from './types';

export interface UseTaskDragOptions {
  tasks: Ref<GanttTask[]>;
  getDateByPosition: (x: number) => Date;
  getPositionByDate: (date: Date) => number;
  snapDate: (date: Date, snapTo?: 'day' | 'hour' | 'half-day') => Date;
  magneticConfig?: Ref<MagneticConfig>;
  onTaskUpdate?: (task: GanttTask) => void;
}

export interface UseTaskDragReturn {
  dragState: Ref<DragState>;
  onTaskMouseDown: (e: MouseEvent, task: GanttTask, dragType?: 'move' | 'resize-left' | 'resize-right') => void;
  onMouseMove: (e: MouseEvent) => void;
  onMouseUp: () => void;
  getTaskStyle: (task: GanttTask) => { left: string; width: string };
  getDraggingTask: () => GanttTask | null;
}

export function useTaskDrag(options: UseTaskDragOptions): UseTaskDragReturn {
  const {
    tasks,
    getDateByPosition,
    getPositionByDate,
    snapDate,
    magneticConfig = ref({ enabled: true, threshold: 10, snapTo: 'day' }),
    onTaskUpdate
  } = options;

  const dragState = ref<DragState>({
    isDragging: false,
    taskId: null,
    startX: 0,
    originalStartDate: new Date(),
    originalEndDate: new Date(),
    dragType: null
  });

  const draggingTask = ref<GanttTask | null>(null);
  const currentOffsetX = ref(0);

  function onTaskMouseDown(
    e: MouseEvent,
    task: GanttTask,
    dragType: 'move' | 'resize-left' | 'resize-right' = 'move'
  ) {
    e.preventDefault();
    e.stopPropagation();

    dragState.value = {
      isDragging: true,
      taskId: task.id,
      startX: e.clientX,
      originalStartDate: new Date(task.startDate),
      originalEndDate: new Date(task.endDate),
      dragType
    };

    draggingTask.value = task;
    currentOffsetX.value = 0;

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  function onMouseMove(e: MouseEvent) {
    if (!dragState.value.isDragging || !dragState.value.taskId) return;

    const deltaX = e.clientX - dragState.value.startX;
    currentOffsetX.value = deltaX;

    const task = draggingTask.value;
    if (!task) return;

    // 实时计算位置（用于视觉反馈）
    const originalLeft = getPositionByDate(dragState.value.originalStartDate);
    const originalWidth = getPositionByDate(dragState.value.originalEndDate) - originalLeft;

    let newLeft = originalLeft;
    let newWidth = originalWidth;

    switch (dragState.value.dragType) {
      case 'move':
        newLeft = originalLeft + deltaX;
        break;
      case 'resize-left':
        newLeft = originalLeft + deltaX;
        newWidth = originalWidth - deltaX;
        if (newWidth < 1) {
          newWidth = 1;
          newLeft = originalLeft + originalWidth - 1;
        }
        break;
      case 'resize-right':
        newWidth = originalWidth + deltaX;
        if (newWidth < 1) newWidth = 1;
        break;
    }

    // 应用磁吸效果
    if (magneticConfig.value.enabled) {
      const snappedDate = applyMagneticEffect(newLeft, newWidth);
      if (snappedDate) {
        // 视觉反馈：显示磁吸位置
      }
    }
  }

  function onMouseUp() {
    if (!dragState.value.isDragging || !dragState.value.taskId || !draggingTask.value) {
      cleanup();
      return;
    }

    const task = draggingTask.value;
    const deltaX = currentOffsetX.value;

    const originalLeft = getPositionByDate(dragState.value.originalStartDate);
    const originalWidth = getPositionByDate(dragState.value.originalEndDate) - originalLeft;

    let newStartDate: Date;
    let newEndDate: Date;

    switch (dragState.value.dragType) {
      case 'move': {
        const newLeft = originalLeft + deltaX;
        const duration = dragState.value.originalEndDate.getTime() - dragState.value.originalStartDate.getTime();
        newStartDate = applyMagneticToDate(getDateByPosition(newLeft));
        newEndDate = new Date(newStartDate.getTime() + duration);
        break;
      }
      case 'resize-left': {
        const newLeft = originalLeft + deltaX;
        newStartDate = applyMagneticToDate(getDateByPosition(newLeft));
        newEndDate = dragState.value.originalEndDate;
        if (newStartDate >= newEndDate) {
          newStartDate = new Date(newEndDate.getTime() - 24 * 60 * 60 * 1000);
        }
        break;
      }
      case 'resize-right': {
        const newRight = originalLeft + originalWidth + deltaX;
        newStartDate = dragState.value.originalStartDate;
        newEndDate = applyMagneticToDate(getDateByPosition(newRight));
        if (newEndDate <= newStartDate) {
          newEndDate = new Date(newStartDate.getTime() + 24 * 60 * 60 * 1000);
        }
        break;
      }
      default:
        cleanup();
        return;
    }

    // 更新任务
    task.startDate = newStartDate;
    task.endDate = newEndDate;

    if (onTaskUpdate) {
      onTaskUpdate(task);
    }

    cleanup();
  }

  function applyMagneticEffect(left: number, width: number): { start: Date; end: Date } | null {
    if (!magneticConfig.value.enabled) return null;

    const snapTo = magneticConfig.value.snapTo;
    const startDate = getDateByPosition(left);
    const endDate = getDateByPosition(left + width);

    const snappedStart = snapDate(startDate, snapTo);
    const snappedEnd = snapDate(endDate, snapTo);

    return { start: snappedStart, end: snappedEnd };
  }

  function applyMagneticToDate(date: Date): Date {
    if (!magneticConfig.value.enabled) return date;
    return snapDate(date, magneticConfig.value.snapTo);
  }

  function cleanup() {
    dragState.value = {
      isDragging: false,
      taskId: null,
      startX: 0,
      originalStartDate: new Date(),
      originalEndDate: new Date(),
      dragType: null
    };
    draggingTask.value = null;
    currentOffsetX.value = 0;

    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }

  function getTaskStyle(task: GanttTask): { left: string; width: string } {
    const isDragging = dragState.value.isDragging && dragState.value.taskId === task.id;

    if (isDragging && draggingTask.value) {
      const originalLeft = getPositionByDate(dragState.value.originalStartDate);
      const originalWidth = getPositionByDate(dragState.value.originalEndDate) - originalLeft;
      const deltaX = currentOffsetX.value;

      let left = originalLeft;
      let width = originalWidth;

      switch (dragState.value.dragType) {
        case 'move':
          left = originalLeft + deltaX;
          break;
        case 'resize-left':
          left = originalLeft + deltaX;
          width = originalWidth - deltaX;
          if (width < 1) {
            width = 1;
            left = originalLeft + originalWidth - 1;
          }
          break;
        case 'resize-right':
          width = originalWidth + deltaX;
          if (width < 1) width = 1;
          break;
      }

      return {
        left: `${left}px`,
        width: `${width}px`
      };
    }

    const left = getPositionByDate(task.startDate);
    const width = getWidthByDuration(task.startDate, task.endDate);

    return {
      left: `${left}px`,
      width: `${width}px`
    };
  }

  function getWidthByDuration(start: Date, end: Date): number {
    return getPositionByDate(end) - getPositionByDate(start);
  }

  function getDraggingTask(): GanttTask | null {
    return draggingTask.value;
  }

  return {
    dragState,
    onTaskMouseDown,
    onMouseMove,
    onMouseUp,
    getTaskStyle,
    getDraggingTask
  };
}
