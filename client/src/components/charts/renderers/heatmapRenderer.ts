import type { RenderContext } from '@/hooks/useChartRenderer';
import { clearCanvas, drawText } from '@/lib/canvasUtils';

const PADDING = { top: 40, right: 30, bottom: 40, left: 60 };

export function renderHeatmap(context: RenderContext, options: {
  theme?: 'light' | 'dark';
  gridSize?: number;
}) {
  const { ctx, width, height, data } = context;
  const { theme = 'light', gridSize = 20 } = options;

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

  const chartWidth = width - PADDING.left - PADDING.right;
  const chartHeight = height - PADDING.top - PADDING.bottom;

  // Calculate grid dimensions
  const cols = Math.floor(chartWidth / gridSize);
  const rows = Math.floor(chartHeight / gridSize);

  // Create 2D grid and aggregate data
  const grid: number[][] = Array(rows).fill(0).map(() => Array(cols).fill(0));
  const counts: number[][] = Array(rows).fill(0).map(() => Array(cols).fill(0));

  // Map data points to grid cells
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  data.forEach((point, index) => {
    const col = Math.floor((index % cols));
    const row = Math.floor(index / cols) % rows;
    if (row < rows && col < cols) {
      grid[row][col] += point.value;
      counts[row][col]++;
    }
  });

  // Average values in each cell
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (counts[row][col] > 0) {
        grid[row][col] /= counts[row][col];
      }
    }
  }

  // Draw heatmap
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const value = grid[row][col];
      if (value === 0 && counts[row][col] === 0) continue;

      // Normalize value to 0-1 range
      const normalized = (value - minValue) / (maxValue - minValue || 1);
      
      // Color gradient from blue (cold) to red (hot)
      const hue = (1 - normalized) * 240; // 240 = blue, 0 = red
      const saturation = 70;
      const lightness = theme === 'dark' ? 50 : 60;
      const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

      const x = PADDING.left + col * gridSize;
      const y = PADDING.top + row * gridSize;

      ctx.fillStyle = color;
      ctx.fillRect(x, y, gridSize - 1, gridSize - 1); // -1 for grid lines
    }
  }

  // Draw legend
  const legendWidth = 200;
  const legendHeight = 20;
  const legendX = width - PADDING.right - legendWidth;
  const legendY = 10;

  // Draw gradient legend
  for (let i = 0; i < legendWidth; i++) {
    const normalized = i / legendWidth;
    const hue = (1 - normalized) * 240;
    const saturation = 70;
    const lightness = theme === 'dark' ? 50 : 60;
    const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

    ctx.fillStyle = color;
    ctx.fillRect(legendX + i, legendY, 1, legendHeight);
  }

  // Legend labels
  const labelColor = theme === 'dark' ? '#ccc' : '#333';
  drawText(ctx, minValue.toFixed(1), legendX, legendY + legendHeight + 5, {
    color: labelColor,
    fontSize: 10,
    fontFamily: 'JetBrains Mono, monospace',
  });
  drawText(ctx, maxValue.toFixed(1), legendX + legendWidth, legendY + legendHeight + 5, {
    align: 'right',
    color: labelColor,
    fontSize: 10,
    fontFamily: 'JetBrains Mono, monospace',
  });

  // Draw axis titles
  const titleColor = theme === 'dark' ? '#ccc' : '#333';
  drawText(ctx, 'Density Heatmap', PADDING.left, 15, {
    color: titleColor,
    fontSize: 12,
  });
}
