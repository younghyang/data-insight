import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronRight, ThumbsUp, X, CheckSquare, FileText, Sparkles, Activity } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface KeyInsight {
  id: string;
  text: string;
  type: 'trend' | 'anomaly' | 'efficiency' | 'pattern';
  helpful?: boolean;
  dismissed?: boolean;
}

interface KeyInsightsPanelProps {
  insights: KeyInsight[];
  onInsightAction?: (insightId: string, action: 'helpful' | 'dismiss' | 'task' | 'notes') => void;
  className?: string;
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

export function KeyInsightsPanel({ insights, onInsightAction, className = '', isExpanded: controlledExpanded, onExpandedChange }: KeyInsightsPanelProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [hoveredInsight, setHoveredInsight] = useState<string | null>(null);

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

  // Filter out dismissed insights
  const visibleInsights = insights.filter(insight => !insight.dismissed);

  if (visibleInsights.length === 0) {
    return null;
  }

  const handleAction = (insightId: string, action: 'helpful' | 'dismiss' | 'task' | 'notes') => {
    if (onInsightAction) {
      onInsightAction(insightId, action);
    }
  };

  return (
    <div className={`border-t border-slate-200 ${className}`}>
      {/* Collapsible Header */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50/50 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400 transition-transform" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400 transition-transform" />
            )}
            <h3 className="text-sm font-medium text-slate-900">Key Insights</h3>
          </div>
        </div>

        {/* Insight Count Badge */}
        <Badge 
          variant="outline" 
          className="text-xs font-normal text-slate-600 border-slate-300 bg-white group-hover:border-slate-400 transition-colors"
        >
          {visibleInsights.length} {visibleInsights.length === 1 ? 'insight' : 'insights'}
        </Badge>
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
            <div className="px-4 pb-4 pt-1 bg-slate-50/30">
              {/* Two Column Grid Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                {visibleInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className="relative group/insight"
                    onMouseEnter={() => setHoveredInsight(insight.id)}
                    onMouseLeave={() => setHoveredInsight(null)}
                  >
                    <div className="flex items-start gap-2.5 py-2 px-3 rounded-md hover:bg-white transition-colors">
                      {/* Bullet Point */}
                      <div className="shrink-0 mt-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                      </div>

                      {/* Insight Text */}
                      <p className="flex-1 text-sm text-slate-700 leading-relaxed">
                        {insight.text}
                      </p>

                      {/* Action Icons - Show on Hover */}
                      <div className={`shrink-0 flex items-center gap-1 transition-opacity ${
                        hoveredInsight === insight.id ? 'opacity-100' : 'opacity-0'
                      }`}>
                        <button
                          onClick={() => handleAction(insight.id, 'helpful')}
                          className={`p-1 rounded hover:bg-slate-200 transition-colors ${
                            insight.helpful ? 'text-green-600 bg-green-50' : 'text-slate-400'
                          }`}
                          title="Mark as helpful"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handleAction(insight.id, 'task')}
                          className="p-1 text-slate-400 rounded hover:bg-slate-200 hover:text-slate-600 transition-colors"
                          title="Convert to task"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handleAction(insight.id, 'notes')}
                          className="p-1 text-slate-400 rounded hover:bg-slate-200 hover:text-slate-600 transition-colors"
                          title="Add to notes"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handleAction(insight.id, 'dismiss')}
                          className="p-1 text-slate-400 rounded hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Dismiss"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Intelligence Layer Footer */}
            <div className="px-4 py-2 border-t border-slate-200 bg-gradient-to-r from-slate-50/80 to-transparent">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Sparkles className="h-3 w-3 text-cyan-500" />
                <span>Pattern recognition active • Learning from historical datasets</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper function to generate insights from chart data
