/**
 * Canvas rendering utilities for high-performance chart rendering
 */

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export function setupCanvas(canvas: HTMLCanvasElement): {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
} {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  
  const ctx = canvas.getContext('2d', { alpha: true })!;
  ctx.scale(dpr, dpr);
  
  return { ctx, width: rect.width, height: rect.height };
}

export function clearCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  padding: { top: number; right: number; bottom: number; left: number },
  color: string = 'rgba(0, 0, 0, 0.05)'
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  // Vertical grid lines
  for (let i = 0; i <= 10; i++) {
    const x = padding.left + (chartWidth * i) / 10;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, height - padding.bottom);
    ctx.stroke();
  }
  
  // Horizontal grid lines
  for (let i = 0; i <= 10; i++) {
    const y = padding.top + (chartHeight * i) / 10;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }
}

export function drawAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  padding: { top: number; right: number; bottom: number; left: number },
  color: string = 'rgba(0, 0, 0, 0.2)'
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // X-axis
  ctx.beginPath();
  ctx.moveTo(padding.left, height - padding.bottom);
  ctx.lineTo(width - padding.right, height - padding.bottom);
  ctx.stroke();
  
  // Y-axis
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.stroke();
}

export function scalePoint(
  value: number,
  min: number,
  max: number,
  outputMin: number,
  outputMax: number
): number {
  if (max === min) return outputMin;
  return outputMin + ((value - min) / (max - min)) * (outputMax - outputMin);
}

export function drawLine(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  lineWidth: number = 2
): void {
  if (points.length < 2) return;
  
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  
  ctx.stroke();
}

export function drawBars(
  ctx: CanvasRenderingContext2D,
  bars: { x: number; y: number; width: number; height: number }[],
  color: string
): void {
  ctx.fillStyle = color;
  
  bars.forEach(bar => {
    ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  });
}

export function drawPoints(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  radius: number = 3
): void {
  ctx.fillStyle = color;
  
  points.forEach(point => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    ctx.fill();
  });
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    color?: string;
    fontSize?: number;
    fontFamily?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
  } = {}
): void {
  const {
    color = '#000',
    fontSize = 12,
    fontFamily = 'Inter, sans-serif',
    align = 'left',
    baseline = 'top'
  } = options;
  
  ctx.fillStyle = color;
  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

export function getMousePosition(
  canvas: HTMLCanvasElement,
  event: MouseEvent
): Point {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}
