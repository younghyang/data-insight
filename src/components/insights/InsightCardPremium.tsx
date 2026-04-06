// Premium InsightCard - Decision-making intelligence system
// Apple-level clarity + Linear precision + AI-native intelligence

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { PerformanceInsight, InsightAction, CombinedSignal } from './types';
import { InsightBadge } from './InsightBadge';
import { MetricDisplay } from './MetricDisplay';
import { InsightCardActions } from './InsightCardActions';
import { ExplanationPanel } from './ExplanationPanel';
import { CONFIDENCE_COLORS } from '@/utils/insights/badgeConfig';

interface InsightCardPremiumProps {
  insight: PerformanceInsight;
  variant?: 'primary' | 'secondary';
  onAction?: (action: InsightAction) => void;
  isExpanded?: boolean;
}

export function InsightCardPremium({ 
  insight, 
  variant = 'secondary',
  onAction,
  isExpanded: controlledExpanded
}: InsightCardPremiumProps) {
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
  
  // Render different variants
  if (variant === 'primary') {
    return (
      <PrimaryInsightCard 
        insight={insight} 
        isExpanded={isExpanded} 
        isHovered={isHovered}
        onToggle={handleToggleExpanded} 
        onAction={handleAction}
        onHoverChange={setIsHovered}
      />
    );
  }
  
  return (
    <SecondaryInsightCard 
      insight={insight} 
      isExpanded={isExpanded}
      isHovered={isHovered}
      onToggle={handleToggleExpanded} 
      onAction={handleAction}
      onHoverChange={setIsHovered}
    />
  );
}

// Primary Insight - Large, combines multiple signals, decisive
interface CardProps {
  insight: PerformanceInsight;
  isExpanded: boolean;
  isHovered: boolean;
  onToggle: () => void;
  onAction: (action: InsightAction) => void;
  onHoverChange: (hovered: boolean) => void;
}

