import { memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilteredData } from '@/contexts/ChartWorkspaceContext';
import { useVirtualization } from '@/hooks/useVirtualization';

export const VirtualDataTable = memo(function VirtualDataTable() {
  const { filteredData: data } = useFilteredData();
  const containerHeight = 400;
  const itemHeight = 40;

  const { virtualItems, totalHeight, scrollRef } = useVirtualization({
    itemCount: data.length,
    itemHeight,
    containerHeight,
    overscan: 5,
  });

  return (
    <Card data-testid="virtual-data-table">
      <CardHeader>
        <CardTitle className="text-base">Data Table ({data.length.toLocaleString()} rows)</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div
          ref={scrollRef}
          className="overflow-auto"
          style={{ height: containerHeight }}
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            {/* Table Header */}
            <div className="sticky top-0 z-10 bg-card border-b grid grid-cols-4 gap-4 px-4 py-3 text-sm font-medium">
              <div>Index</div>
              <div>Timestamp</div>
              <div>Value</div>
              <div>Category</div>
            </div>

            {/* Virtual Rows */}
            {virtualItems.map((virtualItem) => {
              const item = data[virtualItem.index];
              if (!item) return null;

              return (
                <div
                  key={virtualItem.index}
                  className="absolute left-0 right-0 grid grid-cols-4 gap-4 px-4 py-2 text-sm border-b hover-elevate"
                  style={{
                    top: virtualItem.start,
                    height: virtualItem.size,
                  }}
                  data-testid={`row-data-${virtualItem.index}`}
                >
                  <div className="font-mono text-muted-foreground">
                    {virtualItem.index}
                  </div>
                  <div className="font-mono text-sm">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="font-mono font-medium">
                    {item.value.toFixed(2)}
                  </div>
                  <div className="text-muted-foreground">
                    {item.category || '-'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
