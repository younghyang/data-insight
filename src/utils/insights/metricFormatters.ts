// Metric formatting utilities

import { MetricData } from '@/components/insights/types';

export function formatMetricValue(metric: MetricData): string {
  const sign = metric.value > 0 ? '+' : '';
  const value = metric.value;
  
  switch (metric.unit) {
    case '%':
      return `${sign}${value}%`;
    case '$':
      return `$${sign}${value}`;
    case 'pts':
      return `${sign}${value} pts`;
    case 'x':
      return `${sign}${value}x`;
    default:
      return `${sign}${value}`;
  }
}

export function getMetricArrow(direction: 'up' | 'down' | 'neutral'): string {
  switch (direction) {
    case 'up':
      return '↑';
    case 'down':
      return '↓';
    default:
      return '';
  }
}

export function getMetricAccessibilityLabel(metric: MetricData): string {
  const direction = metric.direction === 'up' ? 'increased' : 
                   metric.direction === 'down' ? 'decreased' : 'unchanged';
  return `${metric.label} ${direction} by ${Math.abs(metric.value)}${metric.unit || ''}`;
}
