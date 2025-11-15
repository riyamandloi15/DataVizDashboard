import type { RenderContext } from '@/hooks/useChartRenderer';
import { clearCanvas, drawGrid, drawAxes, drawBars, scalePoint, drawText } from '@/lib/canvasUtils';

const PADDING = { top: 30, right: 30, bottom: 40, left: 60 };

export function renderBarChart(context: RenderContext, options: {
  showGrid?: boolean;
  color?: string;
  theme?: 'light' | 'dark';
  maxBars?: number;
}) {
  const { ctx, width, height, data } = context;
  const { showGrid = true, color = 'hsl(187, 71%, 68%)', theme = 'light', maxBars = 50 } = options;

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

  // Sample data if too many points
  const displayData = data.length > maxBars
    ? data.filter((_, i) => i % Math.ceil(data.length / maxBars) === 0)
    : data;

  // Draw grid and axes
  if (showGrid) {
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    drawGrid(ctx, width, height, PADDING, gridColor);
  }

  const axesColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  drawAxes(ctx, width, height, PADDING, axesColor);

  // Calculate bounds
  const values = displayData.map(d => d.value);
  const minValue = 0; // Always start from 0 for bar charts
  const maxValue = Math.max(...values);
  const paddedMax = maxValue * 1.1;

  // Scale bars to canvas coordinates
  const chartWidth = width - PADDING.left - PADDING.right;
  const chartHeight = height - PADDING.top - PADDING.bottom;
  const barWidth = (chartWidth / displayData.length) * 0.8; // 80% width for gaps
  const barGap = (chartWidth / displayData.length) * 0.1;

  const bars = displayData.map((point, index) => {
    const barHeight = scalePoint(point.value, minValue, paddedMax, 0, chartHeight);
    return {
      x: PADDING.left + barGap + (index * chartWidth) / displayData.length,
      y: PADDING.top + chartHeight - barHeight,
      width: barWidth,
      height: barHeight,
    };
  });

  // Draw bars
  drawBars(ctx, bars, color);

  // Draw axis labels
  const labelColor = theme === 'dark' ? '#999' : '#666';
  
  // Y-axis labels
  for (let i = 0; i <= 5; i++) {
    const value = minValue + (paddedMax - minValue) * (i / 5);
    const y = PADDING.top + chartHeight - (chartHeight * i) / 5;
    drawText(ctx, value.toFixed(1), PADDING.left - 10, y, {
      align: 'right',
      baseline: 'middle',
      color: labelColor,
      fontSize: 11,
      fontFamily: 'JetBrains Mono, monospace',
    });
  }

  // Draw axis titles
  const titleColor = theme === 'dark' ? '#ccc' : '#333';
  drawText(ctx, 'Value', 10, height / 2, {
    color: titleColor,
    fontSize: 12,
  });
  drawText(ctx, 'Data Points', width / 2, height - 10, {
    align: 'center',
    color: titleColor,
    fontSize: 12,
  });
}
