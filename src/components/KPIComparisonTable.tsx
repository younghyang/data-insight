import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown, Sparkles, AlertCircle, CheckCircle2, Info } from 'lucide-react';

// Sparkline component - renders mini area chart with gradient
const Sparkline: React.FC<{ data: number[] }> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-slate-300 text-xs">—</div>;
  }
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  // Determine trend direction
  const isUptrend = data[data.length - 1] > data[0];
  
  return (
    <div className="flex items-center gap-1.5">
      <svg width="60" height="20" className="overflow-visible">
        <defs>
          <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isUptrend ? "#10b981" : "#ef4444"} stopOpacity="0.3" />
            <stop offset="100%" stopColor={isUptrend ? "#10b981" : "#ef4444"} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {/* Area */}
        <path
          d={data.map((value, i) => {
            const x = (i / (data.length - 1)) * 60;
            const y = 20 - ((value - min) / range) * 20;
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ') + ` L 60 20 L 0 20 Z`}
          fill="url(#sparkline-gradient)"
        />
        {/* Line */}
        <path
          d={data.map((value, i) => {
            const x = (i / (data.length - 1)) * 60;
            const y = 20 - ((value - min) / range) * 20;
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ')}
          stroke={isUptrend ? "#10b981" : "#ef4444"}
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    </div>
  );
};

type ComparisonPeriod = 'Last Week' | 'Last Month' | 'Last Quarter';

interface KPIComparisonTableProps {
  metrics?: Record<string, {
    sum: number;
    avg: number;
    min: number;
    max: number;
    count: number;
    preferSum?: boolean;
    isPercentage?: boolean;
    dataType?: string;
    symbol?: string;
    decimalPlaces?: number;
    marketingTerm?: string;
    category?: string;
    changePercent?: number;
    comparisonSum?: number;
    comparisonAvg?: number;
  }>;
  chartData?: Array<Record<string, any>>;
  isSampleData?: boolean;
  comparisonPeriod?: 'WoW' | 'MoM' | 'QoQ';
}

// 🎯 Display name mapping for metrics
const getMetricDisplayName = (metricName: string): string => {
  const nameLower = metricName.toLowerCase().trim();
  
  if (nameLower === 'cost per conversion' || 
      nameLower === 'cost_per_conversion' ||
      nameLower === 'costperconversion' ||
      nameLower === 'cost-per-conversion') {
    return 'Cost Per Conversion';
  }
  
  return metricName;
};

const formatValue = (value: number, metricName: string, metric: any) => {
  // 🎯 ELITE MARKETING INTELLIGENCE - Use backend metadata when available
  if (metric?.dataType && metric?.decimalPlaces !== undefined) {
    const decimalPlaces = metric.decimalPlaces;
    const symbol = metric.symbol || '';
    
    switch (metric.dataType) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces
        }).format(value);
        
      case 'percentage':
        const displayValue = value <= 1 ? value * 100 : value;
        return `${displayValue.toFixed(decimalPlaces)}%`;
        
      case 'integer':
        if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        return Math.round(value).toLocaleString();
        
      case 'decimal':
        if (symbol === ':1') {
          return `${value.toFixed(decimalPlaces)}:1`;
        }
        return value.toFixed(decimalPlaces) + symbol;
        
      default:
        return value.toFixed(decimalPlaces);
    }
  }
  
  // Fallback formatting
  const name = metricName.toLowerCase();
  
  if (name.includes('cost') || name.includes('price') || name.includes('revenue') || name.includes('value') || name.includes('spend')) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
  
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || name.includes('ctr')) {
    const displayValue = value <= 1 ? value * 100 : value;
    return `${displayValue.toFixed(2)}%`;
  }
  
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
};

