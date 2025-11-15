import type { RenderContext } from '@/hooks/useChartRenderer';
import { clearCanvas, drawGrid, drawAxes, drawPoints, scalePoint, drawText } from '@/lib/canvasUtils';

const PADDING = { top: 30, right: 30, bottom: 40, left: 60 };

export function renderScatterPlot(context: RenderContext, options: {
  showGrid?: boolean;
  color?: string;
  pointRadius?: number;
  theme?: 'light' | 'dark';
}) {
  const { ctx, width, height, data } = context;
  const { showGrid = true, color = 'hsl(142, 76%, 65%)', pointRadius = 3, theme = 'light' } = options;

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

  // Use x, y coordinates if available, otherwise use value and timestamp
  const xValues = data.map(d => d.x ?? d.value);
  const yValues = data.map(d => d.y ?? d.value);

  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);

  // Add 10% padding to ranges
  const xRange = maxX - minX;
  const yRange = maxY - minY;
  const paddedMinX = minX - xRange * 0.1;
  const paddedMaxX = maxX + xRange * 0.1;
  const paddedMinY = minY - yRange * 0.1;
  const paddedMaxY = maxY + yRange * 0.1;

  // Scale points to canvas coordinates
  const chartWidth = width - PADDING.left - PADDING.right;
  const chartHeight = height - PADDING.top - PADDING.bottom;

  const points = data.map((point, index) => ({
    x: PADDING.left + scalePoint(xValues[index], paddedMinX, paddedMaxX, 0, chartWidth),
    y: PADDING.top + scalePoint(yValues[index], paddedMaxY, paddedMinY, 0, chartHeight),
  }));

  // Draw points
  drawPoints(ctx, points, color, pointRadius);

  // Draw axis labels
  const labelColor = theme === 'dark' ? '#999' : '#666';
  
  // Y-axis labels
  for (let i = 0; i <= 5; i++) {
    const value = paddedMinY + (paddedMaxY - paddedMinY) * (i / 5);
    const y = PADDING.top + chartHeight - (chartHeight * i) / 5;
    drawText(ctx, value.toFixed(1), PADDING.left - 10, y, {
      align: 'right',
      baseline: 'middle',
      color: labelColor,
      fontSize: 11,
      fontFamily: 'JetBrains Mono, monospace',
    });
  }

  // X-axis labels
  for (let i = 0; i <= 5; i++) {
    const value = paddedMinX + (paddedMaxX - paddedMinX) * (i / 5);
    const x = PADDING.left + (chartWidth * i) / 5;
    drawText(ctx, value.toFixed(1), x, height - PADDING.bottom + 15, {
      align: 'center',
      baseline: 'top',
      color: labelColor,
      fontSize: 11,
      fontFamily: 'JetBrains Mono, monospace',
    });
  }

  // Draw axis titles
  const titleColor = theme === 'dark' ? '#ccc' : '#333';
  drawText(ctx, 'Y Value', 10, height / 2, {
    color: titleColor,
    fontSize: 12,
  });
  drawText(ctx, 'X Value', width / 2, height - 10, {
    align: 'center',
    color: titleColor,
    fontSize: 12,
  });
}
