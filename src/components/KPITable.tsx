import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface KPITableProps {
  metrics?: Record<string, {
    sum: number;
    avg: number;
    min: number;
    max: number;
    count: number;
    preferSum?: boolean;
    isPercentage?: boolean;
    dataType?: string;
    symbol?: string;
    decimalPlaces?: number;
    changePercent?: number;
    comparisonSum?: number;
    comparisonAvg?: number;
  }>;
  chartData?: Array<Record<string, any>>;
  orderedMetricNames?: string[];
}

// Sparkline component - renders mini bar chart
const Sparkline: React.FC<{ data: number[] }> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-slate-400 text-sm">—</div>;
  }
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  // Normalize data to 0-1 range
  const normalized = data.map(v => (v - min) / range);
  
  // Unicode block elements for sparkline
  const blocks = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
  
  return (
    <div className="font-mono text-cyan-500 text-base tracking-tight">
      {normalized.map((height, i) => {
        const blockIndex = Math.min(Math.floor(height * blocks.length), blocks.length - 1);
        return <span key={i}>{blocks[blockIndex]}</span>;
      })}
    </div>
  );
};

// Format metric value based on type
const formatMetricValue = (
  value: number, 
  metricName: string, 
  dataType?: string, 
  symbol?: string, 
  decimalPlaces?: number
): string => {
  const name = metricName.toLowerCase();
  
  // Use metadata if available
  if (dataType && decimalPlaces !== undefined) {
    switch (dataType) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces
        }).format(value);
        
      case 'percentage':
        const displayValue = value <= 1 ? value * 100 : value;
        return `${displayValue.toFixed(decimalPlaces)}%`;
        
      case 'integer':
        if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        return Math.round(value).toLocaleString();
        
      case 'decimal':
        return value.toFixed(decimalPlaces) + (symbol || '');
    }
  }
  
  // Pattern-based fallback
  if (name.includes('ctr') || name.includes('rate') || name.includes('percent')) {
    const displayValue = value <= 1 ? value * 100 : value;
    return `${displayValue.toFixed(1)}%`;
  }
  
  if (name.includes('cpc') || name.includes('cost') || name.includes('revenue') || name.includes('value')) {
    return `$${value.toFixed(2)}`;
  }
  
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
};

// Determine if metric should show sum or average
const getDisplayValue = (metricName: string, metric: any): number => {
  const name = metricName.toLowerCase();
  
  // Use preferSum metadata if available
  if (metric.preferSum !== undefined) {
    return metric.preferSum ? metric.sum : metric.avg;
  }
  
  // Pattern-based detection
  if (name.includes('rate') || name.includes('percent') || name.includes('ctr') || 
      name.includes('cpc') || name.includes('roas') || name.includes('avg')) {
    return metric.avg;
  }
  
  return metric.sum;
};

// Determine if increase is good (green) or bad (red)
const isIncreasePositive = (metricName: string): boolean => {
  const name = metricName.toLowerCase();
  
  // Lower is better for costs
  if (name.includes('cpc') || name.includes('cpa') || name.includes('cost per') || 
      (name.includes('cost') && !name.includes('effectiveness'))) {
    return false;
  }
  
  // Higher is better (default)
  return true;
};

export function KPITable({ metrics = {}, chartData = [], orderedMetricNames }: KPITableProps) {
  // Get metric order
  const metricNames = orderedMetricNames || Object.keys(metrics);
  
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Table */}
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Metric
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Current
            </th>
            <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Trend
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Previous
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Change
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {metricNames.map((metricName) => {
            const metric = metrics[metricName];
            if (!metric) return null;
            
            // Get current value
            const currentValue = getDisplayValue(metricName, metric);
            
            // Get previous value
            const previousValue = metric.comparisonSum !== undefined 
              ? (metric.preferSum ? metric.comparisonSum : metric.comparisonAvg || 0)
              : currentValue * 0.9; // Fallback
            
            // Calculate change percentage
            const changePercent = previousValue !== 0 
              ? ((currentValue - previousValue) / previousValue) * 100 
              : 0;
            
            // Extract trend data (last 8 points)
            const trendData: number[] = [];
            if (chartData && chartData.length > 0) {
              const recentData = chartData.slice(-8);
              recentData.forEach(point => {
                const value = point[metricName];
                if (value !== undefined && value !== null) {
                  trendData.push(typeof value === 'number' ? value : parseFloat(value) || 0);
                }
              });
            }
            
            // Format values
            const currentFormatted = formatMetricValue(
              currentValue, 
              metricName, 
              metric.dataType, 
              metric.symbol, 
              metric.decimalPlaces
            );
            const previousFormatted = formatMetricValue(
              previousValue, 
              metricName, 
              metric.dataType, 
              metric.symbol, 
              metric.decimalPlaces
            );
            
            // Determine change styling
            const isPositive = changePercent > 0;
            const isNegative = changePercent < 0;
            const isGoodChange = (isPositive && isIncreasePositive(metricName)) || 
                                 (isNegative && !isIncreasePositive(metricName));
            
            return (
              <tr 
                key={metricName}
                className="hover:bg-slate-50/50 transition-colors"
              >
                {/* Metric Name */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-slate-900">
                    {metricName}
                  </span>
                </td>
                
                {/* Current Value */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-lg font-semibold text-slate-900">
                    {currentFormatted}
                  </span>
                </td>
                
                {/* Trend Sparkline */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex justify-center">
                    <Sparkline data={trendData} />
                  </div>
                </td>
                
                {/* Previous Value */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-sm font-medium text-slate-600">
                    {previousFormatted}
                  </span>
                </td>
                
                {/* Change */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className={`inline-flex items-center gap-1 ${
                    isGoodChange 
                      ? 'text-emerald-600' 
                      : isPositive || isNegative
                        ? 'text-red-600'
                        : 'text-slate-600'
                  }`}>
                    {isPositive ? (
                      <ArrowUp className="w-4 h-4" />
                    ) : isNegative ? (
                      <ArrowDown className="w-4 h-4" />
                    ) : null}
                    <span className="text-sm font-semibold">
                      {Math.abs(changePercent).toFixed(0)}%
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
