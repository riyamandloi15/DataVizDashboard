import { useMemo, memo } from 'react';
import { ChartSurface } from './ChartSurface';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { renderHeatmap } from './renderers/heatmapRenderer';
import { useFilteredData } from '@/contexts/ChartWorkspaceContext';

export const Heatmap = memo(function Heatmap() {
  const { filteredData, dataVersion } = useFilteredData();

  const renderFn = useMemo(() => {
    return (context: any) => {
      renderHeatmap(context, {
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        gridSize: 20,
      });
    };
  }, []);

  const { canvasRef } = useChartRenderer({
    data: filteredData,
    dataVersion,
    renderFn,
    enabled: true,
  });

  return (
    <ChartSurface title="Density Heatmap">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        data-testid="canvas-heatmap"
      />
    </ChartSurface>
  );
});
