import { ref, computed, type Ref } from 'vue';
import type { GanttTask, VirtualScrollState } from './types';

export interface UseVirtualScrollOptions {
  tasks: Ref<GanttTask[]>;
  rowHeight: Ref<number>;
  containerHeight: Ref<number>;
  bufferSize?: number;
}

export interface UseVirtualScrollReturn {
  virtualState: Ref<VirtualScrollState>;
  visibleTasks: Ref<GanttTask[]>;
  totalHeight: Ref<number>;
  offsetY: Ref<number>;
  onScroll: (scrollTop: number) => void;
  scrollToIndex: (index: number) => number;
}

export function useVirtualScroll(options: UseVirtualScrollOptions): UseVirtualScrollReturn {
  const { tasks, rowHeight, containerHeight, bufferSize = 5 } = options;

  const virtualState = ref<VirtualScrollState>({
    startIndex: 0,
    endIndex: 0,
    visibleCount: 0,
    scrollTop: 0
  });

  const totalHeight = computed(() => {
    return tasks.value.length * rowHeight.value;
  });

  const visibleCount = computed(() => {
    return Math.ceil(containerHeight.value / rowHeight.value) + bufferSize * 2;
  });

  const visibleTasks = computed(() => {
    const start = Math.max(0, virtualState.value.startIndex - bufferSize);
    const end = Math.min(tasks.value.length, virtualState.value.endIndex + bufferSize);
    return tasks.value.slice(start, end);
  });

  const offsetY = computed(() => {
    const start = Math.max(0, virtualState.value.startIndex - bufferSize);
    return start * rowHeight.value;
  });

  function onScroll(scrollTop: number) {
    const startIndex = Math.floor(scrollTop / rowHeight.value);
    const visibleCountValue = Math.ceil(containerHeight.value / rowHeight.value);
    const endIndex = Math.min(startIndex + visibleCountValue, tasks.value.length);

    virtualState.value = {
      startIndex,
      endIndex,
      visibleCount: visibleCountValue,
      scrollTop
    };
  }

  function scrollToIndex(index: number): number {
    return index * rowHeight.value;
  }

  // 初始化
  onScroll(0);

  return {
    virtualState,
    visibleTasks,
    totalHeight,
    offsetY,
    onScroll,
    scrollToIndex
  };
}
