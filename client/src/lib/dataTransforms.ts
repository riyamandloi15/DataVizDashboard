import type { DataPoint, AggregationPeriod, FilterConfig } from "@shared/schema";

/**
 * Pure data transformation utilities for filtering and aggregation
 */

export function filterDataByTimeRange(
  data: DataPoint[],
  startTime: number,
  endTime: number
): DataPoint[] {
  return data.filter(point => point.timestamp >= startTime && point.timestamp <= endTime);
}

export function filterDataByValue(
  data: DataPoint[],
  minValue?: number,
  maxValue?: number
): DataPoint[] {
  let filtered = data;
  if (minValue !== undefined) {
    filtered = filtered.filter(point => point.value >= minValue);
  }
  if (maxValue !== undefined) {
    filtered = filtered.filter(point => point.value <= maxValue);
  }
  return filtered;
}

export function filterDataByCategories(
  data: DataPoint[],
  categories: string[]
): DataPoint[] {
  if (categories.length === 0) return data;
  return data.filter(point => point.category && categories.includes(point.category));
}

export function applyFilters(data: DataPoint[], config: FilterConfig): DataPoint[] {
  let filtered = data;

  if (config.timeRange) {
    filtered = filterDataByTimeRange(filtered, config.timeRange.start, config.timeRange.end);
  }

  if (config.minValue !== undefined || config.maxValue !== undefined) {
    filtered = filterDataByValue(filtered, config.minValue, config.maxValue);
  }

  if (config.categories.length > 0) {
    filtered = filterDataByCategories(filtered, config.categories);
  }

  if (config.aggregationPeriod !== 'none') {
    filtered = aggregateData(filtered, config.aggregationPeriod);
  }

  return filtered;
}

export function aggregateData(
  data: DataPoint[],
  period: AggregationPeriod
): DataPoint[] {
  if (period === 'none' || data.length === 0) return data;

  const periodMs = getPeriodMilliseconds(period);
  const buckets = new Map<number, DataPoint[]>();

  // Group data into time buckets
  data.forEach(point => {
    const bucketKey = Math.floor(point.timestamp / periodMs) * periodMs;
    if (!buckets.has(bucketKey)) {
      buckets.set(bucketKey, []);
    }
    buckets.get(bucketKey)!.push(point);
  });

  // Aggregate each bucket
  const aggregated: DataPoint[] = [];
  buckets.forEach((points, timestamp) => {
    const avgValue = points.reduce((sum, p) => sum + p.value, 0) / points.length;
    const avgX = points[0].x !== undefined
      ? points.reduce((sum, p) => sum + (p.x || 0), 0) / points.length
      : undefined;
    const avgY = points[0].y !== undefined
      ? points.reduce((sum, p) => sum + (p.y || 0), 0) / points.length
      : undefined;

    aggregated.push({
      timestamp,
      value: avgValue,
      category: points[0].category,
      x: avgX,
      y: avgY,
    });
  });

  return aggregated.sort((a, b) => a.timestamp - b.timestamp);
}

function getPeriodMilliseconds(period: AggregationPeriod): number {
  switch (period) {
    case '1min': return 60 * 1000;
    case '5min': return 5 * 60 * 1000;
    case '1hour': return 60 * 60 * 1000;
    default: return 0;
  }
}

export function maintainSlidingWindow(
  data: DataPoint[],
  maxPoints: number,
  maxTimeMs?: number
): DataPoint[] {
  let filtered = data;

  // Apply time-based window if specified
  if (maxTimeMs && data.length > 0) {
    const cutoffTime = Date.now() - maxTimeMs;
    filtered = data.filter(point => point.timestamp >= cutoffTime);
  }

  // Apply point count limit
  if (filtered.length > maxPoints) {
    filtered = filtered.slice(filtered.length - maxPoints);
  }

  return filtered;
}

export function calculateStatistics(data: DataPoint[]): {
  min: number;
  max: number;
  avg: number;
  count: number;
} {
  if (data.length === 0) {
    return { min: 0, max: 0, avg: 0, count: 0 };
  }

  const values = data.map(p => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;

  return { min, max, avg, count: data.length };
}
