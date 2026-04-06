// Minimal Secondary Insight - Small, quiet, reduced contrast
// Only if it adds NEW information. Max 2-3 total.

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PerformanceInsight, InsightAction } from './types';
import { InsightCardActions } from './InsightCardActions';
import { ExplanationPanel } from './ExplanationPanel';
import { CONFIDENCE_COLORS } from '@/utils/insights/badgeConfig';
import { actionButtonVariants, TRANSITION_CLASSES } from '@/utils/insights/motionConfig';

interface MinimalSecondaryInsightProps {
  insight: PerformanceInsight;
  onAction?: (action: InsightAction) => void;
  isExpanded?: boolean;
}

export function MinimalSecondaryInsight({ 
  insight, 
  onAction,
  isExpanded: controlledExpanded
}: MinimalSecondaryInsightProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  
  const handleToggleExpanded = () => {
    const newExpanded = !isExpanded;
    setInternalExpanded(newExpanded);
    
    if (onAction) {
      onAction({
        type: newExpanded ? 'expand' : 'collapse',
        insightId: insight.id
      });
    }
  };
  
  const handleAction = (action: InsightAction) => {
    if (onAction) {
      onAction(action);
    }
  };

  const confidenceColor = insight.intelligenceSignals?.confidence 
    ? CONFIDENCE_COLORS[insight.intelligenceSignals.confidence]
    : 'text-slate-400';

  return (
    <div 
      className="bg-white/60 rounded-xl border border-slate-200/60 p-5 shadow-sm hover:bg-white hover:border-slate-200 transition-all duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Actions (top right, hidden until hover) */}
      <div className="flex justify-end mb-3">
        <div className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <InsightCardActions
            insightId={insight.id}
            state={insight.state}
            onDismiss={() => handleAction({ type: 'dismiss', insightId: insight.id })}
            onSave={() => handleAction({ type: 'save', insightId: insight.id })}
            onHelpful={(value) => handleAction({ type: 'helpful', insightId: insight.id, value })}
            compact
          />
        </div>
      </div>

      {/* Title - Reduced emphasis */}
      <h4 className="text-sm font-semibold text-slate-800 mb-3 leading-tight">
        {insight.title}
      </h4>

      {/* Metric - Smaller (20-24px) */}
      <div className="mb-2">
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-bold tracking-tight ${
            insight.metric.direction === 'up' ? 'text-emerald-600' :
            insight.metric.direction === 'down' ? 'text-rose-600' :
            'text-slate-600'
          }`}>
            {insight.metric.direction === 'up' ? '↑' : insight.metric.direction === 'down' ? '↓' : ''}
            {insight.metric.value > 0 ? '+' : ''}{insight.metric.value}{insight.metric.unit || ''}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {insight.metric.label}
          </span>
        </div>
      </div>

      {/* Context - Compact */}
      {insight.context && (
        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          {insight.context}
        </p>
      )}

      {/* Confidence - Minimal */}
      {insight.intelligenceSignals?.confidence && (
        <p className={`text-xs font-medium mb-3 ${confidenceColor}`}>
          {insight.intelligenceSignals.confidence === 'high' && 'High confidence'}
          {insight.intelligenceSignals.confidence === 'medium' && 'Medium confidence'}
          {insight.intelligenceSignals.confidence === 'low' && 'Low confidence'}
        </p>
      )}

      {/* Primary Reasoning - Condensed (max 2 items) */}
      {insight.rankedReasoning?.primary && insight.rankedReasoning.primary.length > 0 && (
        <div className="mb-3">
          <ul className="space-y-1">
            {insight.rankedReasoning.primary.slice(0, 2).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-slate-400 mt-0.5 text-xs">•</span>
                <span className="text-xs text-slate-600 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decisive Actions - Max 2 */}
      {insight.decisiveActions && (
        <div className="mb-3">
          {/* Primary Action */}
          {insight.decisiveActions.primaryAction && (
            <div className="mb-2">
              <h5 className="text-xs font-bold text-slate-800 mb-1.5">Do this:</h5>
              <p className="text-xs text-slate-800 leading-relaxed font-bold">
                {insight.decisiveActions.primaryAction}
              </p>
            </div>
          )}
          
          {/* Secondary Actions (max 2) */}
          {insight.decisiveActions.secondaryActions && insight.decisiveActions.secondaryActions.length > 0 && (
            <div>
              <h5 className="text-xs font-bold text-slate-700 mb-1">Then:</h5>
              <ul className="space-y-1">
                {insight.decisiveActions.secondaryActions.slice(0, 2).map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-slate-400 mt-0.5 text-xs">•</span>
                    <span className="text-xs text-slate-700 leading-relaxed font-medium">{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Fallback: Legacy format */}
          {!insight.decisiveActions.primaryAction && !insight.decisiveActions.secondaryActions && insight.decisiveActions.actions && insight.decisiveActions.actions.length > 0 && (
            <>
              <h5 className="text-xs font-bold text-slate-800 mb-1.5">Do this next:</h5>
              <ul className="space-y-1">
                {insight.decisiveActions.actions.slice(0, 2).map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-indigo-500 mt-0.5 text-xs">→</span>
                    <span className="text-xs text-slate-700 leading-relaxed font-medium">{action}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {/* "See why" button - Minimal */}
      {insight.explanation && (
        <button
          type="button"
          onClick={handleToggleExpanded}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
        >
          {isExpanded ? 'Hide' : 'See why'}
        </button>
      )}

      {/* Explanation Panel */}
      <AnimatePresence>
        {isExpanded && insight.explanation && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden mt-3"
          >
            <ExplanationPanel explanation={insight.explanation} size="sm" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}