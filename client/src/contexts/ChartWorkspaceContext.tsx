import { createContext, useContext, useState, useCallback, useRef, ReactNode, useMemo } from 'react';
import type { DataPoint, FilterConfig, PerformanceMetrics } from '@shared/schema';
import { applyFilters, maintainSlidingWindow } from '@/lib/dataTransforms';
import { PerformanceTracker } from '@/lib/performanceUtils';

interface ChartWorkspaceContextType {
  rawData: DataPoint[];
  filteredData: DataPoint[];
  filterConfig: FilterConfig;
  performanceMetrics: PerformanceMetrics;
  isStreaming: boolean;
  dataVersion: number;
  addDataPoints: (points: DataPoint[]) => void;
  setFilterConfig: (config: FilterConfig) => void;
  updatePerformanceMetrics: (metrics: Partial<PerformanceMetrics>) => void;
  clearData: () => void;
  setIsStreaming: (streaming: boolean) => void;
  startRenderMeasure: () => () => void;
  startUpdateMeasure: () => () => void;
}

const ChartWorkspaceContext = createContext<ChartWorkspaceContextType | null>(null);

export function ChartWorkspaceProvider({ children }: { children: ReactNode }) {
  const [rawData, setRawData] = useState<DataPoint[]>([]);
  const [dataVersion, setDataVersion] = useState(0);
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({
    aggregationPeriod: 'none',
    categories: [],
  });
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    memoryUsage: 0,
    dataPointCount: 0,
    renderTime: 0,
    updateTime: 0,
  });
  const [isStreaming, setIsStreaming] = useState(false);

  // Use ref to avoid re-renders during rapid updates
  const dataRef = useRef<DataPoint[]>([]);
  const renderTrackerRef = useRef(new PerformanceTracker());
  const updateTrackerRef = useRef(new PerformanceTracker());

  const addDataPoints = useCallback((points: DataPoint[]) => {
    const newData = [...dataRef.current, ...points];
    // Maintain sliding window (max 50k points, 5 minutes)
    const windowedData = maintainSlidingWindow(newData, 50000, 5 * 60 * 1000);
    
    dataRef.current = windowedData;
    setRawData(windowedData);
    setDataVersion(v => v + 1);
  }, []);

  const updatePerformanceMetrics = useCallback((metrics: Partial<PerformanceMetrics>) => {
    setPerformanceMetrics(prev => ({ ...prev, ...metrics }));
  }, []);

  const clearData = useCallback(() => {
    dataRef.current = [];
    setRawData([]);
    setDataVersion(v => v + 1);
  }, []);

  // Performance measurement helpers
  const startRenderMeasure = useCallback(() => {
    const stopFn = renderTrackerRef.current.startMeasure('render');
    return () => {
      stopFn();
      const avgRenderTime = renderTrackerRef.current.getAverage('render');
      setPerformanceMetrics(prev => ({ ...prev, renderTime: avgRenderTime }));
    };
  }, []);

  const startUpdateMeasure = useCallback(() => {
    const stopFn = updateTrackerRef.current.startMeasure('update');
    return () => {
      stopFn();
      const avgUpdateTime = updateTrackerRef.current.getAverage('update');
      setPerformanceMetrics(prev => ({ ...prev, updateTime: avgUpdateTime }));
    };
  }, []);

  // Memoize filtered data to prevent recalculation on every render
  const filteredData = useMemo(() => {
    return applyFilters(rawData, filterConfig);
  }, [rawData, filterConfig]);

  const value: ChartWorkspaceContextType = useMemo(() => ({
    rawData,
    filteredData,
    filterConfig,
    performanceMetrics,
    isStreaming,
    dataVersion,
    addDataPoints,
    setFilterConfig,
    updatePerformanceMetrics,
    clearData,
    setIsStreaming,
    startRenderMeasure,
    startUpdateMeasure,
  }), [rawData, filteredData, filterConfig, performanceMetrics, isStreaming, dataVersion, addDataPoints, updatePerformanceMetrics, clearData, startRenderMeasure, startUpdateMeasure]);

  return (
    <ChartWorkspaceContext.Provider value={value}>
      {children}
    </ChartWorkspaceContext.Provider>
  );
}

export function useChartWorkspace() {
  const context = useContext(ChartWorkspaceContext);
  if (!context) {
    throw new Error('useChartWorkspace must be used within ChartWorkspaceProvider');
  }
  return context;
}

// Selector hooks to prevent unnecessary re-renders
export function useFilteredData() {
  const { filteredData, dataVersion } = useChartWorkspace();
  return { filteredData, dataVersion };
}

export function usePerformanceMetrics() {
  const { performanceMetrics } = useChartWorkspace();
  return performanceMetrics;
}

export function useFilterConfig() {
  const { filterConfig, setFilterConfig } = useChartWorkspace();
  return { filterConfig, setFilterConfig };
}
