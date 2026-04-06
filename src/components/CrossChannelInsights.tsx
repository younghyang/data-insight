import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Sparkles, TrendingUp, TrendingDown, ArrowRight, Loader2, RefreshCw, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { motion, AnimatePresence } from 'motion/react';

interface ChartData {
  id: string;
  fileName: string;
  data: any[];
  metricMetadata: Record<string, any>;
}

interface CrossChannelInsightsProps {
  charts: ChartData[];
}

interface Insight {
  type: 'opportunity' | 'warning' | 'trend' | 'recommendation';
  title: string;
  description: string;
  channels: string[];
  metric?: string;
  change?: number;
}

export function CrossChannelInsights({ charts }: CrossChannelInsightsProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Filter charts that have data
  const chartsWithData = charts.filter(c => c.fileName && c.data.length > 0);

  // Only show if we have 2+ charts with data
  if (chartsWithData.length < 2) {
    return null;
  }

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Prepare data for each chart
      const chartSummaries = chartsWithData.map(chart => {
        // Calculate key metrics for each chart
        const metrics: Record<string, any> = {};
        
        Object.entries(chart.metricMetadata).forEach(([metricName, metadata]: [string, any]) => {
          if (metadata && typeof metadata === 'object') {
            metrics[metricName] = {
              sum: metadata.sum || 0,
              avg: metadata.avg || 0,
              min: metadata.min || 0,
              max: metadata.max || 0,
              dataType: metadata.dataType,
              marketingTerm: metadata.marketingTerm
            };
          }
        });

        return {
          fileName: chart.fileName,
          dataPoints: chart.data.length,
          metrics: metrics,
          // Get date range
          dateRange: chart.data.length > 0 ? {
            start: chart.data[0]?.date,
            end: chart.data[chart.data.length - 1]?.date
          } : null
        };
      });

      // Call backend AI insights endpoint
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/cross-channel-insights`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            charts: chartSummaries
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate insights');
      }

      const result = await response.json();
      setInsights(result.insights || []);
      setHasGenerated(true);
      toast.success('Cross-channel insights generated!');
    } catch (error) {
      console.error('Error generating insights:', error);
      
      // Fallback to rule-based insights if AI fails
      const fallbackInsights = generateFallbackInsights(chartsWithData);
      setInsights(fallbackInsights);
      setHasGenerated(true);
      
      toast.success('Insights generated using rule-based analysis');
    } finally {
      setLoading(false);
    }
  };

  // Generate simple rule-based insights as fallback
  const generateFallbackInsights = (charts: ChartData[]): Insight[] => {
    const insights: Insight[] = [];

    // Compare cost metrics across channels
    const costMetrics = charts.map(chart => {
      const costMetric = Object.entries(chart.metricMetadata).find(([name]) => 
        name.toLowerCase().includes('cost') || name.toLowerCase().includes('spend')
      );
      return {
        fileName: chart.fileName,
        metric: costMetric?.[0],
        value: costMetric?.[1]?.sum || 0
      };
    }).filter(c => c.value > 0);

    if (costMetrics.length >= 2) {
      const sorted = [...costMetrics].sort((a, b) => b.value - a.value);
      insights.push({
        type: 'recommendation',
        title: 'Budget Allocation Opportunity',
        description: `${sorted[0].fileName} accounts for the highest spend. Consider analyzing its performance against other channels.`,
        channels: [sorted[0].fileName, sorted[1].fileName],
        metric: 'Cost'
      });
    }

    // Compare conversion metrics
    const conversionMetrics = charts.map(chart => {
      const convMetric = Object.entries(chart.metricMetadata).find(([name]) => 
        name.toLowerCase().includes('conversion')
      );
      return {
        fileName: chart.fileName,
        metric: convMetric?.[0],
        value: convMetric?.[1]?.sum || 0
      };
    }).filter(c => c.value > 0);

    if (conversionMetrics.length >= 2) {
      const sorted = [...conversionMetrics].sort((a, b) => b.value - a.value);
      insights.push({
        type: 'opportunity',
        title: 'Top Converting Channel',
        description: `${sorted[0].fileName} is driving ${sorted[0].value.toLocaleString()} conversions. Consider scaling successful strategies from this channel.`,
        channels: [sorted[0].fileName],
        metric: 'Conversions'
      });
    }

    // Multi-channel trend analysis
    insights.push({
      type: 'trend',
      title: 'Multi-Channel Performance',
      description: `You're tracking ${charts.length} different data sources. Use the chart selection to compare metrics side-by-side.`,
      channels: charts.map(c => c.fileName)
    });

    return insights;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity':
        return TrendingUp;
      case 'warning':
        return TrendingDown;
      case 'trend':
        return ArrowRight;
      default:
        return Zap;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'from-lime-500 to-green-500';
      case 'warning':
        return 'from-orange-500 to-red-500';
      case 'trend':
        return 'from-blue-500 to-purple-500';
      default:
        return 'from-purple-500 to-pink-500';
    }
  };

  const getInsightBg = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'from-lime-50 to-green-50 border-lime-200';
      case 'warning':
        return 'from-orange-50 to-red-50 border-orange-200';
      case 'trend':
        return 'from-blue-50 to-purple-50 border-blue-200';
      default:
        return 'from-purple-50 to-pink-50 border-purple-200';
    }
  };

  return (
    <Card className="border-2 border-purple-300 bg-gradient-to-br from-purple-50/50 via-blue-50/30 to-lime-50/30 shadow-lg">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Cross-Channel Insights</h3>
              <p className="text-sm text-gray-600">
                AI-powered analysis across {chartsWithData.length} data sources
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {hasGenerated && (
              <Button
                variant="ghost"
                size="sm"
                onClick={generateInsights}
                disabled={loading}
                className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="text-gray-600"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Generate Button */}
              {!hasGenerated && (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-600 mb-4">
                    Analyze performance across all your data sources to discover budget reallocation opportunities and channel-specific trends.
                  </p>
                  <Button
                    onClick={generateInsights}
                    disabled={loading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-md hover:shadow-lg transition-all"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Insights
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Insights List */}
              {hasGenerated && insights.length > 0 && (
                <div className="space-y-3">
                  {insights.map((insight, index) => {
                    const Icon = getInsightIcon(insight.type);
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className={`p-4 bg-gradient-to-br ${getInsightBg(insight.type)} border-2`}>
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${getInsightColor(insight.type)} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-900 text-sm">
                                  {insight.title}
                                </h4>
                                <Badge 
                                  variant="outline" 
                                  className="text-xs capitalize bg-white/50"
                                >
                                  {insight.type}
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-gray-700 leading-relaxed mb-2">
                                {insight.description}
                              </p>
                              
                              {/* Channels */}
                              <div className="flex flex-wrap gap-1.5">
                                {insight.channels.map((channel, idx) => (
                                  <Badge 
                                    key={idx}
                                    variant="outline"
                                    className="text-xs bg-white/70 border-gray-300 text-gray-700"
                                  >
                                    {channel}
                                  </Badge>
                                ))}
                                {insight.metric && (
                                  <Badge 
                                    variant="outline"
                                    className="text-xs bg-blue-50 border-blue-300 text-blue-700"
                                  >
                                    {insight.metric}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {hasGenerated && insights.length === 0 && (
                <div className="text-center py-6 text-gray-600 text-sm">
                  No significant cross-channel patterns detected. Try uploading more data or wait for more performance history.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
