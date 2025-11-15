import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ChartSurfaceProps {
  title: string;
  controls?: ReactNode;
  children: ReactNode;
  height?: string;
}

/**
 * Base chart container component
 * Provides consistent layout and styling for all chart types
 */
export function ChartSurface({ title, controls, children, height = 'h-[400px]' }: ChartSurfaceProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
        {controls && <div className="flex gap-2">{controls}</div>}
      </CardHeader>
      <CardContent className={`flex-1 ${height} p-0 px-6 pb-6`}>
        {children}
      </CardContent>
    </Card>
  );
}
