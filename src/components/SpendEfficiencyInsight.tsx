import React from 'react';
import { BarChart3, X, Loader2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SpendEfficiencyInsightProps {
  chartData: Array<Record<string, any>>;
  selectedMetrics: string[];
  analysisId: string; // 🎯 NEW: Analysis ID to call backend
  isVisible?: boolean;
  onVisibilityChange?: (visible: boolean) => void;
}

type MetricCategory = 'input' | 'output' | 'efficiency' | 'volume';

interface MetricClassification {
  name: string;
  category: MetricCategory;
}

interface CorrelationInsight {
  metric1: string;
  metric2: string;
  correlation: number;
  strength: 'strong positive' | 'moderate positive' | 'weak positive' | 'weak negative' | 'moderate negative' | 'strong negative' | 'no correlation';
  insight: string;
  why: string;
  action: string;
}

// Step 1: Classify metrics into categories
const classifyMetric = (metricName: string, metricInfo: Record<string, any>): MetricCategory => {
  const lower = metricName.toLowerCase();
  
  // Input metrics (what you control/spend)
  if (
    lower.includes('spend') || 
    lower.includes('cost') || 
    lower.includes('budget') ||
    lower.includes('impression') ||
    lower.includes('frequency')
  ) {
    return 'input';
  }
  
  // Output metrics (business results)
  if (
    lower.includes('revenue') || 
    lower.includes('conversion value') ||
    lower.includes('sale') ||
    lower.includes('purchase') ||
    (lower.includes('conversion') && !lower.includes('rate') && !lower.includes('cpa') && !lower.includes('cost'))
  ) {
    return 'output';
  }
  
  // Efficiency metrics (ratios and rates)
  if (
    lower.includes('roas') ||
    lower.includes('cpa') ||
    lower.includes('ctr') ||
    lower.includes('cpc') ||
    lower.includes('cpm') ||
    lower.includes('rate') ||
    lower.includes('ratio') ||
    lower.includes('%') ||
    lower.includes('cost per')
  ) {
    return 'efficiency';
  }
  
  // Volume metrics (engagement counts)
  if (
    lower.includes('click') ||
    lower.includes('session') ||
    lower.includes('visit') ||
    lower.includes('view') ||
    lower.includes('engagement')
  ) {
    return 'volume';
  }
  
  // Default to volume for unclassified metrics
  return 'volume';
};

// Step 2: Check if a pair is valid for correlation
const isValidPair = (category1: MetricCategory, category2: MetricCategory): boolean => {
  // Valid pairs:
  // Input → Output
  // Input → Efficiency
  // Volume → Efficiency
  
  if (category1 === 'input' && (category2 === 'output' || category2 === 'efficiency')) {
    return true;
  }
  
  if (category1 === 'volume' && category2 === 'efficiency') {
    return true;
  }
  
  // Also allow reverse pairs
  if (category2 === 'input' && (category1 === 'output' || category1 === 'efficiency')) {
    return true;
  }
  
  if (category2 === 'volume' && category1 === 'efficiency') {
    return true;
  }
  
  return false;
};

// Calculate correlation coefficient (Pearson's r)
const calculateCorrelation = (data: Array<{ x: number; y: number }>): number => {
  const n = data.length;
  if (n < 3) return 0;
  
  const sumX = data.reduce((sum, d) => sum + d.x, 0);
  const sumY = data.reduce((sum, d) => sum + d.y, 0);
  const sumXY = data.reduce((sum, d) => sum + d.x * d.y, 0);
  const sumX2 = data.reduce((sum, d) => sum + d.x * d.x, 0);
  const sumY2 = data.reduce((sum, d) => sum + d.y * d.y, 0);
  
  const numerator = (n * sumXY) - (sumX * sumY);
  const denominator = Math.sqrt(((n * sumX2) - (sumX * sumX)) * ((n * sumY2) - (sumY * sumY)));
  
  if (denominator === 0) return 0;
  
  return numerator / denominator;
};

// Interpret correlation strength
const interpretCorrelation = (r: number): CorrelationInsight['strength'] => {
  const abs = Math.abs(r);
  
  if (abs >= 0.7) return r > 0 ? 'strong positive' : 'strong negative';
  if (abs >= 0.4) return r > 0 ? 'moderate positive' : 'moderate negative';
  if (abs >= 0.2) return r > 0 ? 'weak positive' : 'weak negative';
  
  return 'no correlation';
};

// Generate correlation insights
const analyzeCorrelations = (
  data: any[],
  selectedMetrics: string[],
  metrics: Record<string, any>
): CorrelationInsight[] => {
  
  // Classify metrics by type
  const classifications = selectedMetrics.map(name => classifyMetric(name, metrics[name]));
  
  const insights: CorrelationInsight[] = [];
  
  // Analyze all valid metric pairs
  for (let i = 0; i < selectedMetrics.length; i++) {
    for (let j = i + 1; j < selectedMetrics.length; j++) {
      const metric1 = { name: selectedMetrics[i], category: classifications[i] };
      const metric2 = { name: selectedMetrics[j], category: classifications[j] };
      
      // Only analyze valid spending-outcome pairs
      if (!isValidPair(metric1.category, metric2.category)) {
        continue;
      }
      
      // Extract data points
      const dataPoints = data
        .map(d => ({
          x: Number(d[metric1.name]) || 0,
          y: Number(d[metric2.name]) || 0
        }))
        .filter(d => d.x > 0 && d.y > 0);
      
      if (dataPoints.length < 3) {
        continue;
      }
      
      // Calculate correlation
      const r = calculateCorrelation(dataPoints);
      const strength = interpretCorrelation(r);
      
      // Calculate detailed statistics
      const stats = calculateDetailedStats(dataPoints, metric1.name, metric2.name);
      
      // Generate insight text based on strength and detailed stats
      const insightObj = generateInsightText(metric1, metric2, r, strength, stats);
      
      insights.push({
        metric1: metric1.name,
        metric2: metric2.name,
        correlation: r,
        strength,
        insight: insightObj.granular,
        why: insightObj.why,
        action: insightObj.action
      });
    }
  }
  
  // Sort by absolute correlation strength
  insights.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  
  return insights;
};

// Calculate detailed statistics for deeper insights
const calculateDetailedStats = (
  dataPoints: Array<{ x: number; y: number }>,
  metric1Name: string,
  metric2Name: string
) => {
  const xValues = dataPoints.map(d => d.x);
  const yValues = dataPoints.map(d => d.y);
  
  const xAvg = xValues.reduce((a, b) => a + b, 0) / xValues.length;
  const yAvg = yValues.reduce((a, b) => a + b, 0) / yValues.length;
  
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);
  
  // Find top performers (top 25% of metric2)
  const sortedByY = [...dataPoints].sort((a, b) => b.y - a.y);
  const topQuartile = sortedByY.slice(0, Math.ceil(sortedByY.length * 0.25));
  const topXAvg = topQuartile.reduce((sum, d) => sum + d.x, 0) / topQuartile.length;
  const topYAvg = topQuartile.reduce((sum, d) => sum + d.y, 0) / topQuartile.length;
  
  // Find bottom performers (bottom 25%)
  const bottomQuartile = sortedByY.slice(-Math.ceil(sortedByY.length * 0.25));
  const bottomXAvg = bottomQuartile.reduce((sum, d) => sum + d.x, 0) / bottomQuartile.length;
  const bottomYAvg = bottomQuartile.reduce((sum, d) => sum + d.y, 0) / bottomQuartile.length;
  
  // Calculate efficiency ratio (for positive correlations)
  const efficiencyRatio = topXAvg > 0 ? (topYAvg / topXAvg) : 0;
  
  return {
    xAvg,
    yAvg,
    xMin,
    xMax,
    yMin,
    yMax,
    topXAvg,
    topYAvg,
    bottomXAvg,
    bottomYAvg,
    efficiencyRatio,
    dataPointCount: dataPoints.length
  };
};

