export interface GanttTask {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  progress?: number;
  color?: string;
  parentId?: string | null;
  children?: GanttTask[];
  collapsed?: boolean;
  [key: string]: any;
}

export interface TimeScaleConfig {
  unit: 'day' | 'week' | 'month' | 'quarter' | 'year';
  columnWidth: number;
  headerHeight: number;
  rowHeight: number;
}

export interface ViewRange {
  start: Date;
  end: Date;
}

export interface DragState {
  isDragging: boolean;
  taskId: string | null;
  startX: number;
  originalStartDate: Date;
  originalEndDate: Date;
  dragType: 'move' | 'resize-left' | 'resize-right' | null;
}

export interface VirtualScrollState {
  startIndex: number;
  endIndex: number;
  visibleCount: number;
  scrollTop: number;
}

export interface MagneticConfig {
  enabled: boolean;
  threshold: number;
  snapTo: 'day' | 'hour' | 'half-day';
}
