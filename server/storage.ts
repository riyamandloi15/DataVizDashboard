import type { DataPoint } from '@shared/schema';

export interface IStorage {
  getLastValue(): number;
  getLastTimestamp(): number;
  getLastCategory(): string;
  updateLastPoint(value: number, timestamp: number, category: string): void;
  getDataCount(): number;
  getDataSlice(start: number, end: number): DataPoint[];
  addDataPoints(points: DataPoint[]): void;
  getAggregatedData(intervalMs: number): DataPoint[];
  isInitialized(): boolean;
  getNextSequence(): number;
}

class MemStorage implements IStorage {
  private lastValue: number = 50;
  private lastTimestamp: number = Date.now();
  private lastCategory: string = 'A';
  private dataPoints: DataPoint[] = [];
  private readonly maxPoints = 50000;
  private initialized: boolean = false;
  private sequenceCounter: number = 0;

  getLastValue(): number {
    return this.lastValue;
  }

  getLastTimestamp(): number {
    return this.lastTimestamp;
  }

  getLastCategory(): string {
    return this.lastCategory;
  }

  updateLastPoint(value: number, timestamp: number, category: string): void {
    this.lastValue = value;
    this.lastTimestamp = timestamp;
    this.lastCategory = category;
  }

  getDataCount(): number {
    return this.dataPoints.length;
  }

  getDataSlice(start: number, end: number): DataPoint[] {
    return this.dataPoints.slice(start, end);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getNextSequence(): number {
    return ++this.sequenceCounter;
  }

  addDataPoints(points: DataPoint[]): void {
    this.dataPoints.push(...points);
    
    // Maintain sliding window efficiently with splice
    if (this.dataPoints.length > this.maxPoints) {
      const excess = this.dataPoints.length - this.maxPoints;
      this.dataPoints.splice(0, excess);
    }

    // Update last point
    if (points.length > 0) {
      const lastPoint = points[points.length - 1];
      this.lastValue = lastPoint.value;
      this.lastTimestamp = lastPoint.timestamp;
      this.lastCategory = lastPoint.category || 'A';
    }
  }

  getAggregatedData(intervalMs: number): DataPoint[] {
    if (this.dataPoints.length === 0) return [];

    const aggregated: DataPoint[] = [];
    let currentBucket: DataPoint[] = [];
    let bucketStartTime = Math.floor(this.dataPoints[0].timestamp / intervalMs) * intervalMs;

    for (const point of this.dataPoints) {
      const pointBucket = Math.floor(point.timestamp / intervalMs) * intervalMs;
      
      if (pointBucket !== bucketStartTime) {
        // Finalize current bucket
        if (currentBucket.length > 0) {
          aggregated.push(this.aggregateBucket(currentBucket, bucketStartTime));
        }
        currentBucket = [];
        bucketStartTime = pointBucket;
      }
      
      currentBucket.push(point);
    }

    // Finalize last bucket
    if (currentBucket.length > 0) {
      aggregated.push(this.aggregateBucket(currentBucket, bucketStartTime));
    }

    return aggregated;
  }

  private aggregateBucket(points: DataPoint[], timestamp: number): DataPoint {
    const avgValue = points.reduce((sum, p) => sum + p.value, 0) / points.length;
    const avgX = points.reduce((sum, p) => sum + (p.x || 0), 0) / points.length;
    const avgY = points.reduce((sum, p) => sum + (p.y || 0), 0) / points.length;
    
    // Check if bucket has mixed categories
    const categories = new Set(points.map(p => p.category));
    const category = categories.size === 1 ? points[0].category : 'mixed';
    
    return {
      id: `agg-${timestamp}`,
      timestamp,
      value: avgValue,
      x: avgX,
      y: avgY,
      category,
    };
  }

}

export const storage: IStorage = new MemStorage();