export function generateInsightsFromData(
  chartData: any[],
  selectedMetrics: string[],
  metricMetadata?: Record<string, any>
): KeyInsight[] {
  const insights: KeyInsight[] = [];
  
  if (!chartData || chartData.length === 0 || selectedMetrics.length === 0) {
    return insights;
  }

  // Analyze each metric
  selectedMetrics.forEach((metric, index) => {
    const values = chartData.map(d => parseFloat(d[metric])).filter(v => !isNaN(v));
    
    if (values.length < 3) return; // Need at least 3 data points

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    const percentChange = ((avgSecond - avgFirst) / avgFirst) * 100;
    const trend = Math.abs(percentChange);

    // Insight 1: Trend Analysis
    if (trend > 10) {
      const direction = percentChange > 0 ? 'increased' : 'decreased';
      const strength = trend > 30 ? 'significantly' : trend > 20 ? 'notably' : 'moderately';
      
      insights.push({
        id: `trend-${metric}-${index}`,
        text: `${metric} ${direction} ${strength} (${Math.abs(percentChange).toFixed(1)}%) during the second half of the period, indicating ${percentChange > 0 ? 'improved' : 'declining'} performance.`,
        type: 'trend'
      });
    }

    // Insight 2: Volatility & Spikes
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const maxIndex = values.indexOf(max);
    const volatility = (max - avg) / avg * 100;

    if (volatility > 50) {
      const dateOfSpike = chartData[maxIndex]?.date || 'the period';
      insights.push({
        id: `spike-${metric}-${index}`,
        text: `${metric} peaked at ${formatValue(max, metric, metricMetadata)} on ${dateOfSpike}, representing a ${volatility.toFixed(0)}% increase above the period average, suggesting a significant event or campaign impact.`,
        type: 'anomaly'
      });
    }

    // Insight 3: Sustained Trends
    const isIncreasing = values.slice(-3).every((val, i, arr) => i === 0 || val >= arr[i - 1]);
    const isDecreasing = values.slice(-3).every((val, i, arr) => i === 0 || val <= arr[i - 1]);

    if (isIncreasing || isDecreasing) {
      const direction = isIncreasing ? 'upward' : 'downward';
      insights.push({
        id: `sustained-${metric}-${index}`,
        text: `${metric} shows a sustained ${direction} trend over the most recent data points, indicating ${isIncreasing ? 'positive momentum' : 'potential performance concerns'} that may require attention.`,
        type: 'pattern'
      });
    }
  });

  // Cross-metric efficiency insights
  if (selectedMetrics.length >= 2) {
    const metric1 = selectedMetrics[0];
    const metric2 = selectedMetrics[1];
    
    const values1 = chartData.map(d => parseFloat(d[metric1])).filter(v => !isNaN(v));
    const values2 = chartData.map(d => parseFloat(d[metric2])).filter(v => !isNaN(v));

    if (values1.length > 0 && values2.length > 0) {
      const change1 = ((values1[values1.length - 1] - values1[0]) / values1[0]) * 100;
      const change2 = ((values2[values2.length - 1] - values2[0]) / values2[0]) * 100;

      if (Math.abs(change1 - change2) > 15) {
        const faster = Math.abs(change1) > Math.abs(change2) ? metric1 : metric2;
        const slower = faster === metric1 ? metric2 : metric1;
        
        insights.push({
          id: `efficiency-${metric1}-${metric2}`,
          text: `${faster} growth ${Math.abs(change1) > Math.abs(change2) ? 'outpaced' : 'lagged'} ${slower} changes, suggesting ${faster === 'Clicks' || faster === 'Conversions' ? 'improved engagement efficiency' : 'shifting cost dynamics'} that may indicate optimization opportunities.`,
          type: 'efficiency'
        });
      }
    }
  }

  // Return top 6 most relevant insights
  return insights.slice(0, 6);
}

function formatValue(value: number, metric: string, metricMetadata?: Record<string, any>): string {
  const metadata = metricMetadata?.[metric];
  const isCurrency = metric.toLowerCase().includes('cost') || 
                     metric.toLowerCase().includes('spend') || 
                     metric.toLowerCase().includes('revenue');
  const isPercentage = metric.toLowerCase().includes('rate') || 
                       metric.toLowerCase().includes('ctr') || 
                       metric.toLowerCase().includes('cvr');

  if (isCurrency) {
    return `$${value.toFixed(2)}`;
  } else if (isPercentage) {
    return `${value.toFixed(2)}%`;
  } else {
    return value.toLocaleString();
  }
}