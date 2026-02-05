import { ref, computed } from 'vue'
import type { GanttTask } from '../types'

export interface DragState {
  isDragging: boolean
  taskId: string | number | null
  dragType: 'move' | 'resize-start' | 'resize-end' | null
  startX: number
  startY: number
  startDate: Date | null
  endDate: Date | null
  currentX: number
  currentY: number
}

export function useDrag(
  snapToDate: (pixel: number, date: Date, interval: number) => Date,
  pixelToDate: (pixel: number, date: Date) => Date,
  minDate: () => Date,
  snapInterval: number
) {
  const dragState = ref<DragState>({
    isDragging: false,
    taskId: null,
    dragType: null,
    startX: 0,
    startY: 0,
    startDate: null,
    endDate: null,
    currentX: 0,
    currentY: 0
  })

  const activeTask = computed(() => dragState.value.taskId)

  const startDrag = (
    event: MouseEvent,
    task: GanttTask,
    dragType: 'move' | 'resize-start' | 'resize-end'
  ) => {
    event.preventDefault()
    event.stopPropagation()

    dragState.value = {
      isDragging: true,
      taskId: task.id,
      dragType,
      startX: event.clientX,
      startY: event.clientY,
      startDate: new Date(task.startDate),
      endDate: new Date(task.endDate),
      currentX: event.clientX,
      currentY: event.clientY
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    document.body.style.cursor = dragType === 'move' ? 'grabbing' : 'ew-resize'
    document.body.style.userSelect = 'none'
  }

  const handleMouseMove = (event: MouseEvent) => {
    if (!dragState.value.isDragging) return

    dragState.value.currentX = event.clientX
    dragState.value.currentY = event.clientY
  }

  const handleMouseUp = () => {
    dragState.value.isDragging = false
    dragState.value.taskId = null
    dragState.value.dragType = null

    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  const calculateDragDelta = (): number => {
    return dragState.value.currentX - dragState.value.startX
  }

  const getSnappedDates = (scrollLeft: number): { startDate: Date; endDate: Date } | null => {
    if (!dragState.value.isDragging || !dragState.value.startDate || !dragState.value.endDate) {
      return null
    }

    const deltaX = calculateDragDelta()
    const start = dragState.value.startDate
    const end = dragState.value.endDate

    if (dragState.value.dragType === 'move') {
      const newStart = pixelToDate(dragState.value.startX + deltaX - scrollLeft, minDate())
      const duration = end.getTime() - start.getTime()
      const snappedStart = snapToDate(dragState.value.startX + deltaX - scrollLeft, minDate(), snapInterval)
      return {
        startDate: snappedStart,
        endDate: new Date(snappedStart.getTime() + duration)
      }
    } else if (dragState.value.dragType === 'resize-start') {
      const snappedStart = snapToDate(dragState.value.startX + deltaX - scrollLeft, minDate(), snapInterval)
      return {
        startDate: snappedStart < end ? snappedStart : start,
        endDate: end
      }
    } else if (dragState.value.dragType === 'resize-end') {
      const snappedEnd = snapToDate(dragState.value.startX + deltaX - scrollLeft, minDate(), snapInterval)
      return {
        startDate: start,
        endDate: snappedEnd > start ? snappedEnd : end
      }
    }

    return null
  }

  const cleanup = () => {
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  return {
    dragState,
    activeTask,
    startDrag,
    calculateDragDelta,
    getSnappedDates,
    cleanup
  }
}
