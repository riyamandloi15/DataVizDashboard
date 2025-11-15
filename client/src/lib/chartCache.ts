import type { DataPoint } from '@shared/schema';

/**
 * Cache for expensive chart computations
 * Prevents recalculation on every frame
 */

export interface ChartBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  paddedMinX: number;
  paddedMaxX: number;
  paddedMinY: number;
  paddedMaxY: number;
}

export interface ScaledPoint {
  x: number;
  y: number;
}

class ChartCache {
  private boundsCache = new Map<string, ChartBounds>();
  private pointsCache = new Map<string, ScaledPoint[]>();
  private versionCache = new Map<string, number>();

  getCacheKey(chartId: string, dataVersion: number): string {
    return `${chartId}-${dataVersion}`;
  }

  getBounds(chartId: string, dataVersion: number): ChartBounds | null {
    const key = this.getCacheKey(chartId, dataVersion);
    return this.boundsCache.get(key) || null;
  }

  setBounds(chartId: string, dataVersion: number, bounds: ChartBounds): void {
    const key = this.getCacheKey(chartId, dataVersion);
    this.boundsCache.set(key, bounds);
    this.cleanupOldCache(chartId, dataVersion);
  }

  getScaledPoints(chartId: string, dataVersion: number): ScaledPoint[] | null {
    const key = this.getCacheKey(chartId, dataVersion);
    return this.pointsCache.get(key) || null;
  }

  setScaledPoints(chartId: string, dataVersion: number, points: ScaledPoint[]): void {
    const key = this.getCacheKey(chartId, dataVersion);
    this.pointsCache.set(key, points);
    this.cleanupOldCache(chartId, dataVersion);
  }

  private cleanupOldCache(chartId: string, currentVersion: number): void {
    // Keep only the last 2 versions to limit memory usage
    const oldVersion = currentVersion - 2;
    if (oldVersion >= 0) {
      const oldKey = this.getCacheKey(chartId, oldVersion);
      this.boundsCache.delete(oldKey);
      this.pointsCache.delete(oldKey);
    }
  }

  clear(): void {
    this.boundsCache.clear();
    this.pointsCache.clear();
    this.versionCache.clear();
  }
}

export const chartCache = new ChartCache();

/**
 * Calculate bounds from data points - expensive operation
 */
export function calculateBounds(data: DataPoint[], useXY: boolean = false): ChartBounds {
  if (data.length === 0) {
    return {
      minX: 0, maxX: 1,
      minY: 0, maxY: 1,
      paddedMinX: 0, paddedMaxX: 1,
      paddedMinY: 0, paddedMaxY: 1,
    };
  }

  let minX: number, maxX: number, minY: number, maxY: number;

  if (useXY && data[0].x !== undefined && data[0].y !== undefined) {
    const xValues = data.map(d => d.x!);
    const yValues = data.map(d => d.y!);
    minX = Math.min(...xValues);
    maxX = Math.max(...xValues);
    minY = Math.min(...yValues);
    maxY = Math.max(...yValues);
  } else {
    const timestamps = data.map(d => d.timestamp);
    const values = data.map(d => d.value);
    minX = Math.min(...timestamps);
    maxX = Math.max(...timestamps);
    minY = Math.min(...values);
    maxY = Math.max(...values);
  }

  // Add 10% padding
  const xRange = maxX - minX || 1;
  const yRange = maxY - minY || 1;

  return {
    minX,
    maxX,
    minY,
    maxY,
    paddedMinX: minX - xRange * 0.1,
    paddedMaxX: maxX + xRange * 0.1,
    paddedMinY: minY - yRange * 0.1,
    paddedMaxY: maxY + yRange * 0.1,
  };
}