const getDisplayType = (metricName: string, metric: any) => {
  if (metric && metric.preferSum !== undefined) {
    return metric.preferSum ? 'total' : 'avg';
  }
  
  const name = metricName.toLowerCase();
  if (name.includes('conversion') && !name.includes('rate')) {
    return 'total';
  }
  
  if (name.includes('revenue') || name.includes('cost') || name.includes('spend') || 
      name.includes('click') || name.includes('impression') || name.includes('view') ||
      name.includes('user') || name.includes('visitor') ||
      name.includes('total') || name.includes('sum')) {
    return 'total';
  }
  
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || 
      name.includes('cpc') || name.includes('cpm') || name.includes('cpa') ||
      name.includes('cpl') || name.includes('cpv') || name.includes('avg') || 
      name.includes('average') || name.includes('score') ||
      (name.includes('cost') && (name.includes('/conv') || name.includes('_conv') || name.includes(' conv'))) ||
      name.includes('cost per') || name.includes('cost_per')) {
    return 'avg';
  }
  
  return 'total';
};

// Determine if increase is good (green) or bad (red)
const isIncreasePositive = (metricName: string): boolean => {
  const name = metricName.toLowerCase();
  
  // Lower is better for costs
  if (name.includes('cpc') || name.includes('cpa') || name.includes('cost per') || 
      (name.includes('cost') && !name.includes('effectiveness'))) {
    return false;
  }
  
  // Higher is better (default)
  return true;
};

// Generate contextual insight for a metric
const generateInsight = (
  metricName: string, 
  change: number | null, 
  allMetrics: any[]
): string => {
  if (change === null || change === 0) return '';
  
  const name = metricName.toLowerCase();
  const isPositive = change > 0;
  
  // Find related metrics to explain causation
  const ctrMetric = allMetrics.find(m => m.metricKey.toLowerCase().includes('ctr') || m.metricKey.toLowerCase().includes('click') && m.metricKey.toLowerCase().includes('rate'));
  const impressionMetric = allMetrics.find(m => m.metricKey.toLowerCase().includes('impression'));
  const conversionMetric = allMetrics.find(m => m.metricKey.toLowerCase().includes('conversion') && !m.metricKey.toLowerCase().includes('rate'));
  
  // Specific insights based on metric type
  if (name.includes('revenue')) {
    if (conversionMetric && conversionMetric.change && Math.abs(conversionMetric.change) > 5) {
      return `driven by ${conversionMetric.change > 0 ? 'higher' : 'lower'} conversion volume`;
    }
    return isPositive ? 'strong performance across campaigns' : 'requires attention';
  }
  
  if (name.includes('conversion') && !name.includes('rate')) {
    if (ctrMetric && ctrMetric.change && Math.abs(ctrMetric.change) > 5) {
      return `CTR ${ctrMetric.change > 0 ? 'improvement' : 'decline'} impacting conversions`;
    }
    return isPositive ? 'optimization efforts paying off' : 'may need creative refresh';
  }
  
  if (name.includes('ctr') || (name.includes('click') && name.includes('rate'))) {
    return isPositive ? 'ad creative resonating well' : 'consider A/B testing new creatives';
  }
  
  if (name.includes('impression')) {
    return isPositive ? 'increased reach and visibility' : 'budget or targeting constraints';
  }
  
  if (name.includes('spend') || name.includes('cost')) {
    return isPositive ? 'higher investment period' : 'cost optimization in effect';
  }
  
  return '';
};