// Format large numbers for readability
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `$${(num / 1000).toFixed(1)}K`;
  } else if (num >= 1) {
    return num.toFixed(2);
  } else {
    return num.toFixed(4);
  }
};

// Generate three-part insight (Granular, Why, Action)
const generateInsightText = (
  metric1: MetricClassification,
  metric2: MetricClassification,
  r: number,
  strength: CorrelationInsight['strength'],
  stats: ReturnType<typeof calculateDetailedStats>
): { granular: string; why: string; action: string } => {
  const m1 = metric1.name;
  const m2 = metric2.name;
  
  let granular = '';
  let why = '';
  let action = '';
  
  if (strength === 'strong positive') {
    granular = `${m1} and ${m2} move together strongly (r=${r.toFixed(2)}). Top performers average ${formatNumber(stats.topXAvg)} in ${m1} and ${formatNumber(stats.topYAvg)} in ${m2}.`;
    why = `When ${m1} increases from ${formatNumber(stats.bottomXAvg)} to ${formatNumber(stats.topXAvg)}, ${m2} increases from ${formatNumber(stats.bottomYAvg)} to ${formatNumber(stats.topYAvg)}. This ${((stats.topYAvg - stats.bottomYAvg) / stats.bottomYAvg * 100).toFixed(0)}% increase suggests a reliable relationship.`;
    action = `Discuss: Scale ${m1} toward the ${formatNumber(stats.topXAvg)} range to drive ${m2}. Review top ${Math.ceil(stats.dataPointCount * 0.25)} periods where both peaked for replicable patterns.`;
  } else if (strength === 'moderate positive') {
    granular = `${m1} and ${m2} show a moderate positive relationship (r=${r.toFixed(2)}). Performance varies: ${m2} ranges from ${formatNumber(stats.yMin)} to ${formatNumber(stats.yMax)}.`;
    why = `${m2} tends to increase with ${m1}, but only explains ~${(r * r * 100).toFixed(0)}% of variance. Other factors (creative, targeting, seasonality) also significantly influence ${m2}.`;
    action = `Explore: What drives ${m2} when ${m1} is high (${formatNumber(stats.xMax)}) but ${m2} underperforms? Investigate the ${Math.ceil(stats.dataPointCount * 0.25)} periods where ${m1} increased but ${m2} didn't match expectations.`;
  } else if (strength === 'weak positive') {
    granular = `${m1} and ${m2} show a weak positive relationship (r=${r.toFixed(2)}). ${m2} averages ${formatNumber(stats.yAvg)} but varies widely regardless of ${m1} levels.`;
    why = `There's a slight tendency for ${m2} to increase with ${m1}, but the relationship only explains ${(r * r * 100).toFixed(0)}% of outcomes. ${m1} may not be the primary driver.`;
    action = `Review: Is ${m1} the right lever for ${m2}? Analyze the ${stats.dataPointCount} data points to identify which other metrics (creative quality, audience fit, timing) better predict ${m2}.`;
  } else if (strength === 'strong negative') {
    granular = `${m1} and ${m2} move in opposite directions strongly (r=${r.toFixed(2)}). At low ${m1} (${formatNumber(stats.bottomXAvg)}), ${m2} reaches ${formatNumber(stats.topYAvg)}. At high ${m1} (${formatNumber(stats.topXAvg)}), ${m2} drops to ${formatNumber(stats.bottomYAvg)}.`;
    why = `As ${m1} increases beyond ${formatNumber(stats.xAvg)}, ${m2} consistently decreases by ${((stats.topYAvg - stats.bottomYAvg) / stats.topYAvg * 100).toFixed(0)}%. This indicates severe diminishing returns or audience saturation.`;
    action = `Urgent: Cap ${m1} at ${formatNumber(stats.xAvg)} until you investigate why higher ${m1} hurts ${m2}. Run a 2-week holdout test reducing ${m1} by 20% to validate if ${m2} recovers.`;
  } else if (strength === 'moderate negative') {
    granular = `${m1} and ${m2} show a moderate negative relationship (r=${r.toFixed(2)}). Sweet spot appears around ${formatNumber(stats.xAvg)} for ${m1}.`;
    why = `${m2} tends to decrease as ${m1} increases past ${formatNumber(stats.xAvg)}, suggesting diminishing returns or market saturation. Current range: ${formatNumber(stats.xMin)}-${formatNumber(stats.xMax)}.`;
    action = `Discuss: Test reducing ${m1} from ${formatNumber(stats.xMax)} to ${formatNumber(stats.xAvg)} to see if ${m2} improves. Monitor efficiency over 2-4 weeks and reallocate budget if ${m2} recovers.`;
  } else if (strength === 'weak negative') {
    granular = `${m1} and ${m2} show a weak negative relationship (r=${r.toFixed(2)}). Pattern is unclear across ${stats.dataPointCount} data points.`;
    why = `There's a slight tendency for ${m2} to decrease with ${m1}, but the pattern explains only ${(r * r * 100).toFixed(0)}% of variance. Relationship may be coincidental or confounded by other factors.`;
    action = `Monitor: Track this relationship over the next 4-6 weeks. Not actionable yet, but if the negative trend strengthens, revisit ${m1} allocation strategy.`;
  } else {
    granular = `${m1} and ${m2} show no meaningful correlation (r=${r.toFixed(2)}). ${m2} varies from ${formatNumber(stats.yMin)} to ${formatNumber(stats.yMax)} independently of ${m1}.`;
    why = `These metrics appear to move independently. Changes in ${m1} (range: ${formatNumber(stats.xMin)}-${formatNumber(stats.xMax)}) don't predict changes in ${m2}. They're driven by different factors.`;
    action = `Note: Focus on other drivers of ${m2}. ${m1} may not be a primary lever. Analyze which metrics DO correlate with ${m2} to identify better optimization opportunities.`;
  }
  
  return { granular, why, action };
};

