import { useMemo, memo } from 'react';
import { ChartSurface } from './ChartSurface';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { renderScatterPlot } from './renderers/scatterRenderer';
import { useFilteredData } from '@/contexts/ChartWorkspaceContext';

export const ScatterPlot = memo(function ScatterPlot() {
  const { filteredData, dataVersion } = useFilteredData();

  const renderFn = useMemo(() => {
    return (context: any) => {
      renderScatterPlot(context, {
        showGrid: true,
        color: 'hsl(142, 76%, 65%)',
        pointRadius: 3,
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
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
    <ChartSurface title="Scatter Plot">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        data-testid="canvas-scatter-plot"
      />
    </ChartSurface>
  );
});
