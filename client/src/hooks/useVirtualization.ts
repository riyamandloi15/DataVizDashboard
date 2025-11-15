import { useState, useEffect, useRef, useMemo } from 'react';

export interface VirtualItem {
  index: number;
  start: number;
  size: number;
}

interface UseVirtualizationOptions {
  itemCount: number;
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

/**
 * Hook to handle virtual scrolling for large datasets
 */
export function useVirtualization({
  itemCount,
  itemHeight,
  containerHeight,
  overscan = 3,
}: UseVirtualizationOptions) {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Calculate which items should be visible
  const { virtualItems, totalHeight, startIndex, endIndex } = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
      itemCount - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    );

    const items: VirtualItem[] = [];
    for (let i = startIndex; i <= endIndex; i++) {
      items.push({
        index: i,
        start: i * itemHeight,
        size: itemHeight,
      });
    }

    return {
      virtualItems: items,
      totalHeight: itemCount * itemHeight,
      startIndex,
      endIndex,
    };
  }, [scrollTop, itemCount, itemHeight, containerHeight, overscan]);

  // Handle scroll events
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const handleScroll = () => {
      setScrollTop(element.scrollTop);
    };

    element.addEventListener('scroll', handleScroll, { passive: true });
    return () => element.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to index
  const scrollToIndex = (index: number) => {
    const element = scrollRef.current;
    if (!element) return;

    const targetScrollTop = index * itemHeight;
    element.scrollTop = targetScrollTop;
    setScrollTop(targetScrollTop);
  };

  return {
    virtualItems,
    totalHeight,
    scrollRef,
    scrollToIndex,
    startIndex,
    endIndex,
  };
}
