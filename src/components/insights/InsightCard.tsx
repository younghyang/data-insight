// Base InsightCard component with variant system

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PerformanceInsight, InsightAction } from './types';
import { InsightBadge } from './InsightBadge';
import { MetricDisplay } from './MetricDisplay';
import { InsightCardActions } from './InsightCardActions';
import { ExplanationPanel } from './ExplanationPanel';

interface InsightCardProps {
  insight: PerformanceInsight;
  variant?: 'primary' | 'secondary' | 'compact';
  onAction?: (action: InsightAction) => void;
  isExpanded?: boolean;
}

export function InsightCard({ 
  insight, 
  variant = 'secondary',
  onAction,
  isExpanded: controlledExpanded
}: InsightCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  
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
  
  // Render different variants
  if (variant === 'primary') {
    return <PrimaryCard insight={insight} isExpanded={isExpanded} onToggle={handleToggleExpanded} onAction={handleAction} />;
  }
  
  if (variant === 'compact') {
    return <CompactCard insight={insight} isExpanded={isExpanded} onToggle={handleToggleExpanded} onAction={handleAction} />;
  }
  
  return <SecondaryCard insight={insight} isExpanded={isExpanded} onToggle={handleToggleExpanded} onAction={handleAction} />;
}

// Primary variant - Large executive summary card
interface CardVariantProps {
  insight: PerformanceInsight;
  isExpanded: boolean;
  onToggle: () => void;
  onAction: (action: InsightAction) => void;
}

function PrimaryCard({ insight, isExpanded, onToggle, onAction }: CardVariantProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 hover:border-slate-300 transition-colors">
      {/* Header with badge and actions */}
      <div className="flex items-start justify-between mb-4">
        <InsightBadge type="primary" />
        <InsightCardActions
          insightId={insight.id}
          state={insight.state}
          onDismiss={() => onAction({ type: 'dismiss', insightId: insight.id })}
          onSave={() => onAction({ type: 'save', insightId: insight.id })}
          onHelpful={(value) => onAction({ type: 'helpful', insightId: insight.id, value })}
        />
      </div>

      {/* Title */}
      <h4 className="text-lg font-bold text-slate-900 mb-4 leading-tight">
        {insight.title}
      </h4>

      {/* Metric - XL size */}
      <div className="mb-2">
        <MetricDisplay metric={insight.metric} size="xl" />
      </div>

      {/* Context */}
      <p className="text-sm text-slate-700 leading-relaxed mb-1.5">
        {insight.context}
      </p>

      {/* Period */}
      {insight.metric.period && (
        <p className="text-xs text-slate-500 mb-6">
          Compared with {insight.metric.period}
        </p>
      )}

      {/* Action Items Grid */}
      {insight.actionItems && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          {/* Drivers */}
          {insight.actionItems.drivers.length > 0 && (
            <div>
              <h5 className="text-xs font-bold text-slate-900 mb-2.5">Possible drivers</h5>
              <ul className="space-y-1.5">
                {insight.actionItems.drivers.map((driver, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{driver}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Checks */}
          {insight.actionItems.checks.length > 0 && (
            <div>
              <h5 className="text-xs font-bold text-slate-900 mb-2.5">What to check</h5>
              <ul className="space-y-1.5">
                {insight.actionItems.checks.map((check, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* See reasoning button */}
      {insight.explanation && (
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          {isExpanded ? 'Hide reasoning' : 'See reasoning'}
          <ArrowRight className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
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
            className="overflow-hidden mt-4"
          >
            <ExplanationPanel explanation={insight.explanation} size="md" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Secondary variant - Standard grid card
function SecondaryCard({ insight, isExpanded, onToggle, onAction }: CardVariantProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
      {/* Header with badge and actions */}
      <div className="flex items-start justify-between mb-3">
        <InsightBadge type={insight.type} size="sm" />
        <InsightCardActions
          insightId={insight.id}
          state={insight.state}
          onDismiss={() => onAction({ type: 'dismiss', insightId: insight.id })}
          onSave={() => onAction({ type: 'save', insightId: insight.id })}
          onHelpful={(value) => onAction({ type: 'helpful', insightId: insight.id, value })}
          compact
        />
      </div>

      {/* Title */}
      <h5 className="text-base font-bold text-slate-900 mb-3 leading-tight">
        {insight.title}
      </h5>

      {/* Metric - Large size */}
      <div className="mb-1">
        <MetricDisplay metric={insight.metric} size="lg" />
      </div>

      {/* Period */}
      {insight.metric.period && (
        <p className="text-xs text-slate-500 mb-3">{insight.metric.period}</p>
      )}

      {/* Context */}
      <p className="text-xs text-slate-700 leading-relaxed mb-4">
        {insight.context}
      </p>

      {/* Action Items Grid */}
      {insight.actionItems && (
        <div className="grid grid-cols-2 gap-4 mb-3">
          {/* Drivers */}
          {insight.actionItems.drivers.length > 0 && (
            <div>
              <h6 className="text-[10px] font-bold text-slate-900 mb-1.5">Possible drivers</h6>
              <ul className="space-y-1">
                {insight.actionItems.drivers.slice(0, 3).map((driver, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{driver}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Checks */}
          {insight.actionItems.checks.length > 0 && (
            <div>
              <h6 className="text-[10px] font-bold text-slate-900 mb-1.5">Check next</h6>
              <ul className="space-y-1">
                {insight.actionItems.checks.slice(0, 3).map((check, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* See reasoning button */}
      {insight.explanation && (
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          {isExpanded ? 'Hide reasoning' : 'See reasoning'}
          <ArrowRight className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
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
            className="overflow-hidden mt-4"
          >
            <ExplanationPanel explanation={insight.explanation} size="sm" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Compact variant - Minimal list view
function CompactCard({ insight, isExpanded, onToggle, onAction }: CardVariantProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Badge */}
          <div className="mb-2">
            <InsightBadge type={insight.type} size="sm" />
          </div>
          
          {/* Title */}
          <h6 className="text-sm font-bold text-slate-900 mb-2 leading-tight">
            {insight.title}
          </h6>
          
          {/* Metric - Medium size */}
          <MetricDisplay metric={insight.metric} size="md" />
        </div>
        
        {/* Actions */}
        <InsightCardActions
          insightId={insight.id}
          state={insight.state}
          onDismiss={() => onAction({ type: 'dismiss', insightId: insight.id })}
          onSave={() => onAction({ type: 'save', insightId: insight.id })}
          onHelpful={(value) => onAction({ type: 'helpful', insightId: insight.id, value })}
          compact
        />
      </div>
    </div>
  );
}
