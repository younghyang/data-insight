// AI Decision System - The system that thinks for the user
// NOT a dashboard. NOT cards. This is intelligence.

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { PerformanceInsight, InsightAction, InsightStatus, ConfidenceLevel } from './types';
import { ExecutiveNarrativeHero } from './ExecutiveNarrativeHero';
import { SinglePrimaryInsight } from './SinglePrimaryInsight';
import { MinimalSecondaryInsight } from './MinimalSecondaryInsight';
import { 
  InsightEmptyState, 
  InsightLoadingState, 
  InsightErrorState
} from './InsightStates';
import {
  sectionVariants,
  narrativeVariants,
  primaryInsightVariants,
  secondaryInsightVariants,
  loadingTransitionVariants,
  stateMessageVariants,
  TRANSITION_CLASSES
} from '@/utils/insights/motionConfig';

interface AIDecisionSystemProps {
  // Data
  insights: PerformanceInsight[];
  primaryInsight?: PerformanceInsight;
  
  // Executive Narrative (Hero)
  executiveNarrative?: string;
  narrativeConfidence?: ConfidenceLevel;
  narrativeTimeframe?: string;
  narrativePrediction?: string;
  
  // State
  status?: InsightStatus;
  error?: string;
  
  // Behavior
  onInsightAction?: (action: InsightAction) => void;
  onRetry?: () => void;
  
  // UI Control
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

export function AIDecisionSystem({
  insights,
  primaryInsight,
  executiveNarrative,
  narrativeConfidence,
  narrativeTimeframe,
  narrativePrediction,
  status = 'ready',
  error,
  onInsightAction,
  onRetry,
  isExpanded: controlledExpanded,
  onExpandedChange,
  className = ''
}: AIDecisionSystemProps) {
  const [internalExpanded, setInternalExpanded] = useState(true); // Default to expanded
  const [expandedInsightIds, setExpandedInsightIds] = useState<Set<string>>(new Set());

  // Use controlled state if provided, otherwise use internal state
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleToggle = () => {
    const newExpanded = !isExpanded;
    if (onExpandedChange) {
      onExpandedChange(newExpanded);
    } else {
      setInternalExpanded(newExpanded);
    }
  };

  // Filter out dismissed insights and limit to max 3 secondary
  const secondaryInsights = useMemo(() => {
    const filtered = insights.filter(insight => !insight.state.dismissed);
    
    // Sort by priority (lower number = higher priority)
    const sorted = filtered.sort((a, b) => {
      const priorityA = a.priority ?? 999;
      const priorityB = b.priority ?? 999;
      return priorityA - priorityB;
    });
    
    // RULE: At most 2-3 secondary signals
    return sorted.slice(0, 3);
  }, [insights]);

  // Handle insight actions
  const handleInsightAction = (action: InsightAction) => {
    // Update local expanded state for expand/collapse actions
    if (action.type === 'expand') {
      setExpandedInsightIds(prev => new Set(prev).add(action.insightId));
    } else if (action.type === 'collapse') {
      setExpandedInsightIds(prev => {
        const next = new Set(prev);
        next.delete(action.insightId);
        return next;
      });
    }
    
    // Forward to parent handler
    if (onInsightAction) {
      onInsightAction(action);
    }
  };

  // Check if we have any content
  const hasContent = executiveNarrative || (primaryInsight && !primaryInsight.state.dismissed) || secondaryInsights.length > 0;

  // Don't render if no content and not loading
  if (status === 'ready' && !hasContent) {
    return null;
  }

  return (
    <div className={`border-t border-slate-200 ${className}`}>
      {/* Collapsible Header - Minimal */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/30 transition-colors group"
      >
        <div className="flex items-center gap-2.5">
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-400" />
          )}
          <h3 className="text-sm font-semibold text-slate-700">Key Performance Insights</h3>
        </div>
      </button>

      {/* Expandable Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {/* Loading State - Calm skeleton */}
            {status === 'loading' && <InsightLoadingState />}

            {/* Error State - Simple retry */}
            {status === 'error' && (
              <div className="px-6 pb-6 pt-4">
                <InsightErrorState error={error || 'Failed to load insights'} onRetry={onRetry} />
              </div>
            )}

            {/* Empty State */}
            {status === 'empty' && (
              <div className="px-6 pb-6 pt-4">
                <InsightEmptyState />
              </div>
            )}

            {/* Content - Ready State */}
            {status === 'ready' && hasContent && (
              <motion.div 
                className="px-6 pb-8 pt-6 space-y-8"
                initial="hidden"
                animate="visible"
                variants={sectionVariants}
              >
                {/* Executive Narrative Hero - ONE statement */}
                {executiveNarrative && (
                  <motion.div variants={narrativeVariants}>
                    <ExecutiveNarrativeHero 
                      narrative={executiveNarrative}
                      confidence={narrativeConfidence}
                      timeframe={narrativeTimeframe}
                      prediction={narrativePrediction}
                    />
                  </motion.div>
                )}

                {/* Primary Insight - ONE dominant object */}
                {primaryInsight && !primaryInsight.state.dismissed && (
                  <motion.div variants={primaryInsightVariants}>
                    <SinglePrimaryInsight
                      insight={primaryInsight}
                      onAction={handleInsightAction}
                      isExpanded={expandedInsightIds.has(primaryInsight.id)}
                    />
                  </motion.div>
                )}

                {/* Secondary Insights - Max 2-3, small, quiet */}
                {secondaryInsights.length > 0 && (
                  <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {secondaryInsights.map((insight, index) => (
                        <motion.div
                          key={insight.id}
                          custom={index}
                          variants={secondaryInsightVariants}
                        >
                          <MinimalSecondaryInsight
                            insight={insight}
                            onAction={handleInsightAction}
                            isExpanded={expandedInsightIds.has(insight.id)}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}