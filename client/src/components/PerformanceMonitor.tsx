import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePerformanceMetrics } from '@/contexts/ChartWorkspaceContext';
import { Activity, Cpu, Database, Clock } from 'lucide-react';

export function PerformanceMonitor() {
  const metrics = usePerformanceMetrics();

  const metricCards = [
    {
      label: 'FPS',
      value: metrics.fps,
      icon: Activity,
      color: 'text-chart-1',
      testId: 'text-fps',
    },
    {
      label: 'Memory',
      value: `${metrics.memoryUsage} MB`,
      icon: Cpu,
      color: 'text-chart-2',
      testId: 'text-memory',
    },
    {
      label: 'Data Points',
      value: metrics.dataPointCount.toLocaleString(),
      icon: Database,
      color: 'text-chart-3',
      testId: 'text-data-points',
    },
    {
      label: 'Render Time',
      value: `${metrics.renderTime.toFixed(2)} ms`,
      icon: Clock,
      color: 'text-chart-4',
      testId: 'text-render-time',
    },
  ];

  return (
    <div className="space-y-4" data-testid="performance-monitor">
      <h3 className="text-lg font-semibold">Performance Metrics</h3>
      <div className="grid gap-4">
        {metricCards.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">
                {metric.label}
              </CardTitle>
              <metric.icon className={`h-4 w-4 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold font-mono ${metric.color}`} data-testid={metric.testId}>
                {metric.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
