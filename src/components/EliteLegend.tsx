import React from 'react';
import { TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import { Badge } from './ui/badge';
import { calculateMetricTrend, calculateMetricAggregations } from '../utils/metricCalculations';

interface EliteLegendProps {
  metrics: Array<{
    name: string;
    color: string;
    visible: boolean;
  }>;
  data: Array<Record<string, any>>;
  onToggleMetric: (metricName: string) => void;
}

// 🎯 Display name mapping for metrics
const getMetricDisplayName = (metricName: string): string => {
  const nameLower = metricName.toLowerCase().trim();
  
  if (nameLower === 'cost per conversion' || 
      nameLower === 'cost_per_conversion' ||
      nameLower === 'costperconversion' ||
      nameLower === 'cost-per-conversion') {
    return 'CPC';
  }
  
  return metricName;
};

export function EliteLegend({ metrics, data, onToggleMetric }: EliteLegendProps) {
  const visibleMetrics = metrics.filter(m => m.visible);
  
  return (
    <div className="flex flex-wrap gap-4 items-center justify-center py-4">
      {visibleMetrics.map((metric) => {
        const displayName = getMetricDisplayName(metric.name);
        
        return (
          <div
            key={metric.name}
            className="flex items-center gap-2"
          >
            {/* Colored indicator with glow effect */}
            <div className="relative">
              <div 
                className="w-3 h-3 rounded-full shadow-md"
                style={{ 
                  backgroundColor: metric.color,
                  boxShadow: `0 0 8px ${metric.color}40`
                }}
              />
            </div>

            {/* Metric name */}
            <span className="font-medium text-sm text-gray-700">
              {displayName}
            </span>
          </div>
        );
      })}
    </div>
  );
}