// Main Insight Engine - Decision-making intelligence system
// Premium redesign: Apple-level clarity + Linear precision + AI-native intelligence

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronRight, Activity } from 'lucide-react';
import { PerformanceInsight, InsightAction, InsightStatus } from './types';
import { InsightCardPremium } from './InsightCardPremium';
import { ExecutiveNarrative } from './ExecutiveNarrative';
import { 
  InsightEmptyState, 
  InsightLoadingState, 
  InsightErrorState,
  PatternDetection
} from './InsightStates';

interface InsightEngineProps {
  // Data
  insights: PerformanceInsight[];
  primaryInsight?: PerformanceInsight;
  summary?: string;
  detectedPatterns?: string[];
  executiveNarrative?: string; // New: Top-level narrative
  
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

export function InsightEngine({
  insights,
  primaryInsight,
  summary,
  detectedPatterns = [],
  executiveNarrative,
  status = 'ready',
  error,
  onInsightAction,
  onRetry,
  isExpanded: controlledExpanded,
  onExpandedChange,
  className = ''
}: InsightEngineProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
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

  // Filter out dismissed insights and sort by priority
  const visibleInsights = useMemo(() => {
    const filtered = insights.filter(insight => !insight.state.dismissed);
    
    // Sort by priority (lower number = higher priority)
    return filtered.sort((a, b) => {
      const priorityA = a.priority ?? 999;
      const priorityB = b.priority ?? 999;
      return priorityA - priorityB;
    });
  }, [insights]);

  // Limit secondary insights to max 4 (rule: MAX 2-4)
  const secondaryInsights = visibleInsights.slice(0, 4);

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

  // Calculate total count
  const totalCount = (primaryInsight && !primaryInsight.state.dismissed ? 1 : 0) + secondaryInsights.length;

  // Don't render if no content and not loading
  if (status === 'ready' && totalCount === 0 && !executiveNarrative && !summary && detectedPatterns.length === 0) {
    return null;
  }

  return (
    <div className={`border-t border-slate-200 ${className}`}>
      {/* Collapsible Header */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50/50 transition-colors group"
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-400 transition-transform" />
          )}
          <h3 className="text-sm font-semibold text-slate-700">Key Performance Insights</h3>
          {status === 'ready' && totalCount > 0 && (
            <span className="text-xs text-slate-500">({totalCount})</span>
          )}
        </div>

        {/* Pattern Detection Indicator (when collapsed) */}
        {!isExpanded && status === 'ready' && detectedPatterns.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Activity className="h-3 w-3 text-cyan-500" />
            <span>Pattern Detection Active</span>
          </div>
        )}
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
            {/* Loading State */}
            {status === 'loading' && <InsightLoadingState />}

            {/* Error State */}
            {status === 'error' && (
              <div className="px-4 pb-4 pt-2">
                <InsightErrorState error={error || 'Failed to load insights'} onRetry={onRetry} />
              </div>
            )}

            {/* Empty State */}
            {status === 'empty' && (
              <div className="px-4 pb-4 pt-2">
                <InsightEmptyState />
              </div>
            )}

            {/* Content - Ready State */}
            {status === 'ready' && (
              <div className="px-6 pb-6 pt-4 space-y-6">
                {/* Executive Narrative - Hero (NOT a card) */}
                {executiveNarrative && (
                  <ExecutiveNarrative narrative={executiveNarrative} />
                )}

                {/* Legacy Summary (deprecated - use executiveNarrative instead) */}
                {!executiveNarrative && summary && (
                  <div className="mx-auto max-w-2xl">
                    <p className="text-base text-slate-700 leading-relaxed">
                      {summary}
                    </p>
                  </div>
                )}

                {/* Primary Insight - Only 1, larger, combines signals */}
                {primaryInsight && !primaryInsight.state.dismissed && (
                  <div className="mx-auto max-w-3xl">
                    <InsightCardPremium
                      insight={primaryInsight}
                      variant="primary"
                      onAction={handleInsightAction}
                      isExpanded={expandedInsightIds.has(primaryInsight.id)}
                    />
                  </div>
                )}

                {/* Secondary Insights - Max 2-4, smaller, supporting */}
                {secondaryInsights.length > 0 && (
                  <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {secondaryInsights.map((insight) => (
                        <InsightCardPremium
                          key={insight.id}
                          insight={insight}
                          variant="secondary"
                          onAction={handleInsightAction}
                          isExpanded={expandedInsightIds.has(insight.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Pattern Detection */}
                {detectedPatterns.length > 0 && (
                  <div className="mx-auto max-w-3xl">
                    <PatternDetection patterns={detectedPatterns} />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}