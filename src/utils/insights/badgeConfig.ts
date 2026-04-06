// Centralized badge configuration for insight types

import { InsightType } from '@/components/insights/types';

export interface BadgeConfig {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const INSIGHT_BADGES: Record<InsightType, BadgeConfig> = {
  anomaly: {
    label: 'Anomaly',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200'
  },
  trend: {
    label: 'Momentum',
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200'
  },
  efficiency: {
    label: 'Performance',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200'
  },
  pattern: {
    label: 'Pattern',
    color: 'text-slate-700',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-200'
  }
} as const;

export const PRIMARY_BADGE: BadgeConfig = {
  label: 'Key Insight',
  color: 'text-indigo-700',
  bgColor: 'bg-indigo-50',
  borderColor: 'border-indigo-200'
} as const;

// Metric color system - semantic and consistent (updated to match spec)
export const METRIC_COLORS = {
  positive: 'text-emerald-600',
  negative: 'text-rose-600',
  neutral: 'text-slate-600',
  highlight: 'text-indigo-600'
} as const;

// Confidence indicator colors
export const CONFIDENCE_COLORS = {
  high: 'text-emerald-600',
  medium: 'text-slate-600',
  low: 'text-amber-600'
} as const;

// Get metric color based on direction and context
export function getMetricColor(
  direction: 'up' | 'down' | 'neutral',
  isPositiveGood: boolean = true
): string {
  if (direction === 'neutral') return METRIC_COLORS.neutral;
  
  if (direction === 'up') {
    return isPositiveGood ? METRIC_COLORS.positive : METRIC_COLORS.negative;
  }
  
  return isPositiveGood ? METRIC_COLORS.negative : METRIC_COLORS.positive;
}