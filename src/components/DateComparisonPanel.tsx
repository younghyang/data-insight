import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';

interface ComparisonData {
  current: {
    value: number;
    dataPoints: number;
    period: string;
  };
  previous?: {
    value: number;
    dataPoints: number;
    period: string;
  };
  change?: {
    value: number;
    percentage: number;
    isPositive: boolean;
  };
}

interface DateComparisonPanelProps {
  metrics: Record<string, any>;
  filteredData: any[];
  originalData: any[];
  dateRange: { from: Date | undefined; to: Date | undefined };
}

export function DateComparisonPanel({ 
  metrics, 
  filteredData, 
  originalData, 
  dateRange 
}: DateComparisonPanelProps) {
  
  if (!dateRange.from && !dateRange.to) {
    return null; // Don't show comparison when no date filter is applied
  }

  const formatValue = (value: number, metric: any) => {
    const symbol = metric?.symbol || '';
    const decimalPlaces = metric?.decimalPlaces || 2;
    
    if (symbol === '$') {
      return `$${value.toFixed(decimalPlaces)}`;
    }
    return value.toFixed(decimalPlaces);
  };

  const formatChange = (change: number, isPercentage: boolean = true) => {
    if (isPercentage) {
      return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
    }
    return `${change > 0 ? '+' : ''}${change.toFixed(2)}`;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-3 w-3 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-3 w-3 text-red-600" />;
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-700 bg-green-50 border-green-200';
    if (change < 0) return 'text-red-700 bg-red-50 border-red-200';
    return 'text-gray-700 bg-gray-50 border-gray-200';
  };

  // Calculate comparison metrics
  const comparisonMetrics: Record<string, ComparisonData> = {};
  
  Object.keys(metrics).forEach(metricKey => {
    const metric = metrics[metricKey];
    const filteredValues = filteredData.map(item => parseFloat(item[metricKey]) || 0);
    const originalValues = originalData.map(item => parseFloat(item[metricKey]) || 0);
    
    const currentSum = filteredValues.reduce((acc, val) => acc + val, 0);
    const currentAvg = filteredValues.length > 0 ? currentSum / filteredValues.length : 0;
    const originalSum = originalValues.reduce((acc, val) => acc + val, 0);
    const originalAvg = originalValues.length > 0 ? originalSum / originalValues.length : 0;
    
    // Use appropriate calculation method based on metric type
    const currentValue = metric?.preferSum ? currentSum : currentAvg;
    const originalValue = metric?.preferSum ? originalSum : originalAvg;
    
    let change: { value: number; percentage: number; isPositive: boolean } | undefined;
    
    if (originalValue !== 0 && filteredData.length < originalData.length) {
      const changeValue = currentValue - originalValue;
      const changePercentage = (changeValue / originalValue) * 100;
      
      change = {
        value: changeValue,
        percentage: changePercentage,
        isPositive: changeValue > 0
      };
    }
    
    comparisonMetrics[metricKey] = {
      current: {
        value: currentValue,
        dataPoints: filteredData.length,
        period: dateRange.from && dateRange.to 
          ? `${dateRange.from.toLocaleDateString()} - ${dateRange.to.toLocaleDateString()}`
          : 'Filtered period'
      },
      previous: filteredData.length < originalData.length ? {
        value: originalValue,
        dataPoints: originalData.length,
        period: 'Full dataset'
      } : undefined,
      change
    };
  });

  // Get top 4 metrics to display
  const displayMetrics = Object.entries(comparisonMetrics)
    .filter(([key]) => !key.toLowerCase().includes('id'))
    .slice(0, 4);

  if (displayMetrics.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
      <div className="flex items-center mb-3">
        <BarChart3 className="h-4 w-4 mr-2 text-blue-600" />
        <h4 className="text-sm font-medium text-slate-900">Performance Comparison</h4>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {displayMetrics.map(([metricKey, comparison]) => {
          const metric = metrics[metricKey];
          
          return (
            <div key={metricKey} className="bg-white p-3 rounded-md border border-slate-200">
              <div className="text-xs text-slate-500 mb-1 truncate" title={metricKey}>
                {metricKey}
              </div>
              
              <div className="font-medium text-sm text-slate-900 mb-2">
                {formatValue(comparison.current.value, metric)}
              </div>
              
              {comparison.change && (
                <div className="flex items-center">
                  <Badge 
                    variant="outline" 
                    className={`text-xs px-2 py-0.5 ${getChangeColor(comparison.change.percentage)}`}
                  >
                    <span className="flex items-center space-x-1">
                      {getChangeIcon(comparison.change.percentage)}
                      <span>{formatChange(comparison.change.percentage)}</span>
                    </span>
                  </Badge>
                </div>
              )}
              
              <div className="text-xs text-slate-400 mt-1">
                {comparison.current.dataPoints} data points
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredData.length < originalData.length && (
        <div className="mt-3 text-xs text-slate-500 text-center">
          Compared to full dataset ({originalData.length} data points)
        </div>
      )}
    </Card>
  );
}