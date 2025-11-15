import { useMemo, memo } from 'react';
import { ChartSurface } from './ChartSurface';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { renderBarChart } from './renderers/barRenderer';
import { useFilteredData } from '@/contexts/ChartWorkspaceContext';

export const BarChart = memo(function BarChart() {
  const { filteredData, dataVersion } = useFilteredData();

  const renderFn = useMemo(() => {
    return (context: any) => {
      renderBarChart(context, {
        showGrid: true,
        color: 'hsl(187, 71%, 68%)',
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        maxBars: 50,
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
    <ChartSurface title="Aggregated Bar Chart">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        data-testid="canvas-bar-chart"
      />
    </ChartSurface>
  );
});
