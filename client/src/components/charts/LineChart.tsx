import { useMemo, memo } from 'react';
import { ChartSurface } from './ChartSurface';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { renderLineChart } from './renderers/lineRenderer';
import { useFilteredData } from '@/contexts/ChartWorkspaceContext';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export const LineChart = memo(function LineChart() {
  const { filteredData, dataVersion } = useFilteredData();
  const isDark = document.documentElement.classList.contains('dark');

  const renderFn = useMemo(() => {
    return (context: any) => {
      renderLineChart(context, {
        chartId: 'line-chart',
        dataVersion,
        showGrid: true,
        color: 'hsl(217, 91%, 60%)',
        lineWidth: 2,
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
      });
    };
  }, [dataVersion, isDark]);

  const { canvasRef } = useChartRenderer({
    data: filteredData,
    dataVersion,
    renderFn,
    enabled: true,
  });

  const controls = (
    <>
      <Button size="icon" variant="ghost" data-testid="button-zoom-in">
        <ZoomIn className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" data-testid="button-zoom-out">
        <ZoomOut className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" data-testid="button-reset-zoom">
        <RotateCcw className="h-4 w-4" />
      </Button>
    </>
  );

  return (
    <ChartSurface title="Real-time Line Chart" controls={controls}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        data-testid="canvas-line-chart"
      />
    </ChartSurface>
  );
});
