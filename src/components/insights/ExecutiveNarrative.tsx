// Executive Narrative - Hero section (NOT a card)
// Clean, human-readable conclusion with subtle number emphasis

import React from 'react';

interface ExecutiveNarrativeProps {
  narrative: string;
  className?: string;
}

export function ExecutiveNarrative({ narrative, className = '' }: ExecutiveNarrativeProps) {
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

  return (
    <div className={`mx-auto max-w-2xl ${className}`}>
      <p className="text-lg leading-relaxed text-slate-700">
        {renderNarrative(narrative)}
      </p>
    </div>
  );
}
