// Reusable badge component for insight types

import React from 'react';
import { InsightType } from './types';
import { INSIGHT_BADGES, PRIMARY_BADGE, BadgeConfig } from '@/utils/insights/badgeConfig';

interface InsightBadgeProps {
  type: InsightType | 'primary';
  className?: string;
  size?: 'sm' | 'md';
}

export function InsightBadge({ type, className = '', size = 'md' }: InsightBadgeProps) {
  const config: BadgeConfig = type === 'primary' ? PRIMARY_BADGE : INSIGHT_BADGES[type];
  
  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-[10px]' 
    : 'px-2.5 py-1 text-[10px]';
  
  return (
    <span
      className={`
        inline-block font-bold uppercase tracking-widest rounded-md border
        ${config.color} ${config.bgColor} ${config.borderColor}
        ${sizeClasses}
        ${className}
      `}
    >
      {config.label}
    </span>
  );
}
