import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { ScatterPlot } from '@/components/charts/ScatterPlot';
import { Heatmap } from '@/components/charts/Heatmap';
import { PerformanceMonitor } from '@/components/PerformanceMonitor';
import { FilterPanel } from '@/components/FilterPanel';
import { VirtualDataTable } from '@/components/VirtualDataTable';
import { ChartWorkspaceProvider, useChartWorkspace } from '@/contexts/ChartWorkspaceContext';
import { useDataStream } from '@/hooks/useDataStream';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Play, Pause, RotateCw, Plus, Minus } from 'lucide-react';
import { generateTimeSeriesData } from '@/lib/dataGenerator';

function DashboardContent() {
  const { isStreaming, setIsStreaming, addDataPoints, clearData } = useChartWorkspace();
  
  // Start data stream and performance monitoring
  useDataStream();
  usePerformanceMonitor();

  const handleGenerateData = (count: number) => {
    const data = generateTimeSeriesData(count, Date.now() - 60 * 60 * 1000, {
      valueMin: 0,
      valueMax: 100,
      trend: 'none',
      volatility: 1,
    });
    addDataPoints(data);
  };

  const handleStressTest = () => {
    handleGenerateData(10000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 h-16 border-b bg-background px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold">Performance Dashboard</h1>
          <Badge variant="secondary" className="font-mono" data-testid="badge-status">
            {isStreaming ? 'Live' : 'Paused'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Data Generation Controls */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleGenerateData(1000)}
            data-testid="button-generate-1k"
          >
            <Plus className="h-4 w-4 mr-1" />
            1K
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleGenerateData(5000)}
            data-testid="button-generate-5k"
          >
            <Plus className="h-4 w-4 mr-1" />
            5K
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleStressTest}
            data-testid="button-stress-test"
          >
            <Plus className="h-4 w-4 mr-1" />
            10K
          </Button>

          {/* Stream Controls */}
          <Button
            size="sm"
            variant={isStreaming ? 'default' : 'outline'}
            onClick={() => setIsStreaming(!isStreaming)}
            data-testid="button-toggle-stream"
          >
            {isStreaming ? (
              <>
                <Pause className="h-4 w-4 mr-1" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-1" />
                Stream
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={clearData}
            data-testid="button-clear-data"
          >
            <RotateCw className="h-4 w-4 mr-1" />
            Clear
          </Button>

          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="flex gap-6">
          {/* Charts Grid */}
          <div className="flex-1 space-y-6">
            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LineChart />
              <BarChart />
              <ScatterPlot />
              <Heatmap />
            </div>

            {/* Data Table */}
            <VirtualDataTable />
          </div>

          {/* Right Sidebar */}
          <div className="w-80 space-y-6">
            <PerformanceMonitor />
            <FilterPanel />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ChartWorkspaceProvider>
      <DashboardContent />
    </ChartWorkspaceProvider>
  );
}
