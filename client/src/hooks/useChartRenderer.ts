import { useEffect, useRef, useCallback } from 'react';
import { frameScheduler } from '@/lib/FrameScheduler';
import { setupCanvas } from '@/lib/canvasUtils';
import { useChartWorkspace } from '@/contexts/ChartWorkspaceContext';
import type { DataPoint } from '@shared/schema';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  data: DataPoint[];
  timestamp: number;
  isDirty: boolean;
}

export type RenderFunction = (context: RenderContext) => void;

interface UseChartRendererOptions {
  data: DataPoint[];
  dataVersion: number;
  renderFn: RenderFunction;
  enabled?: boolean;
}

/**
 * Hook to manage canvas rendering lifecycle with RAF and dirty tracking
 */
export function useChartRenderer({
  data,
  dataVersion,
  renderFn,
  enabled = true,
}: UseChartRendererOptions) {
  const { startRenderMeasure } = useChartWorkspace();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderContextRef = useRef<{
    ctx: CanvasRenderingContext2D | null;
    width: number;
    height: number;
  }>({
    ctx: null,
    width: 0,
    height: 0,
  });
  const dataRef = useRef<DataPoint[]>(data);
  const renderFnRef = useRef<RenderFunction>(renderFn);
  const lastDataVersionRef = useRef<number>(dataVersion);
  const isDirtyRef = useRef<boolean>(true);

  // Update refs without causing re-renders
  dataRef.current = data;
  renderFnRef.current = renderFn;

  // Track data changes with version
  useEffect(() => {
    if (lastDataVersionRef.current !== dataVersion) {
      isDirtyRef.current = true;
      lastDataVersionRef.current = dataVersion;
    }
  }, [dataVersion]);

  // Setup canvas on mount and resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      if (!canvas) return;
      const { ctx, width, height } = setupCanvas(canvas);
      renderContextRef.current = { ctx, width, height };
      isDirtyRef.current = true; // Force redraw on resize
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Subscribe to frame scheduler
  useEffect(() => {
    if (!enabled) return;

    const chartId = `chart-${Math.random().toString(36).substr(2, 9)}`;

    const unsubscribe = frameScheduler.subscribe(chartId, (_deltaTime, timestamp) => {
      const { ctx, width, height } = renderContextRef.current;
      if (!ctx || width === 0 || height === 0) return;

      // Only render if dirty
      if (!isDirtyRef.current) return;

      // Measure render time
      const stopMeasure = startRenderMeasure();

      try {
        renderFnRef.current({
          ctx,
          width,
          height,
          data: dataRef.current,
          timestamp,
          isDirty: isDirtyRef.current,
        });
        isDirtyRef.current = false; // Clear dirty flag after render
      } catch (error) {
        console.error('Render error:', error);
      } finally {
        stopMeasure();
      }
    });

    return unsubscribe;
  }, [enabled]);

  const markDirty = useCallback(() => {
    isDirtyRef.current = true;
  }, []);

  return { canvasRef, markDirty };
}
