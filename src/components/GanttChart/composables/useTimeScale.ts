import { computed, ref } from 'vue'
import type { GanttOptions, TimeScale } from '../types'

export function useTimeScale(options: GanttOptions) {
  const scrollLeft = ref(0)
  const columnWidth = ref(options.columnWidth || 50)

  const MS_PER_DAY = 24 * 60 * 60 * 1000

  const snapToInterval = (date: Date, intervalMinutes: number): Date => {
    const ms = intervalMinutes * 60 * 1000
    return new Date(Math.round(date.getTime() / ms) * ms)
  }

  const dateToPixel = (date: Date, minDate: Date): number => {
    const diffMs = date.getTime() - minDate.getTime()
    const diffDays = diffMs / MS_PER_DAY
    return diffDays * columnWidth.value
  }

  const pixelToDate = (pixel: number, minDate: Date): Date => {
    const diffDays = pixel / columnWidth.value
    return new Date(minDate.getTime() + diffDays * MS_PER_DAY)
  }

  const getTaskBarStyle = (
    startDate: Date,
    endDate: Date,
    minDate: Date,
    rowIndex: number
  ) => {
    const left = dateToPixel(startDate, minDate)
    const width = Math.max(
      dateToPixel(endDate, minDate) - left,
      10
    )
    const top = rowIndex * options.rowHeight + (options.rowHeight - options.taskBarHeight) / 2

    return {
      left,
      width,
      top,
      height: options.taskBarHeight
    }
  }

  const getVisibleDateRange = (
    containerWidth: number,
    minDate: Date
  ): { start: Date; end: Date } => {
    const startPixel = -scrollLeft.value
    const endPixel = startPixel + containerWidth
    return {
      start: pixelToDate(startPixel, minDate),
      end: pixelToDate(endPixel, minDate)
    }
  }

  const generateTimeMarkers = (
    minDate: Date,
    maxDate: Date,
    scale: TimeScale
  ): Array<{ date: Date; label: string; position: number }> => {
    const markers: Array<{ date: Date; label: string; position: number }> = []
    const current = new Date(minDate)

    while (current <= maxDate) {
      markers.push({
        date: new Date(current),
        label: formatDate(current, scale.format),
        position: dateToPixel(current, minDate)
      })

      if (scale.unit === 'day') {
        current.setDate(current.getDate() + scale.count)
      } else if (scale.unit === 'week') {
        current.setDate(current.getDate() + scale.count * 7)
      } else if (scale.unit === 'month') {
        current.setMonth(current.getMonth() + scale.count)
      }
    }

    return markers
  }

  const formatDate = (date: Date, format: string): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
  }

  const calculateTotalWidth = (minDate: Date, maxDate: Date): number => {
    return dateToPixel(maxDate, minDate)
  }

  const snapPositionToDate = (
    pixelPosition: number,
    minDate: Date,
    intervalMinutes: number
  ): Date => {
    const date = pixelToDate(pixelPosition - scrollLeft.value, minDate)
    return snapToInterval(date, intervalMinutes)
  }

  const setColumnWidth = (width: number) => {
    columnWidth.value = width
  }

  const setScrollLeft = (left: number) => {
    scrollLeft.value = left
  }

  return {
    scrollLeft,
    columnWidth,
    dateToPixel,
    pixelToDate,
    getTaskBarStyle,
    getVisibleDateRange,
    generateTimeMarkers,
    formatDate,
    calculateTotalWidth,
    snapPositionToDate,
    snapToInterval,
    setColumnWidth,
    setScrollLeft
  }
}
