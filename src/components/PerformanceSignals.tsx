import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronDown, 
  ChevronRight, 
  ThumbsUp, 
  X, 
  StickyNote, 
  Bookmark, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Activity,
  Zap,
  ArrowRight,
  MoreHorizontal
} from 'lucide-react';

// Updated interface for structured insights
export interface PerformanceSignal {
  id: string;
  title: string;
  metric: string;
  change: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    period?: string;
  };
  context: string;
  type: 'trend' | 'anomaly' | 'efficiency' | 'pattern';
  explanation?: {
    factors: string[];
    interpretation: string;
  };
  helpful?: boolean;
  dismissed?: boolean;
  saved?: boolean;
  isPrimary?: boolean; // Marks the primary insight card
}

interface PerformanceSignalsProps {
  signals: PerformanceSignal[];
  primaryInsight?: PerformanceSignal; // The large primary card
  summary?: string;
  detectedPatterns?: string[];
  onSignalAction?: (signalId: string, action: 'helpful' | 'dismiss' | 'save' | 'notes') => void;
  className?: string;
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

export function PerformanceSignals({ 
  signals, 
  primaryInsight,
  summary, 
  detectedPatterns = [],
  onSignalAction, 
  className = '', 
  isExpanded: controlledExpanded, 
  onExpandedChange 
}: PerformanceSignalsProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [hoveredSignal, setHoveredSignal] = useState<string | null>(null);
  const [primaryExplanationExpanded, setPrimaryExplanationExpanded] = useState(false);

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

  const togglePrimaryExplanation = () => {
    setPrimaryExplanationExpanded(prev => !prev);
  };

  // Filter out dismissed signals
  const visibleSignals = signals.filter(signal => !signal.dismissed);

  if (visibleSignals.length === 0 && !summary && !primaryInsight) {
    return null;
  }

  const handleAction = (signalId: string, action: 'helpful' | 'dismiss' | 'save' | 'notes') => {
    if (onSignalAction) {
      onSignalAction(signalId, action);
    }
  };

  // Get type badge label
  const getTypeBadge = (type: string): string => {
    switch (type) {
      case 'anomaly':
        return 'Sudden Change';
      case 'trend':
        return 'Momentum';
      case 'efficiency':
        return 'Performance Change';
      case 'pattern':
        return 'Delivery Shift';
      default:
        return type;
    }
  };

  // Get type badge color - matching the reference image
  const getTypeBadgeColor = (type: string): string => {
    switch (type) {
      case 'anomaly':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'trend':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'efficiency':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'pattern':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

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
          <span className="text-xs text-slate-500">({(primaryInsight ? 1 : 0) + visibleSignals.length})</span>
        </div>

        {/* Pattern Detection Indicator */}
        {!isExpanded && detectedPatterns.length > 0 && (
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
            <div className="px-4 pb-4 pt-2 bg-slate-50/30 space-y-4">
              {/* Executive Summary */}
              {summary && (
                <div className="bg-white rounded-lg border border-slate-200 p-4">
                  <h4 className="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wide">
                    Executive Summary
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {summary}
                  </p>
                </div>
              )}

              {/* Primary Insight - Large Card */}
              {primaryInsight && (
                <div className="bg-white rounded-lg border border-slate-200 p-6">
                  {/* Badge */}
                  <div className="mb-4">
                    <span className="inline-block px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                      Executive Summary
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="text-xl font-bold text-slate-900 mb-4 leading-tight">
                    {primaryInsight.title}
                  </h4>

                  {/* Large percentage with metric label inline */}
                  <div className="mb-2">
                    <div className="flex items-baseline gap-2">
                      <span className={`text-5xl font-bold tracking-tight ${
                        primaryInsight.change.direction === 'up' ? 'text-blue-600' : 
                        primaryInsight.change.direction === 'down' ? 'text-blue-600' : 
                        'text-slate-600'
                      }`}>
                        {primaryInsight.change.direction === 'up' && '↑'}
                        {primaryInsight.change.direction === 'down' && '↓'}
                        {primaryInsight.change.value > 0 ? '+' : ''}{primaryInsight.change.value}%
                      </span>
                      <span className="text-sm font-medium text-slate-600">{primaryInsight.metric}</span>
                    </div>
                  </div>

                  {/* Context description */}
                  <p className="text-sm text-slate-700 leading-relaxed mb-1.5">
                    {primaryInsight.context}
                  </p>

                  {/* Period comparison text */}
                  {primaryInsight.change.period && (
                    <p className="text-xs text-slate-500 mb-6">
                      Persisted to Set compared with {primaryInsight.change.period}.
                    </p>
                  )}

                  {/* Two-column layout for drivers and checks */}
                  {primaryInsight.explanation && primaryInsight.explanation.factors && primaryInsight.explanation.factors.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                      {/* Possible drivers */}
                      <div>
                        <h5 className="text-xs font-bold text-slate-900 mb-2.5">Possible drivers</h5>
                        <ul className="space-y-1.5">
                          {primaryInsight.explanation.factors.slice(0, 3).map((factor, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                              <span className="text-slate-400 mt-0.5">•</span>
                              <span className="leading-relaxed">{factor}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* What to check */}
                      <div>
                        <h5 className="text-xs font-bold text-slate-900 mb-2.5">What to check</h5>
                        <ul className="space-y-1.5">
                          {primaryInsight.explanation.interpretation && (
                            <>
                              <li className="flex items-start gap-2 text-xs text-slate-700">
                                <span className="text-slate-400 mt-0.5">•</span>
                                <span className="leading-relaxed">Spend trends</span>
                              </li>
                              <li className="flex items-start gap-2 text-xs text-slate-700">
                                <span className="text-slate-400 mt-0.5">•</span>
                                <span className="leading-relaxed">Campaign status</span>
                              </li>
                              <li className="flex items-start gap-2 text-xs text-slate-700">
                                <span className="text-slate-400 mt-0.5">•</span>
                                <span className="leading-relaxed">Delivery by channel</span>
                              </li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* See reasoning link */}
                  {primaryInsight.explanation && primaryInsight.explanation.factors && primaryInsight.explanation.factors.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        togglePrimaryExplanation();
                      }}
                      className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                      See reasoning
                      <ArrowRight className={`h-3.5 w-3.5 transition-transform ${primaryExplanationExpanded ? 'rotate-90' : ''}`} />
                    </button>
                  )}

                  {/* Explanation Panel */}
                  <AnimatePresence>
                    {primaryExplanationExpanded && primaryInsight.explanation && (
                      <motion.div
                        key={`primary-explanation-${primaryInsight.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden mt-4"
                      >
                        <ExplanationPanel explanation={primaryInsight.explanation} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Key Signals Grid - 2x2 */}
              {visibleSignals.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-3 uppercase tracking-wide">
                    Key Signals
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {visibleSignals.map((signal) => (
                      <SignalCardCompact
                        key={signal.id}
                        signal={signal}
                        getTypeBadge={getTypeBadge}
                        getTypeBadgeColor={getTypeBadgeColor}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Pattern Detection Section */}
              {detectedPatterns.length > 0 && (
                <div className="bg-white rounded-lg border border-slate-200 p-4">
                  <div className="flex items-start gap-3">
                    <Activity className="h-5 w-5 text-cyan-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wide">
                        Pattern Detection
                      </h4>
                      {detectedPatterns.map((pattern, idx) => {
                        // Parse pattern if it has title — description format
                        const [title, ...descParts] = pattern.split('—');
                        const description = descParts.join('—').trim();

                        return (
                          <div key={idx} className="mb-2 last:mb-0">
                            {description ? (
                              <>
                                <p className="text-sm font-semibold text-slate-900">{title.trim()}</p>
                                <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
                              </>
                            ) : (
                              <p className="text-xs text-slate-600 leading-relaxed">{pattern}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Compact Signal Card Component for grid
interface SignalCardCompactProps {
  signal: PerformanceSignal;
  getTypeBadge: (type: string) => string;
  getTypeBadgeColor: (type: string) => string;
}

function SignalCardCompact({
  signal,
  getTypeBadge,
  getTypeBadgeColor
}: SignalCardCompactProps) {
  const [isExplanationExpanded, setIsExplanationExpanded] = useState(false);

  const handleToggle = () => {
    setIsExplanationExpanded(prev => !prev);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
      {/* Type Badge */}
      <div className="mb-3">
        <span className={`inline-block px-2 py-0.5 text-[10px] font-semibold rounded-md border ${getTypeBadgeColor(signal.type)}`}>
          {getTypeBadge(signal.type)}
        </span>
      </div>

      {/* Title */}
      <h5 className="text-base font-bold text-slate-900 mb-3 leading-tight">
        {signal.title}
      </h5>

      {/* Percentage */}
      <div className="mb-1">
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl font-bold tracking-tight ${
            signal.change.direction === 'up' ? 'text-cyan-600' : 
            signal.change.direction === 'down' ? 'text-blue-600' : 
            'text-slate-600'
          }`}>
            {signal.change.direction === 'up' && '↑'}
            {signal.change.direction === 'down' && '↓'}
            {signal.change.value > 0 ? '+' : ''}{signal.change.value}%
          </span>
          <span className="text-xs font-medium text-slate-600">{signal.metric}</span>
        </div>
      </div>

      {/* Period */}
      {signal.change.period && (
        <p className="text-xs text-slate-500 mb-3">{signal.change.period}</p>
      )}

      {/* Context */}
      <p className="text-xs text-slate-700 leading-relaxed mb-4">
        {signal.context}
      </p>

      {/* Two-column layout for drivers and checks */}
      {signal.explanation && signal.explanation.factors && signal.explanation.factors.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-3">
          {/* Possible drivers */}
          <div>
            <h6 className="text-[10px] font-bold text-slate-900 mb-1.5">Possible drivers</h6>
            <ul className="space-y-1">
              {signal.explanation.factors.slice(0, 3).map((factor, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                  <span className="text-slate-400 mt-0.5">•</span>
                  <span className="leading-relaxed">{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Check next */}
          <div>
            <h6 className="text-[10px] font-bold text-slate-900 mb-1.5">Check next</h6>
            <ul className="space-y-1">
              <li className="flex items-start gap-1.5 text-[11px] text-slate-700">
                <span className="text-slate-400 mt-0.5">•</span>
                <span className="leading-relaxed">Campaign status</span>
              </li>
              <li className="flex items-start gap-1.5 text-[11px] text-slate-700">
                <span className="text-slate-400 mt-0.5">•</span>
                <span className="leading-relaxed">Spend levels</span>
              </li>
              <li className="flex items-start gap-1.5 text-[11px] text-slate-700">
                <span className="text-slate-400 mt-0.5">•</span>
                <span className="leading-relaxed">Platform delivery logs</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* See reasoning / Check next link */}
      {signal.explanation && signal.explanation.factors && signal.explanation.factors.length > 0 && (
        <button
          type="button"
          onClick={handleToggle}
          className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          {isExplanationExpanded ? 'See reasoning' : 'Check next'}
          <ArrowRight className={`h-3.5 w-3.5 transition-transform ${isExplanationExpanded ? 'rotate-90' : ''}`} />
        </button>
      )}

      {/* Explanation Panel - Embedded in Card */}
      {isExplanationExpanded && signal.explanation && (
        <div className="mt-4">
          <ExplanationPanel explanation={signal.explanation} isCompact={true} />
        </div>
      )}
    </div>
  );
}

// Explanation Panel Component
interface ExplanationPanelProps {
  explanation: {
    factors: string[];
    interpretation: string;
  };
  isCompact?: boolean; // For smaller cards
}

function ExplanationPanel({ explanation, isCompact = false }: ExplanationPanelProps) {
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
                <div key={idx} className="flex items-start gap-2 bg-white/60 rounded-md p-2.5 border border-slate-200/50">
                  <div className="shrink-0 w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5" />
                  <span className="text-xs text-slate-700 leading-relaxed">{factor}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interpretation */}
        <div className="bg-white/60 rounded-md p-3 border border-slate-200/50">
          <p className="text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-slate-900 uppercase tracking-wide text-[10px]">Interpretation</span>
            <span className="block mt-1.5">{explanation.interpretation}</span>
          </p>
        </div>
      </div>
    </div>
  );
}