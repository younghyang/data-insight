import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, Minus, GitCompare, Calendar } from 'lucide-react';

interface ComparisonData {
  primary: {
    value: number;
    dataPoints: number;
    period: string;
  };
  comparison: {
    value: number;
    dataPoints: number;
    period: string;
  };
  change: {
    value: number;
    percentage: number;
    isPositive: boolean;
  };
}

interface CustomDateComparisonPanelProps {
  metrics: Record<string, any>;
  originalData: any[];
  comparisonData: {
    primary: { from: Date | undefined; to: Date | undefined };
    comparison: { from: Date | undefined; to: Date | undefined };
  };
}

export function CustomDateComparisonPanel({ 
  metrics, 
  originalData,
  comparisonData
}: CustomDateComparisonPanelProps) {
  
  if (!comparisonData.primary.from || !comparisonData.primary.to || !comparisonData.comparison?.from || !comparisonData.comparison?.to) {
    return null;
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

  const filterDataByRange = (data: any[], range: { from: Date; to: Date }) => {
    return data.filter(item => {
      if (!item.date) return false;
      const itemDate = new Date(item.date);
      return itemDate >= range.from && itemDate <= range.to;
    });
  };

  // Filter data for both date ranges
  const primaryData = filterDataByRange(originalData, {
    from: comparisonData.primary.from!,
    to: comparisonData.primary.to!
  });

  const comparisonDataFiltered = filterDataByRange(originalData, {
    from: comparisonData.comparison!.from!,
    to: comparisonData.comparison!.to!
  });

  // Calculate comparison metrics
  const comparisonMetrics: Record<string, ComparisonData> = {};
  
  Object.keys(metrics).forEach(metricKey => {
    const metric = metrics[metricKey];
    
    // Primary range calculations
    const primaryValues = primaryData.map(item => parseFloat(item[metricKey]) || 0);
    const primarySum = primaryValues.reduce((acc, val) => acc + val, 0);
    const primaryAvg = primaryValues.length > 0 ? primarySum / primaryValues.length : 0;
    const primaryValue = metric?.preferSum ? primarySum : primaryAvg;
    
    // Comparison range calculations
    const comparisonValues = comparisonDataFiltered.map(item => parseFloat(item[metricKey]) || 0);
    const comparisonSum = comparisonValues.reduce((acc, val) => acc + val, 0);
    const comparisonAvg = comparisonValues.length > 0 ? comparisonSum / comparisonValues.length : 0;
    const comparisonValue = metric?.preferSum ? comparisonSum : comparisonAvg;
    
    // Calculate change
    let change: { value: number; percentage: number; isPositive: boolean };
    
    if (comparisonValue !== 0) {
      const changeValue = primaryValue - comparisonValue;
      const changePercentage = (changeValue / comparisonValue) * 100;
      
      change = {
        value: changeValue,
        percentage: changePercentage,
        isPositive: changeValue > 0
      };
    } else {
      change = {
        value: primaryValue,
        percentage: primaryValue > 0 ? 100 : 0,
        isPositive: primaryValue > 0
      };
    }
    
    comparisonMetrics[metricKey] = {
      primary: {
        value: primaryValue,
        dataPoints: primaryData.length,
        period: `${comparisonData.primary.from!.toLocaleDateString()} - ${comparisonData.primary.to!.toLocaleDateString()}`
      },
      comparison: {
        value: comparisonValue,
        dataPoints: comparisonDataFiltered.length,
        period: `${comparisonData.comparison!.from!.toLocaleDateString()} - ${comparisonData.comparison!.to!.toLocaleDateString()}`
      },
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
    <Card className="p-4 bg-gradient-to-r from-blue-50 via-purple-50 to-green-50 border border-blue-200">
      <div className="flex items-center mb-3">
        <GitCompare className="h-4 w-4 mr-2 text-purple-600" />
        <h4 className="text-sm font-medium text-slate-900">Custom Date Range Comparison</h4>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {displayMetrics.map(([metricKey, comparison]) => {
          const metric = metrics[metricKey];
          
          return (
            <div key={metricKey} className="bg-white p-3 rounded-md border border-slate-200">
              <div className="text-xs text-slate-500 mb-1 truncate" title={metricKey}>
                {metricKey}
              </div>
              
              {/* Primary Value */}
              <div className="font-medium text-sm text-slate-900 mb-1">
                {formatValue(comparison.primary.value, metric)}
                <Badge 
                  variant="outline" 
                  className="text-xs ml-2 px-1.5 py-0.5 bg-blue-50 text-blue-700 border-blue-200"
                >
                  Primary
                </Badge>
              </div>
              
              {/* Comparison Value */}
              <div className="text-xs text-slate-600 mb-2">
                vs {formatValue(comparison.comparison.value, metric)}
                <Badge 
                  variant="outline" 
                  className="text-xs ml-1 px-1.5 py-0.5 bg-purple-50 text-purple-700 border-purple-200"
                >
                  Compare
                </Badge>
              </div>
              
              {/* Change Badge */}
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
              
              <div className="text-xs text-slate-400 mt-1">
                {comparison.primary.dataPoints} vs {comparison.comparison.dataPoints} points
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-3 text-xs text-slate-500 text-center">
        <div className="flex items-center justify-center space-x-2">
          <Calendar className="h-3 w-3" />
          <span>
            {comparisonData.primary.from!.toLocaleDateString()} - {comparisonData.primary.to!.toLocaleDateString()}
          </span>
          <span className="text-slate-400">vs</span>
          <span>
            {comparisonData.comparison!.from!.toLocaleDateString()} - {comparisonData.comparison!.to!.toLocaleDateString()}
          </span>
        </div>
      </div>
    </Card>
  );
}