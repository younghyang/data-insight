import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from './ui/card';

interface EventComparison {
  date: string;
  event: string;
  deltaSpend: number;
  deltaConversions: number;
  incremenatalRoas: number;
  wow: number;
  mom: number;
  yoy: number;
}

interface ChartHoverPanelProps {
  isVisible?: boolean;
  position?: 'bottom-right' | 'below-legend';
  data?: EventComparison[];
  className?: string;
}

export function ChartHoverPanel({ 
  isVisible = true, 
  position = 'bottom-right',
  data,
  className = '' 
}: ChartHoverPanelProps) {
  
  // Sample data for demonstration
  const sampleData: EventComparison[] = data || [
    {
      date: 'Nov 12',
      event: 'Budget +47%',
      deltaSpend: 18420,
      deltaConversions: 1847,
      incremenatalRoas: 4.8,
      wow: 47,
      mom: 23,
      yoy: 156
    },
    {
      date: 'Nov 10',
      event: 'Campaign Launch',
      deltaSpend: 8500,
      deltaConversions: 920,
      incremenatalRoas: 3.2,
      wow: 22,
      mom: 18,
      yoy: 89
    },
    {
      date: 'Nov 8',
      event: 'Ad Creative Refresh',
      deltaSpend: 2100,
      deltaConversions: 340,
      incremenatalRoas: 5.1,
      wow: 8,
      mom: 12,
      yoy: 34
    }
  ];

  const formatCurrency = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}$${Math.abs(value).toLocaleString()}`;
  };

  const formatNumber = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${Math.abs(value).toLocaleString()}`;
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value}%`;
  };

  const getTrendIcon = (value: number) => {
    if (value > 0) return <TrendingUp className="h-3 w-3 text-green-600" />;
    if (value < 0) return <TrendingDown className="h-3 w-3 text-red-600" />;
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const getTrendColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-500';
  };

  if (!isVisible) return null;

  return (
    <div 
      className={`absolute ${position === 'bottom-right' ? 'bottom-0 right-0' : 'bottom-0 left-0'} z-50 animate-in slide-in-from-bottom-2 duration-200 ${className}`}
      style={{ 
        width: position === 'bottom-right' ? 'auto' : '100%',
        maxWidth: '800px'
      }}
    >
      <Card className="bg-white/95 backdrop-blur-md border border-gray-200 shadow-xl rounded-lg overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Key Events & Comparisons</h4>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left py-2 px-3 font-medium text-gray-700">Date</th>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Event</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Δ Spend</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Δ Conversions</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Incr. ROAS</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">WoW</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">MoM</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">YoY</th>
              </tr>
            </thead>
            <tbody>
              {sampleData.map((row, index) => (
                <tr 
                  key={index} 
                  className="border-b border-gray-100 hover:bg-blue-50/30 transition-colors"
                >
                  <td className="py-2.5 px-3 font-medium text-gray-900">{row.date}</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-xs font-medium">
                      {row.event}
                    </span>
                  </td>
                  <td className={`py-2.5 px-3 text-right font-medium ${getTrendColor(row.deltaSpend)}`}>
                    <div className="flex items-center justify-end gap-1">
                      {getTrendIcon(row.deltaSpend)}
                      {formatCurrency(row.deltaSpend)}
                    </div>
                  </td>
                  <td className={`py-2.5 px-3 text-right font-medium ${getTrendColor(row.deltaConversions)}`}>
                    <div className="flex items-center justify-end gap-1">
                      {getTrendIcon(row.deltaConversions)}
                      {formatNumber(row.deltaConversions)}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-green-100 text-green-700 font-semibold">
                      {row.incremenatalRoas.toFixed(1)}×
                    </span>
                  </td>
                  <td className={`py-2.5 px-3 text-right font-medium ${getTrendColor(row.wow)}`}>
                    {formatPercentage(row.wow)}
                  </td>
                  <td className={`py-2.5 px-3 text-right font-medium ${getTrendColor(row.mom)}`}>
                    {formatPercentage(row.mom)}
                  </td>
                  <td className={`py-2.5 px-3 text-right font-medium ${getTrendColor(row.yoy)}`}>
                    {formatPercentage(row.yoy)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer - subtle gradient */}
        <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"></div>
      </Card>
    </div>
  );
}
