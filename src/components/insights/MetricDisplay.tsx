// Atomic metric display component - single source of truth

import React from 'react';
import { MetricData } from './types';
import { formatMetricValue, getMetricArrow, getMetricAccessibilityLabel } from '@/utils/insights/metricFormatters';
import { getMetricColor } from '@/utils/insights/badgeConfig';

interface MetricDisplayProps {
  metric: MetricData;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  showArrow?: boolean;
  isPositiveGood?: boolean;
  className?: string;
}

export function MetricDisplay({ 
  metric, 
  size = 'md',
  showLabel = true,
  showArrow = true,
  isPositiveGood = true,
  className = ''
}: MetricDisplayProps) {
  
  // Size variants
  const valueSize = {
    sm: 'text-xl',     // 20px
    md: 'text-2xl',    // 24px
    lg: 'text-3xl',    // 30px
    xl: 'text-4xl'     // 36px
  }[size];
  
  const labelSize = {
    sm: 'text-xs',     // 12px
    md: 'text-sm',     // 14px
    lg: 'text-base',   // 16px
    xl: 'text-base'    // 16px
  }[size];
  
  const color = getMetricColor(metric.direction, isPositiveGood);
  const arrow = showArrow ? getMetricArrow(metric.direction) : '';
  const formattedValue = formatMetricValue(metric);
  const accessibilityLabel = getMetricAccessibilityLabel(metric);
  
  return (
    <div className={`flex items-baseline gap-2 ${className}`} aria-label={accessibilityLabel}>
      <span className={`font-bold tracking-tight ${valueSize} ${color}`}>
        {arrow}{formattedValue}
      </span>
      {showLabel && (
        <span className={`font-medium text-slate-600 ${labelSize}`}>
          {metric.label}
        </span>
      )}
    </div>
  );
}
