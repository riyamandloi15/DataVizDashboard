import type { DataPoint } from "@shared/schema";

/**
 * Client-side data generation utilities for testing
 */

export function generateTimeSeriesData(
  count: number,
  startTime: number = Date.now() - 60 * 60 * 1000,
  options: {
    valueMin?: number;
    valueMax?: number;
    trend?: 'up' | 'down' | 'none';
    volatility?: number;
    categories?: string[];
  } = {}
): DataPoint[] {
  const {
    valueMin = 0,
    valueMax = 100,
    trend = 'none',
    volatility = 1,
    categories = []
  } = options;

  const data: DataPoint[] = [];
  const interval = (60 * 60 * 1000) / count; // Spread over 1 hour
  let currentValue = (valueMin + valueMax) / 2;

  for (let i = 0; i < count; i++) {
    const timestamp = startTime + (i * interval);
    
    // Apply trend
    let trendDelta = 0;
    if (trend === 'up') {
      trendDelta = (valueMax - valueMin) * 0.0001;
    } else if (trend === 'down') {
      trendDelta = -(valueMax - valueMin) * 0.0001;
    }
    
    // Add volatility
    const randomDelta = (Math.random() - 0.5) * (valueMax - valueMin) * 0.02 * volatility;
    
    currentValue = Math.max(valueMin, Math.min(valueMax, currentValue + trendDelta + randomDelta));
    
    const point: DataPoint = {
      timestamp,
      value: currentValue,
    };

    if (categories.length > 0) {
      point.category = categories[i % categories.length];
    }

    // For scatter plots
    if (categories.length > 0) {
      point.x = currentValue;
      point.y = valueMin + Math.random() * (valueMax - valueMin);
    }

    data.push(point);
  }

  return data;
}

export function generateRealtimeDataPoint(
  lastValue: number = 50,
  options: {
    valueMin?: number;
    valueMax?: number;
    volatility?: number;
    category?: string;
  } = {}
): DataPoint {
  const {
    valueMin = 0,
    valueMax = 100,
    volatility = 1,
    category
  } = options;

  const randomDelta = (Math.random() - 0.5) * (valueMax - valueMin) * 0.05 * volatility;
  const newValue = Math.max(valueMin, Math.min(valueMax, lastValue + randomDelta));

  return {
    timestamp: Date.now(),
    value: newValue,
    category,
    x: newValue,
    y: valueMin + Math.random() * (valueMax - valueMin),
  };
}

export function generateBatchData(
  batchSize: number,
  lastValue: number = 50
): DataPoint[] {
  const batch: DataPoint[] = [];
  let currentValue = lastValue;

  for (let i = 0; i < batchSize; i++) {
    const point = generateRealtimeDataPoint(currentValue);
    batch.push(point);
    currentValue = point.value;
  }

  return batch;
}
