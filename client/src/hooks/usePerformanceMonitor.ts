import { useEffect, useRef } from 'react';
import { frameScheduler } from '@/lib/FrameScheduler';
import { FPSCounter, getMemoryUsage, PerformanceTracker } from '@/lib/performanceUtils';
import { useChartWorkspace } from '@/contexts/ChartWorkspaceContext';

/**
 * Hook to monitor and track performance metrics
 */
export function usePerformanceMonitor() {
  const { updatePerformanceMetrics, filteredData } = useChartWorkspace();
  const fpsCounterRef = useRef(new FPSCounter());
  const trackerRef = useRef(new PerformanceTracker());
  const updateCounterRef = useRef(0);

  useEffect(() => {
    const monitorId = 'performance-monitor';

    const unsubscribe = frameScheduler.subscribe(monitorId, (_deltaTime, timestamp) => {
      fpsCounterRef.current.recordFrame(timestamp);
      
      // Update metrics every 30 frames (~500ms at 60fps)
      updateCounterRef.current++;
      if (updateCounterRef.current >= 30) {
        updateCounterRef.current = 0;
        
        updatePerformanceMetrics({
          fps: fpsCounterRef.current.getFPS(),
          memoryUsage: getMemoryUsage(),
          dataPointCount: filteredData.length,
        });
      }
    });

    return unsubscribe;
  }, [updatePerformanceMetrics, filteredData.length]);

  const startMeasure = (key: string) => {
    return trackerRef.current.startMeasure(key);
  };

  const getAverage = (key: string) => {
    return trackerRef.current.getAverage(key);
  };

  return { startMeasure, getAverage };
}
