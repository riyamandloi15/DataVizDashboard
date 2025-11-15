import { useEffect, useRef, useCallback } from 'react';
import { useChartWorkspace } from '@/contexts/ChartWorkspaceContext';
import { apiRequest } from '@/lib/queryClient';
import { frameScheduler } from '@/lib/FrameScheduler';

/**
 * Hook for real-time data streaming from backend
 * Initializes once and streams continuously while enabled
 */
export function useDataStream() {
  const { addDataPoints, isStreaming, clearData, setIsStreaming, startUpdateMeasure } = useChartWorkspace();
  const intervalRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  const isInitializingRef = useRef(false);

  // Initialize with data from backend (only once)
  const initializeData = useCallback(async () => {
    if (isInitializedRef.current || isInitializingRef.current) return;
    
    isInitializingRef.current = true;
    
    try {
      const response = await apiRequest('POST', '/api/data/initialize', {
        count: 1000,
      });
      
      const { data } = await response.json();
      clearData(); // Clear any existing data
      addDataPoints(data);
      isInitializedRef.current = true;
      
      // Auto-enable streaming after successful initialization
      setIsStreaming(true);
    } catch (error) {
      console.error('Failed to initialize data:', error);
    } finally {
      isInitializingRef.current = false;
    }
  }, [addDataPoints, clearData, setIsStreaming]);

  // Stream new data from backend (continues from server state)
  const streamData = useCallback(async () => {
    if (!isStreaming) return;
    
    // Start measuring before fetch begins
    const stopMeasure = startUpdateMeasure();
    
    try {
      // Fetch data from backend
      const response = await apiRequest('POST', '/api/data/stream', {
        count: 10,
      });
      
      // Parse JSON response
      const { data } = await response.json();
      
      // Process and add data points (triggers state update)
      addDataPoints(data);
      
      // Schedule measurement stop after frame renders (non-blocking)
      frameScheduler.flush().then(() => {
        stopMeasure();
      });
    } catch (error) {
      console.error('Failed to stream data:', error);
      // Don't record metrics on failed updates
    }
  }, [isStreaming, addDataPoints, startUpdateMeasure]);

  // Initialize on mount
  useEffect(() => {
    if (!isInitializedRef.current && !isInitializingRef.current) {
      initializeData();
    }
  }, [initializeData]);

  // Set up streaming when enabled
  useEffect(() => {
    if (!isStreaming || !isInitializedRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Stream every 100ms
    intervalRef.current = window.setInterval(streamData, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, streamData]);
}
