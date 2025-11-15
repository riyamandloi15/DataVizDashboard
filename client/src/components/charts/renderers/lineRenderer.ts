import type { RenderContext } from '@/hooks/useChartRenderer';
import { clearCanvas, drawGrid, drawAxes, drawLine, scalePoint, drawText } from '@/lib/canvasUtils';
import { chartCache, calculateBounds } from '@/lib/chartCache';

const PADDING = { top: 30, right: 30, bottom: 40, left: 60 };

export function renderLineChart(context: RenderContext, options: {
  chartId: string;
  dataVersion: number;
  showGrid?: boolean;
  color?: string;
  lineWidth?: number;
  theme?: 'light' | 'dark';
}) {
  const { ctx, width, height, data } = context;
  const { chartId, dataVersion, showGrid = true, color = 'hsl(217, 91%, 60%)', lineWidth = 2, theme = 'light' } = options;

  if (data.length === 0) {
    clearCanvas(ctx, width, height);
    const textColor = theme === 'dark' ? '#fff' : '#000';
    drawText(ctx, 'No data available', width / 2, height / 2, {
      align: 'center',
      baseline: 'middle',
      color: textColor,
      fontSize: 14,
    });
    return;
  }

  clearCanvas(ctx, width, height);

  // Draw grid and axes
  if (showGrid) {
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    drawGrid(ctx, width, height, PADDING, gridColor);
  }

  const axesColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  drawAxes(ctx, width, height, PADDING, axesColor);

  // Check cache for bounds
  let bounds = chartCache.getBounds(chartId, dataVersion);
  if (!bounds) {
    bounds = calculateBounds(data, false);
    chartCache.setBounds(chartId, dataVersion, bounds);
  }

  const { minX: minTime, maxX: maxTime, paddedMinY: paddedMin, paddedMaxY: paddedMax } = bounds;

  // Calculate chart dimensions
  const chartWidth = width - PADDING.left - PADDING.right;
  const chartHeight = height - PADDING.top - PADDING.bottom;

  // Check cache for scaled points
  let points = chartCache.getScaledPoints(chartId, dataVersion);
  if (!points) {
    points = data.map(point => ({
      x: PADDING.left + scalePoint(point.timestamp, minTime, maxTime, 0, chartWidth),
      y: PADDING.top + scalePoint(point.value, paddedMax, paddedMin, 0, chartHeight),
    }));
    
    chartCache.setScaledPoints(chartId, dataVersion, points);
  }

  // Draw the line
  drawLine(ctx, points, color, lineWidth);

  // Draw axis labels
  const labelColor = theme === 'dark' ? '#999' : '#666';
  
  // Y-axis labels
  for (let i = 0; i <= 5; i++) {
    const value = paddedMin + (paddedMax - paddedMin) * (i / 5);
    const y = PADDING.top + chartHeight - (chartHeight * i) / 5;
    drawText(ctx, value.toFixed(1), PADDING.left - 10, y, {
      align: 'right',
      baseline: 'middle',
      color: labelColor,
      fontSize: 11,
      fontFamily: 'JetBrains Mono, monospace',
    });
  }

  // X-axis labels (time)
  const timeLabels = 5;
  for (let i = 0; i <= timeLabels; i++) {
    const time = minTime + (maxTime - minTime) * (i / timeLabels);
    const x = PADDING.left + (chartWidth * i) / timeLabels;
    const date = new Date(time);
    const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    drawText(ctx, timeStr, x, height - PADDING.bottom + 15, {
      align: 'center',
      baseline: 'top',
      color: labelColor,
      fontSize: 10,
      fontFamily: 'JetBrains Mono, monospace',
    });
  }

  // Draw axis titles
  const titleColor = theme === 'dark' ? '#ccc' : '#333';
  drawText(ctx, 'Value', 10, height / 2, {
    color: titleColor,
    fontSize: 12,
  });
  drawText(ctx, 'Time', width / 2, height - 10, {
    align: 'center',
    color: titleColor,
    fontSize: 12,
  });
}
