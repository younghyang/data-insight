// Explanation panel component - shows AI reasoning

import React from 'react';
import { InsightExplanation } from './types';

interface ExplanationPanelProps {
  explanation: InsightExplanation;
  size?: 'sm' | 'md';
}

export function ExplanationPanel({ explanation, size = 'md' }: ExplanationPanelProps) {
  const isCompact = size === 'sm';
  
  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200 rounded-lg p-4 shadow-sm">
      <div className="max-w-none space-y-3">
        {/* Contributing Factors */}
        {explanation.factors.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-slate-800 mb-2 uppercase tracking-wide">
              Detected Contributing Factors
            </p>
            <div className={`grid ${isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-2`}>
              {explanation.factors.map((factor, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-2 bg-white/60 rounded-md p-2.5 border border-slate-200/50"
                >
                  <div className="shrink-0 w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5" />
                  <span className="text-xs text-slate-700 leading-relaxed">{factor}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interpretation */}
        {explanation.interpretation && (
          <div className="bg-white/60 rounded-md p-3 border border-slate-200/50">
            <p className="text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-slate-900 uppercase tracking-wide text-[10px] block mb-1.5">
                Interpretation
              </span>
              {explanation.interpretation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
