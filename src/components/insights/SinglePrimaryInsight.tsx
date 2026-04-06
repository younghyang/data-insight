// Single Primary Insight - THE dominant object on screen
// This is the only thing that matters right now.

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PerformanceInsight, InsightAction } from './types';
import { InsightCardActions } from './InsightCardActions';
import { ExplanationPanel } from './ExplanationPanel';
import { CONFIDENCE_COLORS } from '@/utils/insights/badgeConfig';
import { 
  expansionVariants, 
  expansionContentVariants,
  actionButtonVariants,
  TRANSITION_CLASSES,
  HOVER_ANIMATIONS
} from '@/utils/insights/motionConfig';

interface SinglePrimaryInsightProps {
  insight: PerformanceInsight;
  onAction?: (action: InsightAction) => void;
  isExpanded?: boolean;
}

export function SinglePrimaryInsight({ 
  insight, 
  onAction,
  isExpanded: controlledExpanded
}: SinglePrimaryInsightProps) {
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
    : 'text-slate-500';

  return (
    <div 
      className="mx-auto max-w-3xl bg-white rounded-2xl border border-slate-200 p-10 shadow-sm hover:shadow-md transition-all duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Actions (top right, hidden until hover) */}
      <div className="flex justify-end mb-6">
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={actionButtonVariants}
            >
              <InsightCardActions
                insightId={insight.id}
                state={insight.state}
                onDismiss={() => handleAction({ type: 'dismiss', insightId: insight.id })}
                onSave={() => handleAction({ type: 'save', insightId: insight.id })}
                onHelpful={(value) => handleAction({ type: 'helpful', insightId: insight.id, value })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Title - ONE clear thought */}
      <h2 className="text-xl font-semibold text-slate-900 mb-6 leading-tight">
        {insight.title}
      </h2>

      {/* Combined Signals - Visual emphasis */}
      {insight.combinedSignals && insight.combinedSignals.length > 0 ? (
        <div className="mb-6 space-y-2.5">
          {insight.combinedSignals.map((signal, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-slate-600">•</span>
              <span className="text-base text-slate-700 font-medium">{signal.metric}</span>
              <span className={`text-[32px] font-bold tracking-tight ${
                signal.direction === 'up' ? 'text-emerald-600' : 
                signal.direction === 'down' ? 'text-rose-600' : 
                'text-slate-600'
              }`}>
                {signal.direction === 'up' ? '↑' : signal.direction === 'down' ? '↓' : ''}
                {signal.change > 0 ? '+' : ''}{signal.change}%
              </span>
            </div>
          ))}
        </div>
      ) : (
        /* Single Metric Display - Large */
        <div className="mb-6">
          <div className="flex items-baseline gap-3">
            <span className={`text-[36px] font-bold tracking-tight ${
              insight.metric.direction === 'up' ? 'text-emerald-600' :
              insight.metric.direction === 'down' ? 'text-rose-600' :
              'text-slate-600'
            }`}>
              {insight.metric.direction === 'up' ? '↑' : insight.metric.direction === 'down' ? '↓' : ''}
              {insight.metric.value > 0 ? '+' : ''}{insight.metric.value}{insight.metric.unit || ''}
            </span>
            <span className="text-base font-medium text-slate-600">
              {insight.metric.label}
            </span>
          </div>
          {insight.metric.period && (
            <p className="text-sm text-slate-500 mt-1">{insight.metric.period}</p>
          )}
        </div>
      )}

      {/* Context */}
      {insight.context && (
        <p className="text-base text-slate-700 leading-relaxed mb-6">
          {insight.context}
        </p>
      )}

      {/* Point of View - Bold, direct statement (NEW - CRITICAL) */}
      {insight.intelligenceSignals?.likelihood && (
        <div className="mb-6">
          <p className="text-base font-semibold text-slate-900 leading-relaxed">
            {insight.intelligenceSignals.likelihood}
          </p>
        </div>
      )}

      {/* Confidence + Correlation - Subtle intelligence */}
      {insight.intelligenceSignals && (
        <div className="mb-8 space-y-1">
          {insight.intelligenceSignals.confidence && (
            <p className={`text-sm font-medium ${confidenceColor}`}>
              {insight.intelligenceSignals.confidence === 'high' && 'High confidence'}
              {insight.intelligenceSignals.confidence === 'medium' && 'Medium confidence'}
              {insight.intelligenceSignals.confidence === 'low' && 'Low confidence'}
            </p>
          )}
          {insight.intelligenceSignals.correlation && (
            <p className="text-sm text-slate-600">
              {insight.intelligenceSignals.correlation}
            </p>
          )}
        </div>
      )}

      {/* Ranked Reasoning - Clear hierarchy, tight spacing */}
      {insight.rankedReasoning && (
        <div className="mb-8 space-y-5">
          {/* Primary Driver */}
          {insight.rankedReasoning.primary && insight.rankedReasoning.primary.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
                Primary driver
              </h3>
              <ul className="space-y-1.5">
                {insight.rankedReasoning.primary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="text-[15px] text-slate-800 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Secondary Effects */}
          {insight.rankedReasoning.secondary && insight.rankedReasoning.secondary.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-2">
                Secondary effects
              </h3>
              <ul className="space-y-1.5">
                {insight.rankedReasoning.secondary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-slate-300 mt-0.5">•</span>
                    <span className="text-[15px] text-slate-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Forward-looking - Critical differentiator */}
      {insight.prediction && (
        <div className="mb-8 p-4 bg-slate-50/50 rounded-xl border border-slate-200/50">
          <p className="text-[15px] text-slate-700 leading-relaxed">
            {insight.prediction.statement}
          </p>
        </div>
      )}

      {/* Decisive Action - Strong, clear direction */}
      {insight.decisiveActions && (
        <div className="mb-6">
          {/* Primary Action - THE most important (NEW - REQUIRED) */}
          {insight.decisiveActions.primaryAction && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3">
                Most important action:
              </h3>
              <div className="p-4 bg-indigo-50 border-2 border-indigo-200 rounded-xl">
                <p className="text-base font-bold text-indigo-900 leading-relaxed">
                  {insight.decisiveActions.primaryAction}
                </p>
              </div>
            </div>
          )}
          
          {/* Secondary Actions - Follow-up actions (lower emphasis) */}
          {insight.decisiveActions.secondaryActions && insight.decisiveActions.secondaryActions.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-700 mb-2.5">
                Then:
              </h3>
              <ul className="space-y-2">
                {insight.decisiveActions.secondaryActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-slate-400 mt-0.5 text-sm">•</span>
                    <span className="text-[15px] text-slate-700 leading-relaxed font-medium">{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Fallback: Legacy actions format (for backwards compatibility) */}
          {!insight.decisiveActions.primaryAction && !insight.decisiveActions.secondaryActions && insight.decisiveActions.actions && insight.decisiveActions.actions.length > 0 && (
            <>
              <h3 className="text-[15px] font-bold text-slate-900 mb-3">
                Do this next:
              </h3>
              <ul className="space-y-2.5">
                {insight.decisiveActions.actions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-indigo-600 mt-0.5 font-bold text-base">→</span>
                    <span className="text-[15px] text-slate-800 leading-relaxed font-medium">{action}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {/* "See why" button - Lightweight */}
      {insight.explanation && (
        <button
          type="button"
          onClick={handleToggleExpanded}
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
        >
          {isExpanded ? 'Hide reasoning' : 'See why'}
        </button>
      )}

      {/* Explanation Panel - Inline expand */}
      <AnimatePresence>
        {isExpanded && insight.explanation && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden mt-5"
          >
            <ExplanationPanel explanation={insight.explanation} size="md" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}