import { ref, computed, onUnmounted, type Ref, type ComputedRef } from 'vue'

export function useVirtualScroll(
  itemCount: number | Ref<number> | ComputedRef<number>,
  rowHeight: number,
  bufferSize: number = 5
) {
  const scrollTop = ref(0)
  const containerHeight = ref(0)
  const scrollContainer = ref<HTMLElement | null>(null)

  const itemCountValue = computed(() => {
    if (typeof itemCount === 'number') return itemCount
    return itemCount.value
  })

  const totalHeight = computed(() => itemCountValue.value * rowHeight)

  const visibleCount = computed(() => {
    const count = Math.ceil(containerHeight.value / rowHeight)
    return Math.max(1, count)
  })

  const startIndex = computed(() => {
    const index = Math.floor(scrollTop.value / rowHeight)
    return Math.max(0, index - bufferSize)
  })

  const endIndex = computed(() => {
    const index = startIndex.value + visibleCount.value + bufferSize * 2
    return Math.min(itemCountValue.value, index)
  })

  const visibleItems = computed(() => {
    return {
      start: startIndex.value,
      end: endIndex.value,
      count: endIndex.value - startIndex.value
    }
  })

  const offsetY = computed(() => {
    return startIndex.value * rowHeight
  })

  const handleScroll = (event: Event) => {
    const target = event.target as HTMLElement
    scrollTop.value = target.scrollTop
  }

  const syncScroll = (targetElement: HTMLElement) => {
    if (targetElement) {
      targetElement.scrollTop = scrollTop.value
    }
  }

  const scrollToIndex = (index: number) => {
    const newScrollTop = index * rowHeight
    scrollTop.value = newScrollTop
    if (scrollContainer.value) {
      scrollContainer.value.scrollTop = newScrollTop
    }
  }

  const scrollToItem = (itemId: string | number, items: Array<{ id: string | number }>) => {
    const index = items.findIndex(item => item.id === itemId)
    if (index !== -1) {
      scrollToIndex(index)
    }
  }

  const updateContainerHeight = (height: number) => {
    containerHeight.value = height
  }

  const observeContainerHeight = (element: HTMLElement) => {
    if (!element) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        containerHeight.value = entry.contentRect.height
      }
    })

    resizeObserver.observe(element)

    onUnmounted(() => {
      resizeObserver.disconnect()
    })
  }

  const setScrollContainer = (el: HTMLElement | null) => {
    scrollContainer.value = el
  }

  return {
    scrollTop,
    containerHeight,
    totalHeight,
    visibleCount,
    startIndex,
    endIndex,
    visibleItems,
    offsetY,
    handleScroll,
    syncScroll,
    scrollToIndex,
    scrollToItem,
    updateContainerHeight,
    observeContainerHeight,
    setScrollContainer
  }
}
