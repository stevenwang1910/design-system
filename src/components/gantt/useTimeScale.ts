import { ref, computed, type Ref } from 'vue';
import type { TimeScaleConfig, ViewRange } from './types';

export interface UseTimeScaleOptions {
  config: Ref<TimeScaleConfig>;
  viewRange: Ref<ViewRange>;
}

export interface UseTimeScaleReturn {
  totalWidth: Ref<number>;
  headerCells: Ref<{ date: Date; label: string; width: number }[]>;
  getPositionByDate: (date: Date) => number;
  getDateByPosition: (x: number) => Date;
  getWidthByDuration: (start: Date, end: Date) => number;
  formatDate: (date: Date, format?: string) => string;
  getDayWidth: () => number;
  snapDate: (date: Date, snapTo?: 'day' | 'hour' | 'half-day') => Date;
}

export function useTimeScale(options: UseTimeScaleOptions): UseTimeScaleReturn {
  const { config, viewRange } = options;

  const totalWidth = computed(() => {
    const start = viewRange.value.start.getTime();
    const end = viewRange.value.end.getTime();
    const duration = end - start;
    const msPerDay = 24 * 60 * 60 * 1000;
    const days = duration / msPerDay;
    return Math.ceil(days * getDayWidth());
  });

  const headerCells = computed(() => {
    const cells: { date: Date; label: string; width: number }[] = [];
    const start = new Date(viewRange.value.start);
    const end = new Date(viewRange.value.end);
    const unit = config.value.unit;
    const dayWidth = getDayWidth();

    let current = new Date(start);

    while (current < end) {
      let cellDate = new Date(current);
      let label = '';
      let width = 0;

      switch (unit) {
        case 'day':
          label = formatDate(cellDate, 'MM-dd');
          width = dayWidth;
          current.setDate(current.getDate() + 1);
          break;
        case 'week': {
          const weekStart = new Date(cellDate);
          const weekEnd = new Date(cellDate);
          weekEnd.setDate(weekEnd.getDate() + 6);
          label = `${formatDate(weekStart, 'MM/dd')}-${formatDate(weekEnd, 'MM/dd')}`;
          width = dayWidth * 7;
          current.setDate(current.getDate() + 7);
          break;
        }
        case 'month': {
          const year = cellDate.getFullYear();
          const month = cellDate.getMonth();
          const daysInMonth = new Date(year, month + 1, 0).getDate();
          label = formatDate(cellDate, 'yyyy-MM');
          width = dayWidth * daysInMonth;
          current.setMonth(current.getMonth() + 1);
          current.setDate(1);
          break;
        }
        case 'quarter': {
          const quarter = Math.floor(cellDate.getMonth() / 3) + 1;
          label = `${cellDate.getFullYear()} Q${quarter}`;
          const daysInQuarter = getDaysInQuarter(cellDate);
          width = dayWidth * daysInQuarter;
          current.setMonth(current.getMonth() + 3);
          current.setDate(1);
          break;
        }
        case 'year':
          label = formatDate(cellDate, 'yyyy');
          const isLeap = isLeapYear(cellDate.getFullYear());
          width = dayWidth * (isLeap ? 366 : 365);
          current.setFullYear(current.getFullYear() + 1);
          current.setMonth(0);
          current.setDate(1);
          break;
      }

      cells.push({
        date: cellDate,
        label,
        width
      });
    }

    return cells;
  });

  function getDayWidth(): number {
    return config.value.columnWidth;
  }

  function getPositionByDate(date: Date): number {
    const start = viewRange.value.start.getTime();
    const target = date.getTime();
    const diff = target - start;
    const msPerDay = 24 * 60 * 60 * 1000;
    const days = diff / msPerDay;
    return days * getDayWidth();
  }

  function getDateByPosition(x: number): Date {
    const dayWidth = getDayWidth();
    const days = x / dayWidth;
    const msPerDay = 24 * 60 * 60 * 1000;
    const start = viewRange.value.start.getTime();
    const target = start + days * msPerDay;
    return new Date(target);
  }

  function getWidthByDuration(start: Date, end: Date): number {
    const startPos = getPositionByDate(start);
    const endPos = getPositionByDate(end);
    return Math.max(endPos - startPos, 1);
  }

  function formatDate(date: Date, format: string = 'yyyy-MM-dd'): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');

    return format
      .replace('yyyy', String(year))
      .replace('MM', month)
      .replace('dd', day)
      .replace('HH', hour)
      .replace('mm', minute);
  }

  function snapDate(date: Date, snapTo: 'day' | 'hour' | 'half-day' = 'day'): Date {
    const snapped = new Date(date);

    switch (snapTo) {
      case 'hour':
        snapped.setMinutes(0, 0, 0);
        break;
      case 'half-day':
        if (snapped.getHours() < 12) {
          snapped.setHours(0, 0, 0, 0);
        } else {
          snapped.setHours(12, 0, 0, 0);
        }
        break;
      case 'day':
      default:
        snapped.setHours(0, 0, 0, 0);
        break;
    }

    return snapped;
  }

  function isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  function getDaysInQuarter(date: Date): number {
    const year = date.getFullYear();
    const quarter = Math.floor(date.getMonth() / 3);
    const daysInMonths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let days = 0;
    for (let i = quarter * 3; i < quarter * 3 + 3; i++) {
      days += daysInMonths[i];
    }
    return days;
  }

  return {
    totalWidth,
    headerCells,
    getPositionByDate,
    getDateByPosition,
    getWidthByDuration,
    formatDate,
    getDayWidth,
    snapDate
  };
}
