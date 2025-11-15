import { z } from "zod";

// Data point for time-series visualization
export const dataPointSchema = z.object({
  timestamp: z.number(),
  value: z.number(),
  category: z.string().optional(),
  x: z.number().optional(),
  y: z.number().optional(),
});

export type DataPoint = z.infer<typeof dataPointSchema>;

// Performance metrics
export const performanceMetricsSchema = z.object({
  fps: z.number(),
  memoryUsage: z.number(),
  dataPointCount: z.number(),
  renderTime: z.number(),
  updateTime: z.number(),
});

export type PerformanceMetrics = z.infer<typeof performanceMetricsSchema>;

// Chart configuration
export const chartConfigSchema = z.object({
  type: z.enum(['line', 'bar', 'scatter', 'heatmap']),
  title: z.string(),
  width: z.number(),
  height: z.number(),
  showGrid: z.boolean().default(true),
  showAxes: z.boolean().default(true),
  zoomLevel: z.number().default(1),
  panOffset: z.object({ x: z.number(), y: z.number() }).default({ x: 0, y: 0 }),
});

export type ChartConfig = z.infer<typeof chartConfigSchema>;

// Time range for filtering
export const timeRangeSchema = z.object({
  start: z.number(),
  end: z.number(),
  label: z.string(),
});

export type TimeRange = z.infer<typeof timeRangeSchema>;

// Aggregation period
export const aggregationPeriodSchema = z.enum(['none', '1min', '5min', '1hour']);
export type AggregationPeriod = z.infer<typeof aggregationPeriodSchema>;

// Filter configuration
export const filterConfigSchema = z.object({
  timeRange: timeRangeSchema.optional(),
  aggregationPeriod: aggregationPeriodSchema.default('none'),
  categories: z.array(z.string()).default([]),
  minValue: z.number().optional(),
  maxValue: z.number().optional(),
});

export type FilterConfig = z.infer<typeof filterConfigSchema>;

// Data generation request
export const dataGenerationRequestSchema = z.object({
  count: z.number().min(100).max(100000),
  startTime: z.number().optional(),
  categories: z.array(z.string()).optional(),
});

export type DataGenerationRequest = z.infer<typeof dataGenerationRequestSchema>;
