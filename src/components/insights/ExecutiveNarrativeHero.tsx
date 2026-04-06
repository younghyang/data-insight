// Executive Narrative Hero - Single statement that answers everything
// This is NOT a component. This is a conclusion.

import React from 'react';
import { CONFIDENCE_COLORS } from '@/utils/insights/badgeConfig';
import type { ConfidenceLevel } from './types';

interface ExecutiveNarrativeHeroProps {
  narrative: string;
  confidence?: ConfidenceLevel;
  timeframe?: string;
  prediction?: string;
  className?: string;
}

export function ExecutiveNarrativeHero({ 
  narrative, 
  confidence,
  timeframe,
  prediction,
  className = '' 
}: ExecutiveNarrativeHeroProps) {
  
  // Parse narrative to emphasize numbers and percentages
  const renderNarrative = (text: string) => {
    // Match numbers with optional +/- prefix and % suffix
    const regex = /([+-]?\d+\.?\d*)(%|x)?/g;
    const parts = text.split(regex);
    
    return parts.map((part, index) => {
      // Check if this part is a number
      if (index % 3 === 1) {
        const number = part;
        const unit = parts[index + 1] || '';
        
        return (
          <span key={index} className="font-semibold text-slate-900">
            {number}{unit}
          </span>
        );
      }
      
      // Skip the unit part (already included above)
      if (index % 3 === 2) {
        return null;
      }
      
      return <span key={index}>{part}</span>;
    });
  };

  const confidenceColor = confidence ? CONFIDENCE_COLORS[confidence] : 'text-slate-600';

  return (
    <div className={`mx-auto max-w-[700px] ${className}`}>
      {/* Main Narrative - ONE statement */}
      <p className="text-[19px] leading-[1.6] text-slate-700 mb-4">
        {renderNarrative(narrative)}
      </p>

      {/* Meta Information - Small, calm, secondary */}
      <div className="space-y-1.5 text-sm">
        {/* Confidence + Timeframe (same line) */}
        <div className="flex items-center gap-3 text-slate-600">
          {confidence && (
            <span className={`font-medium ${confidenceColor}`}>
              {confidence === 'high' && 'High confidence'}
              {confidence === 'medium' && 'Medium confidence'}
              {confidence === 'low' && 'Low confidence'}
            </span>
          )}
          {timeframe && (
            <>
              {confidence && <span className="text-slate-300">•</span>}
              <span>{timeframe}</span>
            </>
          )}
        </div>

        {/* Forward-looking prediction (optional, muted) */}
        {prediction && (
          <p className="text-sm text-slate-500 italic">
            {prediction}
          </p>
        )}
      </div>
    </div>
  );
}
