/**
 * Performance monitoring utilities
 */

export class FPSCounter {
  private frames: number[] = [];
  private readonly maxSamples = 60;

  recordFrame(timestamp: number): void {
    this.frames.push(timestamp);
    if (this.frames.length > this.maxSamples) {
      this.frames.shift();
    }
  }

  getFPS(): number {
    if (this.frames.length < 2) return 0;
    
    const first = this.frames[0];
    const last = this.frames[this.frames.length - 1];
    const elapsed = last - first;
    
    if (elapsed === 0) return 0;
    
    return Math.round((this.frames.length - 1) / (elapsed / 1000));
  }

  reset(): void {
    this.frames = [];
  }
}

export function getMemoryUsage(): number {
  if ('memory' in performance && (performance as any).memory) {
    const memory = (performance as any).memory;
    return Math.round(memory.usedJSHeapSize / 1024 / 1024); // MB
  }
  return 0;
}

export class PerformanceTracker {
  private measurements: Map<string, number[]> = new Map();
  private readonly maxSamples = 100;

  startMeasure(key: string): () => void {
    const start = performance.now();
    
    return () => {
      const duration = performance.now() - start;
      this.recordMeasure(key, duration);
    };
  }

  private recordMeasure(key: string, duration: number): void {
    if (!this.measurements.has(key)) {
      this.measurements.set(key, []);
    }
    
    const samples = this.measurements.get(key)!;
    samples.push(duration);
    
    if (samples.length > this.maxSamples) {
      samples.shift();
    }
  }

  getAverage(key: string): number {
    const samples = this.measurements.get(key);
    if (!samples || samples.length === 0) return 0;
    
    const sum = samples.reduce((a, b) => a + b, 0);
    return Math.round((sum / samples.length) * 100) / 100;
  }

  getLatest(key: string): number {
    const samples = this.measurements.get(key);
    if (!samples || samples.length === 0) return 0;
    return Math.round(samples[samples.length - 1] * 100) / 100;
  }

  clear(key?: string): void {
    if (key) {
      this.measurements.delete(key);
    } else {
      this.measurements.clear();
    }
  }
}