export function KPIComparisonTable({ 
  metrics, 
  chartData, 
  isSampleData = false,
  comparisonPeriod = 'WoW'
}: KPIComparisonTableProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<ComparisonPeriod>(
    comparisonPeriod === 'WoW' ? 'Last Week' : 
    comparisonPeriod === 'MoM' ? 'Last Month' : 'Last Quarter'
  );
  
  if (!metrics || Object.keys(metrics).length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
        <Info className="h-8 w-8 mx-auto mb-3 text-slate-300" />
        <div className="text-sm font-medium">No metrics available</div>
      </div>
    );
  }

  const tableData = useMemo(() => {
    return Object.entries(metrics).map(([key, metric]) => {
      const displayType = getDisplayType(key, metric);
      const currentValue = displayType === 'total' ? metric.sum : metric.avg;
      
      // Extract trend data (last 8 points) from chartData
      const trendData: number[] = [];
      if (chartData && chartData.length > 0) {
        const recentData = chartData.slice(-8);
        recentData.forEach(point => {
          const value = point[key];
          if (value !== undefined && value !== null) {
            trendData.push(typeof value === 'number' ? value : parseFloat(value) || 0);
          }
        });
      }
      
      // Check if comparison data exists from date range comparison
      const hasComparisonData = metric.changePercent !== undefined && 
                                !isNaN(metric.changePercent) && 
                                isFinite(metric.changePercent) &&
                                (metric.comparisonSum !== undefined || metric.comparisonAvg !== undefined);
      
      if (hasComparisonData) {
        const comparisonValue = displayType === 'total' 
          ? (metric.comparisonSum || 0)
          : (metric.comparisonAvg || 0);
        
        return {
          metricKey: key,
          metric: getMetricDisplayName(key),
          current: currentValue,
          currentFormatted: formatValue(currentValue, key, metric),
          previous: comparisonValue,
          previousFormatted: formatValue(comparisonValue, key, metric),
          change: metric.changePercent,
          type: displayType,
          trendData: trendData,
          metricObj: metric
        };
      }
      
      return {
        metricKey: key,
        metric: getMetricDisplayName(key),
        current: currentValue,
        currentFormatted: formatValue(currentValue, key, metric),
        previous: 0,
        previousFormatted: 'N/A',
        change: null,
        type: displayType,
        trendData: trendData,
        metricObj: metric
      };
    });
  }, [metrics, chartData]);

  // Calculate overall performance insight
  const overallInsight = useMemo(() => {
    const validChanges = tableData.filter(row => row.change !== null && !isNaN(row.change));
    if (validChanges.length === 0) return null;
    
    const positiveChanges = validChanges.filter(row => (row.change || 0) > 0).length;
    const negativeChanges = validChanges.filter(row => (row.change || 0) < 0).length;
    const avgChange = validChanges.reduce((sum, row) => sum + (row.change || 0), 0) / validChanges.length;
    
    // Find biggest mover
    const biggestMover = validChanges.reduce((max, row) => 
      Math.abs(row.change || 0) > Math.abs(max.change || 0) ? row : max
    );
    
    let sentiment: 'positive' | 'negative' | 'mixed' = 'mixed';
    let message = '';
    
    if (positiveChanges > negativeChanges * 1.5 && avgChange > 5) {
      sentiment = 'positive';
      message = `Strong performance across ${positiveChanges} metrics, with ${biggestMover.metric} leading at ${Math.abs(biggestMover.change || 0).toFixed(0)}% ${(biggestMover.change || 0) > 0 ? 'increase' : 'decrease'}`;
    } else if (negativeChanges > positiveChanges * 1.5 && avgChange < -5) {
      sentiment = 'negative';
      message = `${negativeChanges} metrics declining, primarily driven by ${biggestMover.metric} (${Math.abs(biggestMover.change || 0).toFixed(0)}% ${(biggestMover.change || 0) > 0 ? 'increase' : 'decrease'})`;
    } else {
      sentiment = 'mixed';
      message = `Mixed performance with ${positiveChanges} metrics up and ${negativeChanges} down vs ${selectedPeriod.toLowerCase()}`;
    }
    
    return { sentiment, message };
  }, [tableData, selectedPeriod]);

  return (
    <div className="space-y-4">
      {/* Overall Performance Insight Bar */}
      <AnimatePresence mode="wait">
        {overallInsight && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className={`rounded-xl p-4 border ${
              overallInsight.sentiment === 'positive' 
                ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200' 
                : overallInsight.sentiment === 'negative'
                ? 'bg-gradient-to-r from-red-50 to-orange-50 border-red-200'
                : 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                overallInsight.sentiment === 'positive' 
                  ? 'bg-emerald-100' 
                  : overallInsight.sentiment === 'negative'
                  ? 'bg-red-100'
                  : 'bg-blue-100'
              }`}>
                {overallInsight.sentiment === 'positive' ? (
                  <CheckCircle2 className={`h-5 w-5 text-emerald-600`} />
                ) : overallInsight.sentiment === 'negative' ? (
                  <AlertCircle className={`h-5 w-5 text-red-600`} />
                ) : (
                  <Sparkles className={`h-5 w-5 text-blue-600`} />
                )}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  Overall Performance
                </div>
                <div className={`text-sm font-medium ${
                  overallInsight.sentiment === 'positive' 
                    ? 'text-emerald-900' 
                    : overallInsight.sentiment === 'negative'
                    ? 'text-red-900'
                    : 'text-blue-900'
                }`}>
                  {overallInsight.message}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Table */}
      <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">
        {/* Header with Segmented Control */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Performance Metrics</h3>
            <p className="text-xs text-slate-500 mt-0.5">Key indicators and trends</p>
          </div>
          
          {/* Premium Segmented Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Compare to</span>
            <div className="inline-flex bg-slate-100 rounded-lg p-1 gap-1">
              {(['Last Week', 'Last Month', 'Last Quarter'] as ComparisonPeriod[]).map((period) => (
                <motion.button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`relative px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    selectedPeriod === period
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  whileHover={{ scale: selectedPeriod === period ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {selectedPeriod === period && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-[#3B82F6] rounded-md shadow-sm"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span className="relative z-10">{period}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-3 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Metric
                </th>
                <th className="text-right py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Current
                </th>
                <th className="text-center py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Trend
                </th>
                <th className="text-right py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Change
                </th>
                <th className="text-left py-3 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Insight
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {tableData.map((row, index) => {
                  const isPositive = row.change !== null && row.change > 0;
                  const isNegative = row.change !== null && row.change < 0;
                  const isNeutral = row.change === 0;
                  const isGoodChange = (isPositive && isIncreasePositive(row.metricKey)) || 
                                       (isNegative && !isIncreasePositive(row.metricKey));
                  
                  const insight = generateInsight(row.metricKey, row.change, tableData);
                  
                  return (
                    <motion.tr
                      key={row.metricKey}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      className="group hover:bg-slate-50/50 transition-all duration-200 border-b border-slate-50 last:border-0"
                    >
                      {/* Metric Name */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 group-hover:text-[#3B82F6] transition-colors">
                            {row.metric}
                          </span>
                        </div>
                      </td>
                      
                      {/* Current Value */}
                      <td className="text-right py-4 px-4">
                        <span className="text-lg font-bold text-slate-900 tabular-nums">
                          {row.currentFormatted}
                        </span>
                      </td>
                      
                      {/* Trend Sparkline */}
                      <td className="py-4 px-4">
                        <div className="flex justify-center">
                          <Sparkline data={row.trendData} />
                        </div>
                      </td>
                      
                      {/* Change */}
                      <td className="text-right py-4 px-4">
                        {row.change !== null ? (
                          <motion.div 
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold ${
                                isGoodChange 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                  : isPositive || isNegative
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-slate-50 text-slate-600 border border-slate-200'
                            }`}
                            whileHover={{ scale: 1.05 }}
                          >
                            {isPositive ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : isNegative ? (
                              <TrendingDown className="w-4 h-4" />
                            ) : (
                              <Minus className="w-4 h-4" />
                            )}
                            <span className="text-sm tabular-nums">
                              {isPositive ? '+' : ''}{Math.abs(row.change).toFixed(1)}%
                            </span>
                          </motion.div>
                        ) : (
                          <span className="text-sm text-slate-300 font-medium">—</span>
                        )}
                      </td>
                      
                      {/* Contextual Insight */}
                      <td className="py-4 px-6">
                        {insight && (
                          <motion.div 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 + 0.2 }}
                            className="flex items-center gap-1.5 text-xs text-slate-500"
                          >
                            <div className="w-1 h-1 rounded-full bg-slate-300" />
                            <span className="italic">{insight}</span>
                          </motion.div>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}