function PrimaryInsightCard({ insight, isExpanded, isHovered, onToggle, onAction, onHoverChange }: CardProps) {
  const confidenceColor = insight.intelligenceSignals?.confidence 
    ? CONFIDENCE_COLORS[insight.intelligenceSignals.confidence]
    : 'text-slate-500';

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-md transition-all duration-200"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Header: Badge + Actions (show on hover) */}
      <div className="flex items-start justify-between mb-5">
        <InsightBadge type="primary" size="sm" />
        
        <div className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <InsightCardActions
            insightId={insight.id}
            state={insight.state}
            onDismiss={() => onAction({ type: 'dismiss', insightId: insight.id })}
            onSave={() => onAction({ type: 'save', insightId: insight.id })}
            onHelpful={(value) => onAction({ type: 'helpful', insightId: insight.id, value })}
          />
        </div>
      </div>

      {/* Title - Clean, decisive */}
      <h3 className="text-xl font-semibold text-slate-900 mb-4 leading-tight">
        {insight.title}
      </h3>

      {/* Combined Signals - Show multiple metrics if available */}
      {insight.combinedSignals && insight.combinedSignals.length > 0 ? (
        <div className="mb-4 space-y-2">
          {insight.combinedSignals.map((signal, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-slate-600 text-sm">•</span>
              <span className="text-sm text-slate-700">{signal.metric}</span>
              <span className={`text-sm font-semibold ${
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
        /* Single Metric Display */
        <div className="mb-3">
          <MetricDisplay metric={insight.metric} size="xl" />
        </div>
      )}

      {/* Context */}
      <p className="text-base text-slate-700 leading-relaxed mb-4">
        {insight.context}
      </p>

      {/* Intelligence Signals - Confidence + Correlation */}
      {insight.intelligenceSignals && (
        <div className="mb-6 space-y-1">
          <p className={`text-sm font-medium ${confidenceColor}`}>
            {insight.intelligenceSignals.confidence === 'high' && '● High confidence'}
            {insight.intelligenceSignals.confidence === 'medium' && '● Medium confidence'}
            {insight.intelligenceSignals.confidence === 'low' && '● Low confidence'}
          </p>
          {insight.intelligenceSignals.correlation && (
            <p className="text-sm text-slate-600">
              {insight.intelligenceSignals.correlation}
            </p>
          )}
          {insight.intelligenceSignals.likelihood && (
            <p className="text-sm text-slate-600">
              {insight.intelligenceSignals.likelihood}
            </p>
          )}
        </div>
      )}

      {/* Ranked Reasoning - Primary/Secondary/Tertiary */}
      {insight.rankedReasoning && (
        <div className="mb-6 space-y-4">
          {/* Primary Drivers */}
          {insight.rankedReasoning.primary && insight.rankedReasoning.primary.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
                Primary driver{insight.rankedReasoning.primary.length > 1 ? 's' : ''}
              </h4>
              <ul className="space-y-1.5">
                {insight.rankedReasoning.primary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Secondary Effects */}
          {insight.rankedReasoning.secondary && insight.rankedReasoning.secondary.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
                Secondary effects
              </h4>
              <ul className="space-y-1.5">
                {insight.rankedReasoning.secondary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-slate-300 mt-0.5">•</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tertiary Signals (optional, minimal) */}
          {insight.rankedReasoning.tertiary && insight.rankedReasoning.tertiary.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                Additional signals
              </h4>
              <ul className="space-y-1">
                {insight.rankedReasoning.tertiary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="text-slate-300 mt-0.5">•</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Prediction - Forward-looking statement */}
      {insight.prediction && (
        <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-sm text-slate-600 leading-relaxed">
            {insight.prediction.statement}
          </p>
        </div>
      )}

      {/* Decisive Actions - "Do this next:" */}
      {insight.decisiveActions && insight.decisiveActions.actions.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 mb-3">
            Do this next:
          </h4>
          <ul className="space-y-2">
            {insight.decisiveActions.actions.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="text-indigo-500 mt-0.5 font-bold">→</span>
                <span className="leading-relaxed font-medium">{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* "See why" button - Expandable AI reasoning */}
      {insight.explanation && (
        <button
          type="button"
          onClick={onToggle}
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
            className="overflow-hidden mt-4"
          >
            <ExplanationPanel explanation={insight.explanation} size="md" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Secondary Insight - Smaller, supporting, less emphasis
function SecondaryInsightCard({ insight, isExpanded, isHovered, onToggle, onAction, onHoverChange }: CardProps) {
  const confidenceColor = insight.intelligenceSignals?.confidence 
    ? CONFIDENCE_COLORS[insight.intelligenceSignals.confidence]
    : 'text-slate-500';

  return (
    <div 
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow transition-all duration-200"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Header: Badge + Actions (show on hover) */}
      <div className="flex items-start justify-between mb-3">
        <InsightBadge type={insight.type} size="sm" />
        
        <div className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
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

      {/* Title */}
      <h4 className="text-base font-semibold text-slate-900 mb-3 leading-tight">
        {insight.title}
      </h4>

      {/* Metric - Medium size (20-24px) */}
      <div className="mb-2">
        <MetricDisplay metric={insight.metric} size="md" />
      </div>

      {/* Context */}
      <p className="text-sm text-slate-600 leading-relaxed mb-3">
        {insight.context}
      </p>

      {/* Intelligence Signals */}
      {insight.intelligenceSignals && (
        <div className="mb-4 space-y-0.5">
          {insight.intelligenceSignals.confidence && (
            <p className={`text-xs font-medium ${confidenceColor}`}>
              {insight.intelligenceSignals.confidence === 'high' && '● High confidence'}
              {insight.intelligenceSignals.confidence === 'medium' && '● Medium confidence'}
              {insight.intelligenceSignals.confidence === 'low' && '● Low confidence'}
            </p>
          )}
          {insight.intelligenceSignals.correlation && (
            <p className="text-xs text-slate-500">
              {insight.intelligenceSignals.correlation}
            </p>
          )}
        </div>
      )}

      {/* Ranked Reasoning - Condensed */}
      {insight.rankedReasoning?.primary && insight.rankedReasoning.primary.length > 0 && (
        <div className="mb-3">
          <ul className="space-y-1">
            {insight.rankedReasoning.primary.slice(0, 2).map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-600">
                <span className="text-slate-400 mt-0.5">•</span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decisive Actions - Compact */}
      {insight.decisiveActions && insight.decisiveActions.actions.length > 0 && (
        <div className="mb-3">
          <h5 className="text-xs font-bold text-slate-900 mb-1.5">Do this next:</h5>
          <ul className="space-y-1">
            {insight.decisiveActions.actions.slice(0, 2).map((action, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                <span className="text-indigo-500 mt-0.5">→</span>
                <span className="leading-relaxed font-medium">{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* "See why" button */}
      {insight.explanation && (
        <button
          type="button"
          onClick={onToggle}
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
