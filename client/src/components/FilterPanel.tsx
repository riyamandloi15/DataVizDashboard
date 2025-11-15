import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFilterConfig } from '@/contexts/ChartWorkspaceContext';
import type { AggregationPeriod } from '@shared/schema';

export function FilterPanel() {
  const { filterConfig, setFilterConfig } = useFilterConfig();

  const handleAggregationChange = (value: string) => {
    setFilterConfig({
      ...filterConfig,
      aggregationPeriod: value as AggregationPeriod,
    });
  };

  const timeRanges = [
    { label: '1 min', value: 1 },
    { label: '5 min', value: 5 },
    { label: '1 hour', value: 60 },
    { label: 'All', value: 0 },
  ];

  return (
    <Card data-testid="filter-panel">
      <CardHeader>
        <CardTitle className="text-base">Filters & Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Time Range */}
        <div className="space-y-2">
          <Label htmlFor="time-range" className="text-sm">Time Range</Label>
          <Select defaultValue="0">
            <SelectTrigger id="time-range" data-testid="select-time-range">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              {timeRanges.map((range) => (
                <SelectItem key={range.value} value={range.value.toString()}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Aggregation */}
        <div className="space-y-2">
          <Label htmlFor="aggregation" className="text-sm">Aggregation Period</Label>
          <Select
            value={filterConfig.aggregationPeriod}
            onValueChange={handleAggregationChange}
          >
            <SelectTrigger id="aggregation" data-testid="select-aggregation">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="1min">1 minute</SelectItem>
              <SelectItem value="5min">5 minutes</SelectItem>
              <SelectItem value="1hour">1 hour</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters */}
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setFilterConfig({
            aggregationPeriod: 'none',
            categories: [],
          })}
          data-testid="button-clear-filters"
        >
          Clear Filters
        </Button>
      </CardContent>
    </Card>
  );
}
