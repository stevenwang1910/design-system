export interface GanttTask {
  id: string | number
  name: string
  startDate: Date
  endDate: Date
  progress?: number
  parentId?: string | number
  color?: string
  children?: GanttTask[]
}

export interface GanttOptions {
  rowHeight: number
  headerHeight: number
  taskBarHeight: number
  columnWidth: number
  snapInterval: number
  showProgress: boolean
  minDate?: Date
  maxDate?: Date
}

export interface TimeScale {
  unit: 'day' | 'week' | 'month'
  count: number
  format: string
}

export interface TaskBarStyle {
  left: number
  width: number
  top: number
  height: number
}

export interface VirtualScrollState {
  scrollTop: number
  scrollLeft: number
  startIndex: number
  endIndex: number
  visibleCount: number
  bufferSize: number
}