export function SpendEfficiencyInsight({ chartData, selectedMetrics, analysisId, isVisible, onVisibilityChange }: SpendEfficiencyInsightProps) {
  const [isLocalVisible, setIsLocalVisible] = React.useState(isVisible || false);
  const [showDebug, setShowDebug] = React.useState(false);
  
  // Sync external visibility with local state
  React.useEffect(() => {
    if (isVisible !== undefined) {
      setIsLocalVisible(isVisible);
    }
  }, [isVisible]);
  
  // Check if we have at least 2 metrics selected
  if (selectedMetrics.length < 2) {
    return null;
  }
  
  // If not visible, don't show anything (externally controlled)
  if (!isLocalVisible) {
    return null;
  }
  
  // Run correlation analysis
  const correlations = analyzeCorrelations(chartData, selectedMetrics, chartData[0]);
  
  // If no valid correlations found
  if (correlations.length === 0) {
    return (
      <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">📊 Correlation Analysis</h3>
            <p className="text-sm text-gray-600">
              No valid metric pairs found. Try selecting metrics from different categories:
            </p>
            <ul className="mt-2 text-xs text-gray-500 space-y-1 list-disc list-inside">
              <li>Input (Spend, Cost, Impressions) → Output (Revenue, Conversions)</li>
              <li>Input (Spend, Cost, Impressions) → Efficiency (ROAS, CPA, CTR)</li>
              <li>Volume (Clicks, Sessions) → Efficiency (ROAS, CPA, CTR)</li>
            </ul>
          </div>
          <button
            onClick={() => {
              setIsLocalVisible(false);
              if (onVisibilityChange) onVisibilityChange(false);
            }}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }
  
  // Filter out "no correlation" insights unless there are no other insights
  const meaningfulInsights = correlations.filter(c => c.strength !== 'no correlation');
  const insightsToShow = meaningfulInsights.length > 0 ? meaningfulInsights : correlations.slice(0, 3);

  return (
    <div className="mt-6 p-8 bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          Correlation Analysis
        </h3>
        <button
          onClick={() => {
            setIsLocalVisible(false);
            if (onVisibilityChange) onVisibilityChange(false);
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 hover:bg-gray-100 rounded-lg"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      
      {/* Column Headers */}
      <div className="grid grid-cols-3 gap-8 pb-3 mb-4 border-b border-gray-300">
        <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Granular Insight
        </div>
        <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          The "Why"
        </div>
        <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Meeting Action
        </div>
      </div>
      
      {/* Insight Rows */}
      <div className="space-y-5">
        {insightsToShow.map((correlation, index) => (
          <div key={index} className="grid grid-cols-3 gap-8 pb-5 border-b border-gray-100 last:border-0 last:pb-0">
            {/* Granular Insight */}
            <div>
              <p className="text-sm text-gray-900 leading-relaxed">
                • {correlation.insight}
              </p>
            </div>
            
            {/* The Why */}
            <div>
              <p className="text-sm text-gray-700 leading-relaxed">
                • {correlation.why}
              </p>
            </div>
            
            {/* Meeting Action */}
            <div>
              <p className="text-sm text-gray-900 leading-relaxed font-medium">
                • {correlation.action}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-5 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          Correlation shows statistical relationships, not causation. Use these insights to guide team discussions.
        </p>
      </div>
    </div>
  );
}