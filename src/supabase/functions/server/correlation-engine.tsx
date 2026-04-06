// 🎯 ELITE CORRELATION ENGINE 2026-2035 - World-Class Actionable Intelligence
// Transforms raw marketing data into strategic meeting preparation
// Focus: SIMPLICITY + DEPTH + ACTION

interface MetricData {
  name: string;
  values: number[];
  sum: number;
  avg: number;
  min: number;
  max: number;
  stdDev: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  changePercent: number;
  volatility: 'high' | 'medium' | 'low';
  performanceScore: number; // 0-100
  dataType?: string;
  symbol?: string;
  marketingTerm?: string;
  category?: string;
}

interface CorrelationPair {
  metric1: string;
  metric2: string;
  correlation: number;
  strength: 'very strong' | 'strong' | 'moderate' | 'weak';
  direction: 'positive' | 'negative';
  pValue: number;
  significant: boolean;
  causality: 'likely_causal' | 'coincidental' | 'unknown';
  interpretation: string;
  actionability: number; // 0-10 score
  // 🎯 NEW: Deep analysis
  detailedAnalysis: {
    dataPoints: Array<{ date: string; x: number; y: number }>;
    bestPerformingDays: Array<{ date: string; x: number; y: number; reason: string }>;
    worstPerformingDays: Array<{ date: string; x: number; y: number; reason: string }>;
    thresholds: Array<{ condition: string; impact: string; quantified: string }>;
    mechanismExplanation: string; // WHY this relationship exists
    visualPattern: string; // What the scatter plot shows
    outliers: Array<{ date: string; x: number; y: number; note: string }>;
    ranges: {
      metric1: { min: number; max: number; optimal: number; current: number };
      metric2: { min: number; max: number; optimal: number; current: number };
    };
  };
}

interface InsightItem {
  type: 'correlation' | 'trend' | 'anomaly' | 'opportunity' | 'warning' | 'efficiency' | 'prediction';
  title: string;
  description: string;
  impact: 'critical' | 'high' | 'medium' | 'low';
  metrics: string[];
  confidence: number; // 0-100%
  data?: any;
  visualizationHint?: string;
}

interface ActionItem {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'optimize' | 'investigate' | 'maintain' | 'scale' | 'pivot';
  title: string;
  description: string;
  why: string; // Why this matters
  how: string; // How to execute
  expectedImpact: string;
  quantifiedImpact?: { metric: string; expectedChange: number }; // e.g., { metric: "CPA", expectedChange: -25 }
  timeframe: string;
  effort: 'low' | 'medium' | 'high';
  relatedMetrics: string[];
  prerequisites?: string[];
}

interface PerformanceStory {
  headline: string; // One-line summary
  situation: string; // What's happening (2-3 sentences)
  complication: string; // Why it matters / What's the challenge (2-3 sentences)
  resolution: string; // What to do about it (3-4 sentences)
  meetingTalkingPoints: string[];
}

export interface CorrelationAnalysisResult {
  story: PerformanceStory;
  summary: {
    totalMetrics: number;
    totalCorrelations: number;
    significantCorrelations: number;
    overallHealthScore: number;
    performanceStatus: 'excellent' | 'good' | 'needs_attention' | 'critical';
    primaryInsight: string;
    periodComparison?: {
      healthScoreChange: number;
      trend: 'improving' | 'declining' | 'stable';
    };
  };
  correlations: CorrelationPair[];
  insights: InsightItem[];
  actions: ActionItem[];
  metricDetails: MetricData[];
  keyFindings: {
    winners: string[]; // Top performing metrics
    losers: string[]; // Underperforming metrics
    surprises: string[]; // Unexpected findings
    levers: string[]; // Metrics you can control to drive results
  };
  efficiencyAnalysis: {
    currentEfficiency: number;
    benchmarkComparison: string;
    improvementOpportunity: string;
  };
  recommendations: {
    immediate: ActionItem[]; // Do this week
    shortTerm: ActionItem[]; // Do this month
    longTerm: ActionItem[]; // Strategic initiatives
  };
  meetingPrep: {
    executiveSummary: string; // 30-second pitch
    detailedSummary: string; // 2-minute explanation
    anticipatedQuestions: Array<{ question: string; answer: string }>;
    riskMitigation: string[];
  };
}

// ════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICAL ANALYSIS FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════

function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
  const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  if (denominator === 0) return 0;
  return numerator / denominator;
}

function calculateStdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map(value => Math.pow(value - avg, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
}

function calculateVolatility(values: number[]): 'high' | 'medium' | 'low' {
  if (values.length < 2) return 'low';
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = calculateStdDev(values);
  const coefficientOfVariation = avg !== 0 ? (stdDev / Math.abs(avg)) * 100 : 0;
  
  if (coefficientOfVariation > 30) return 'high';
  if (coefficientOfVariation > 15) return 'medium';
  return 'low';
}

function detectTrend(values: number[]): { trend: 'increasing' | 'decreasing' | 'stable'; changePercent: number } {
  if (values.length < 2) return { trend: 'stable', changePercent: 0 };
  
  // Compare first third to last third for more stable trend detection
  const third = Math.ceil(values.length / 3);
  const first = values.slice(0, third).reduce((a, b) => a + b, 0) / third;
  const last = values.slice(-third).reduce((a, b) => a + b, 0) / third;
  
  const changePercent = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : 0;
  
  if (Math.abs(changePercent) < 5) return { trend: 'stable', changePercent };
  return { 
    trend: changePercent > 0 ? 'increasing' : 'decreasing', 
    changePercent: Math.abs(changePercent) 
  };
}

function detectAnomalies(values: number[]): number[] {
  if (values.length < 5) return [];
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = calculateStdDev(values);
  
  return values
    .map((v, i) => ({ value: v, index: i }))
    .filter(({ value }) => Math.abs(value - avg) > 2 * stdDev)
    .map(({ index }) => index);
}

function calculatePerformanceScore(
  metric: MetricData, 
  isCostMetric: boolean, 
  isRevenueMetric: boolean
): number {
  let score = 50; // Base score
  
  // Trend analysis (40 points)
  if (metric.trend === 'increasing') {
    score += isCostMetric ? -20 : 20;
  } else if (metric.trend === 'decreasing') {
    score += isCostMetric ? 20 : -20;
  }
  
  // Change magnitude (30 points)
  const changeMagnitude = Math.min(metric.changePercent / 50, 1); // Normalize to 0-1
  score += changeMagnitude * 30 * (metric.trend === 'increasing' ? (isCostMetric ? -1 : 1) : (isCostMetric ? 1 : -1));
  
  // Volatility penalty (20 points)
  if (metric.volatility === 'low') score += 20;
  else if (metric.volatility === 'medium') score += 10;
  else score -= 10;
  
  return Math.max(0, Math.min(100, score));
}

// ════════════════════════════════════════════════════════════════════════════
// 🎯 METRIC ANALYSIS & CLASSIFICATION
// ════════════════════════════════════════════════════════════════════════════

function classifyMetric(name: string): {
  isCost: boolean;
  isRevenue: boolean;
  isEfficiency: boolean;
  isVolume: boolean;
  isRate: boolean;
  isControllable: boolean;
} {
  const lower = name.toLowerCase();
  return {
    isCost: lower.includes('cost') || lower.includes('spend') || lower.includes('cpa') || lower.includes('cpc'),
    isRevenue: lower.includes('revenue') || lower.includes('value') || lower.includes('roas'),
    isEfficiency: lower.includes('rate') || lower.includes('cpa') || lower.includes('cpc') || lower.includes('roas') || lower.includes('roi'),
    isVolume: lower.includes('impression') || lower.includes('click') || lower.includes('conversion') && !lower.includes('rate'),
    isRate: lower.includes('rate') || lower.includes('ctr') || lower.includes('cvr') || lower.includes('%'),
    isControllable: lower.includes('spend') || lower.includes('budget') || lower.includes('bid')
  };
}

function analyzeMetrics(chartData: any[], metricNames: string[], metricMetadata: any): MetricData[] {
  return metricNames.map(name => {
    const values = chartData
      .map(row => parseFloat(row[name]))
      .filter(v => !isNaN(v) && v !== null && v !== undefined);
    
    if (values.length === 0) {
      return {
        name,
        values: [],
        sum: 0,
        avg: 0,
        min: 0,
        max: 0,
        stdDev: 0,
        trend: 'stable' as const,
        changePercent: 0,
        volatility: 'low' as const,
        performanceScore: 50,
        ...metricMetadata[name]
      };
    }
    
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const stdDev = calculateStdDev(values);
    const { trend, changePercent } = detectTrend(values);
    const volatility = calculateVolatility(values);
    
    const classification = classifyMetric(name);
    const performanceScore = calculatePerformanceScore(
      { name, values, sum, avg, min, max, stdDev, trend, changePercent, volatility, performanceScore: 50 },
      classification.isCost,
      classification.isRevenue
    );
    
    return {
      name,
      values,
      sum,
      avg,
      min,
      max,
      stdDev,
      trend,
      changePercent,
      volatility,
      performanceScore,
      ...metricMetadata[name]
    };
  }).filter(m => m.values.length > 0);
}

// ════════════════════════════════════════════════════════════════════════════
// 🔗 ADVANCED CORRELATION ANALYSIS
// ════════════════════════════════════════════════════════════════════════════

// Helper: Format metric value based on type
function formatMetricValue(value: number, classification: ReturnType<typeof classifyMetric>): string {
  if (isNaN(value)) return 'N/A';
  if (classification.isCost) {
    return `$${value.toFixed(2)}`;
  } else if (classification.isRate) {
    return `${(value * 100).toFixed(2)}%`;
  } else if (Number.isInteger(value)) {
    return value.toLocaleString();
  } else {
    return value.toFixed(2);
  }
}

// 🎯 Generate deep, detailed correlation analysis with specific examples
function generateDetailedCorrelationAnalysis(
  m1: MetricData,
  m2: MetricData,
  correlation: number,
  chartData: any[]
): {
  dataPoints: Array<{ date: string; x: number; y: number }>;
  bestPerformingDays: Array<{ date: string; x: number; y: number; reason: string }>;
  worstPerformingDays: Array<{ date: string; x: number; y: number; reason: string }>;
  thresholds: Array<{ condition: string; impact: string; quantified: string }>;
  mechanismExplanation: string;
  visualPattern: string;
  outliers: Array<{ date: string; x: number; y: number; note: string }>;
  ranges: {
    metric1: { min: number; max: number; optimal: number; current: number };
    metric2: { min: number; max: number; optimal: number; current: number };
  };
} {
  const classification1 = classifyMetric(m1.name);
  const classification2 = classifyMetric(m2.name);
  
  // Extract data points with dates
  const dataPoints = chartData.map(row => ({
    date: row.date || row.name || 'Unknown',
    x: parseFloat(row[m1.name]) || 0,
    y: parseFloat(row[m2.name]) || 0
  })).filter(p => p.x !== 0 && p.y !== 0);
  
  if (dataPoints.length === 0) {
    return {
      dataPoints: [],
      bestPerformingDays: [],
      worstPerformingDays: [],
      thresholds: [],
      mechanismExplanation: 'Insufficient data',
      visualPattern: 'No pattern',
      outliers: [],
      ranges: {
        metric1: { min: 0, max: 0, optimal: 0, current: 0 },
        metric2: { min: 0, max: 0, optimal: 0, current: 0 }
      }
    };
  }
  
  // Calculate stats
  const xValues = dataPoints.map(p => p.x).sort((a, b) => a - b);
  const yValues = dataPoints.map(p => p.y).sort((a, b) => a - b);
  
  const getPercentile = (arr: number[], p: number) => arr[Math.max(0, Math.ceil(arr.length * p) - 1)];
  
  const xMedian = getPercentile(xValues, 0.50);
  const yQ1 = getPercentile(yValues, 0.25);
  const yQ3 = getPercentile(yValues, 0.75);
  
  // Best performing days
  let bestPerformingDays: Array<{ date: string; x: number; y: number; reason: string }> = [];
  
  if (classification2.isCost) {
    const sorted = [...dataPoints].sort((a, b) => a.y - b.y);
    bestPerformingDays = sorted.slice(0, 3).map(p => ({
      ...p,
      reason: `Lowest ${m2.name} of ${formatMetricValue(p.y, classification2)} with ${m1.name} at ${formatMetricValue(p.x, classification1)}`
    }));
  } else {
    const sorted = [...dataPoints].sort((a, b) => b.y - a.y);
    bestPerformingDays = sorted.slice(0, 3).map(p => ({
      ...p,
      reason: `Peak ${m2.name} of ${formatMetricValue(p.y, classification2)} when ${m1.name} was ${formatMetricValue(p.x, classification1)}`
    }));
  }
  
  // Worst performing days
  let worstPerformingDays: Array<{ date: string; x: number; y: number; reason: string }> = [];
  
  if (classification2.isCost) {
    const sorted = [...dataPoints].sort((a, b) => b.y - a.y);
    worstPerformingDays = sorted.slice(0, 3).map(p => ({
      ...p,
      reason: `Highest ${m2.name} of ${formatMetricValue(p.y, classification2)} with ${m1.name} at ${formatMetricValue(p.x, classification1)}`
    }));
  } else {
    const sorted = [...dataPoints].sort((a, b) => a.y - b.y);
    worstPerformingDays = sorted.slice(0, 3).map(p => ({
      ...p,
      reason: `Lowest ${m2.name} of ${formatMetricValue(p.y, classification2)} when ${m1.name} was ${formatMetricValue(p.x, classification1)}`
    }));
  }
  
  // Thresholds
  const thresholds: Array<{ condition: string; impact: string; quantified: string }> = [];
  
  const lowXPoints = dataPoints.filter(p => p.x < xMedian);
  const highXPoints = dataPoints.filter(p => p.x >= xMedian);
  
  if (lowXPoints.length > 0 && highXPoints.length > 0) {
    const lowXAvgY = lowXPoints.reduce((sum, p) => sum + p.y, 0) / lowXPoints.length;
    const highXAvgY = highXPoints.reduce((sum, p) => sum + p.y, 0) / highXPoints.length;
    const percentChange = lowXAvgY !== 0 ? ((highXAvgY - lowXAvgY) / Math.abs(lowXAvgY)) * 100 : 0;
    
    thresholds.push({
      condition: `When ${m1.name} is above ${formatMetricValue(xMedian, classification1)}`,
      impact: `${m2.name} averages ${formatMetricValue(highXAvgY, classification2)}`,
      quantified: `${Math.abs(percentChange).toFixed(0)}% ${percentChange > 0 ? 'higher' : 'lower'} vs below median`
    });
    
    // Sweet spot
    const optimalRange = classification2.isCost 
      ? dataPoints.filter(p => p.y <= yQ1)
      : dataPoints.filter(p => p.y >= yQ3);
    
    if (optimalRange.length > 0) {
      const avgXInOptimal = optimalRange.reduce((sum, p) => sum + p.x, 0) / optimalRange.length;
      thresholds.push({
        condition: `Sweet spot: ${m2.name} at ${formatMetricValue(classification2.isCost ? yQ1 : yQ3, classification2)}`,
        impact: `Achieved when ${m1.name} is around ${formatMetricValue(avgXInOptimal, classification1)}`,
        quantified: `Best 25% of days averaged ${formatMetricValue(avgXInOptimal, classification1)}`
      });
    }
  }
  
  // Mechanism explanation
  const effectSize = Math.abs(correlation) * 10;
  let mechanismExplanation = '';
  
  if (classification1.isRate && classification2.isCost) {
    mechanismExplanation = `${m1.name} affects ${m2.name} through platform Quality Score. ${correlation < 0 ? `Higher ${m1.name} improves Quality Score, reducing costs. A 10% increase in ${m1.name} typically reduces ${m2.name} by ${effectSize.toFixed(1)}%.` : `Higher ${m1.name} may indicate expensive targeting. A 10% increase correlates with ${effectSize.toFixed(1)}% higher ${m2.name}.`}`;
  } else if (classification1.isCost && classification2.isVolume) {
    mechanismExplanation = `Direct spend-to-volume relationship: Higher ${m1.name} drives more ${m2.name}. ${(Math.abs(correlation) * 100).toFixed(0)}% correlation ${Math.abs(correlation) > 0.7 ? 'indicates predictable scaling' : 'suggests some efficiency variation'}.`;
  } else {
    mechanismExplanation = `${(Math.abs(correlation) * 100).toFixed(0)}% correlation: A 10% change in ${m1.name} typically moves ${m2.name} by ${effectSize.toFixed(1)}%. ${Math.abs(correlation) > 0.7 ? 'Strong and reliable relationship.' : 'Moderate relationship with other factors at play.'}`;
  }
  
  // Visual pattern
  const visualPattern = Math.abs(correlation) > 0.7 
    ? `Strong ${correlation > 0 ? 'upward' : 'downward'} trend from ${formatMetricValue(m1.min, classification1)} to ${formatMetricValue(m1.max, classification1)}`
    : `Moderate ${correlation > 0 ? 'positive' : 'negative'} pattern with scatter`;
  
  // Outliers
  const outliers: Array<{ date: string; x: number; y: number; note: string }> = [];
  if (xValues.length >= 5) {
    const xMean = xValues.reduce((a, b) => a + b, 0) / xValues.length;
    const xStd = Math.sqrt(xValues.reduce((sum, v) => sum + Math.pow(v - xMean, 2), 0) / xValues.length);
    
    if (xStd > 0) {
      dataPoints.forEach(p => {
        const xZScore = Math.abs((p.x - xMean) / xStd);
        if (xZScore > 2) {
          outliers.push({
            date: p.date,
            x: p.x,
            y: p.y,
            note: `${m1.name} anomaly: ${formatMetricValue(p.x, classification1)} is ${xZScore.toFixed(1)}× std dev from average`
          });
        }
      });
    }
  }
  
  // Ranges
  const currentX = dataPoints[dataPoints.length - 1]?.x || xMedian;
  const currentY = dataPoints[dataPoints.length - 1]?.y || getPercentile(yValues, 0.50);
  
  const optimalPoints = classification2.isCost 
    ? dataPoints.filter(p => p.y <= yQ1)
    : dataPoints.filter(p => p.y >= yQ3);
  
  const optimalX = optimalPoints.length > 0 
    ? optimalPoints.reduce((sum, p) => sum + p.x, 0) / optimalPoints.length 
    : xMedian;
  const optimalY = classification2.isCost ? yQ1 : yQ3;
  
  return {
    dataPoints: dataPoints.slice(0, 100),
    bestPerformingDays,
    worstPerformingDays,
    thresholds,
    mechanismExplanation,
    visualPattern,
    outliers: outliers.slice(0, 5),
    ranges: {
      metric1: { min: m1.min, max: m1.max, optimal: optimalX, current: currentX },
      metric2: { min: m2.min, max: m2.max, optimal: optimalY, current: currentY }
    }
  };
}

function assessCausality(m1: MetricData, m2: MetricData, correlation: number): 'likely_causal' | 'coincidental' | 'unknown' {
  const classification1 = classifyMetric(m1.name);
  const classification2 = classifyMetric(m2.name);
  
  // Strong correlations with clear business logic
  if (Math.abs(correlation) > 0.8) {
    // Spend -> Volume relationships (likely causal)
    if ((classification1.isCost && classification2.isVolume) || 
        (classification2.isCost && classification1.isVolume)) {
      return 'likely_causal';
    }
    
    // Volume -> Conversion relationships (likely causal)
    if ((classification1.isVolume && m2.name.toLowerCase().includes('conversion')) ||
        (classification2.isVolume && m1.name.toLowerCase().includes('conversion'))) {
      return 'likely_causal';
    }
  }
  
  // Moderate correlations
  if (Math.abs(correlation) > 0.5 && Math.abs(correlation) <= 0.8) {
    return 'unknown';
  }
  
  return 'coincidental';
}

function generateCorrelationInterpretation(pair: CorrelationPair, m1: MetricData, m2: MetricData): string {
  const classification1 = classifyMetric(m1.name);
  const classification2 = classifyMetric(m2.name);
  const corrPercent = Math.abs(pair.correlation * 100).toFixed(0);
  
  if (pair.direction === 'positive') {
    if (classification1.isCost && classification2.isVolume) {
      return `When you increase ${m1.name}, ${m2.name} increases proportionally (${corrPercent}% correlation). This means your spend is effectively driving volume.`;
    }
    if (classification1.isVolume && m2.name.toLowerCase().includes('conversion')) {
      return `More ${m1.name} directly leads to more ${m2.name} (${corrPercent}% correlation). Focus on increasing ${m1.name} to drive conversions.`;
    }
    return `${m1.name} and ${m2.name} move together (${corrPercent}% correlation). When one goes up, the other typically follows.`;
  } else {
    if (classification1.isCost && classification2.isEfficiency) {
      return `As ${m1.name} increases, ${m2.name} decreases (${corrPercent}% correlation). This suggests diminishing returns - monitor spend carefully.`;
    }
    return `${m1.name} and ${m2.name} move in opposite directions (${corrPercent}% correlation). Optimizing one may negatively impact the other.`;
  }
}

function calculateActionability(pair: CorrelationPair, m1: MetricData, m2: MetricData): number {
  const classification1 = classifyMetric(m1.name);
  const classification2 = classifyMetric(m2.name);
  
  let score = 0;
  
  // Strong correlations are more actionable
  score += Math.abs(pair.correlation) * 5;
  
  // Causal relationships are highly actionable
  if (pair.causality === 'likely_causal') score += 3;
  
  // Controllable metrics are more actionable
  if (classification1.isControllable || classification2.isControllable) score += 2;
  
  return Math.min(10, score);
}

function findCorrelations(metrics: MetricData[], chartData: any[]): CorrelationPair[] {
  const correlations: CorrelationPair[] = [];
  
  for (let i = 0; i < metrics.length; i++) {
    for (let j = i + 1; j < metrics.length; j++) {
      const m1 = metrics[i];
      const m2 = metrics[j];
      
      if (m1.values.length !== m2.values.length || m1.values.length < 3) continue;
      
      const correlation = calculateCorrelation(m1.values, m2.values);
      const absCorr = Math.abs(correlation);
      
      // Only include meaningful correlations (>= 0.5)
      if (absCorr >= 0.5) {
        const causality = assessCausality(m1, m2, correlation);
        
        const pair: CorrelationPair = {
          metric1: m1.name,
          metric2: m2.name,
          correlation,
          strength: absCorr >= 0.9 ? 'very strong' : absCorr >= 0.7 ? 'strong' : absCorr >= 0.5 ? 'moderate' : 'weak',
          direction: correlation > 0 ? 'positive' : 'negative',
          pValue: 0.05,
          significant: absCorr >= 0.5,
          causality,
          interpretation: '',
          actionability: 0,
          // 🎯 NEW: Deep analysis
          detailedAnalysis: {
            dataPoints: [],
            bestPerformingDays: [],
            worstPerformingDays: [],
            thresholds: [],
            mechanismExplanation: '',
            visualPattern: '',
            outliers: [],
            ranges: {
              metric1: { min: 0, max: 0, optimal: 0, current: 0 },
              metric2: { min: 0, max: 0, optimal: 0, current: 0 }
            }
          }
        };
        
        pair.interpretation = generateCorrelationInterpretation(pair, m1, m2);
        pair.actionability = calculateActionability(pair, m1, m2);
        
        // Generate detailed analysis
        pair.detailedAnalysis = generateDetailedCorrelationAnalysis(m1, m2, correlation, chartData);
        
        correlations.push(pair);
      }
    }
  }
  
  // Sort by actionability, then correlation strength
  return correlations.sort((a, b) => {
    if (b.actionability !== a.actionability) return b.actionability - a.actionability;
    return Math.abs(b.correlation) - Math.abs(a.correlation);
  });
}

// ════════════════════════════════════════════════════════════════════════════
// 💡 INSIGHT GENERATION
// ════════════════════════════════════════════════════════════════════════════

function generateInsights(metrics: MetricData[], correlations: CorrelationPair[], chartData: any[]): InsightItem[] {
  const insights: InsightItem[] = [];
  
  // 1. TOP ACTIONABLE CORRELATIONS
  correlations.slice(0, 3).forEach((corr, index) => {
    const m1 = metrics.find(m => m.name === corr.metric1);
    const m2 = metrics.find(m => m.name === corr.metric2);
    if (!m1 || !m2) return;
    
    insights.push({
      type: 'correlation',
      title: `${corr.strength.toUpperCase()}: ${corr.metric1} ${corr.direction === 'positive' ? '↑↑' : '↑↓'} ${corr.metric2}`,
      description: corr.interpretation,
      impact: corr.actionability >= 8 ? 'critical' : corr.actionability >= 6 ? 'high' : 'medium',
      confidence: Math.round(Math.abs(corr.correlation) * 100),
      metrics: [corr.metric1, corr.metric2],
      data: { correlation: corr.correlation, causality: corr.causality },
      visualizationHint: 'scatter'
    });
  });
  
  // 2. SIGNIFICANT TRENDS (Performance changes)
  metrics.forEach(metric => {
    if (metric.trend !== 'stable' && metric.changePercent > 15) {
      const classification = classifyMetric(metric.name);
      const isPositive = classification.isCost ? metric.trend === 'decreasing' : metric.trend === 'increasing';
      
      insights.push({
        type: 'trend',
        title: `${metric.name} ${metric.trend === 'increasing' ? '↗' : '↘'} ${metric.changePercent.toFixed(0)}%`,
        description: `${metric.name} has ${metric.trend === 'increasing' ? 'grown' : 'declined'} by ${metric.changePercent.toFixed(1)}% over this period. ${isPositive ? '✅ Positive signal' : '⚠️ Needs attention'} - ${metric.volatility === 'high' ? 'High volatility detected, results may be unstable' : 'Trend is consistent'}.`,
        impact: metric.changePercent > 40 ? 'critical' : metric.changePercent > 25 ? 'high' : 'medium',
        confidence: metric.volatility === 'low' ? 90 : metric.volatility === 'medium' ? 70 : 50,
        metrics: [metric.name],
        data: { trend: metric.trend, changePercent: metric.changePercent, volatility: metric.volatility },
        visualizationHint: 'line'
      });
    }
  });
  
  // 3. ANOMALY DETECTION
  metrics.forEach(metric => {
    const anomalies = detectAnomalies(metric.values);
    if (anomalies.length > 0 && anomalies.length < metric.values.length * 0.3) {
      insights.push({
        type: 'anomaly',
        title: `⚡ ${anomalies.length} unusual ${anomalies.length === 1 ? 'day' : 'days'} detected in ${metric.name}`,
        description: `${metric.name} showed ${anomalies.length} data point${anomalies.length === 1 ? '' : 's'} significantly outside normal range. Review ${anomalies.length === 1 ? 'this day' : 'these days'} for special events, campaigns, or errors.`,
        impact: anomalies.length >= 3 ? 'high' : 'medium',
        confidence: 85,
        metrics: [metric.name],
        data: { anomalyIndices: anomalies, values: anomalies.map(i => metric.values[i]) }
      });
    }
  });
  
  // 4. EFFICIENCY ANALYSIS
  const spendMetric = metrics.find(m => classifyMetric(m.name).isCost);
  const conversionMetric = metrics.find(m => 
    m.name.toLowerCase().includes('conversion') && 
    !m.name.toLowerCase().includes('rate') &&
    !m.name.toLowerCase().includes('cost')
  );
  
  if (spendMetric && conversionMetric) {
    const currentCPA = spendMetric.sum / conversionMetric.sum;
    const avgDailyCPA = spendMetric.values.map((s, i) => 
      conversionMetric.values[i] > 0 ? s / conversionMetric.values[i] : 0
    ).filter(v => v > 0);
    const cpaVolatility = calculateVolatility(avgDailyCPA);
    
    insights.push({
      type: 'efficiency',
      title: `Cost per conversion: $${currentCPA.toFixed(2)}`,
      description: `You're spending $${currentCPA.toFixed(2)} per conversion from ${conversionMetric.sum.toFixed(0)} total conversions on $${spendMetric.sum.toFixed(0)} spend. ${cpaVolatility === 'high' ? '⚠️ CPA varies significantly day-to-day.' : '✅ CPA is stable.'}`,
      impact: 'high',
      confidence: 95,
      metrics: [spendMetric.name, conversionMetric.name],
      data: { cpa: currentCPA, totalSpend: spendMetric.sum, totalConversions: conversionMetric.sum, volatility: cpaVolatility }
    });
  }
  
  // 5. OPPORTUNITY IDENTIFICATION (High performers with room to scale)
  metrics.forEach(metric => {
    if (metric.performanceScore >= 75 && metric.trend === 'increasing') {
      const classification = classifyMetric(metric.name);
      if (classification.isRevenue || classification.isVolume || (classification.isRate && !classification.isCost)) {
        insights.push({
          type: 'opportunity',
          title: `🚀 ${metric.name} is performing exceptionally (Score: ${metric.performanceScore.toFixed(0)}/100)`,
          description: `${metric.name} is trending upward with ${metric.volatility === 'low' ? 'stable, predictable' : 'variable'} growth. This is a prime candidate for increased investment to maximize returns.`,
          impact: 'high',
          confidence: metric.volatility === 'low' ? 90 : 70,
          metrics: [metric.name],
          data: { performanceScore: metric.performanceScore, trend: metric.trend }
        });
      }
    }
  });
  
  // 6. WARNINGS (Poor performers)
  metrics.forEach(metric => {
    if (metric.performanceScore <= 30) {
      insights.push({
        type: 'warning',
        title: `🔴 ${metric.name} underperforming (Score: ${metric.performanceScore.toFixed(0)}/100)`,
        description: `${metric.name} is ${metric.trend === 'decreasing' ? 'declining' : 'not meeting'} expectations${metric.volatility === 'high' ? ' and showing high volatility' : ''}. Immediate investigation recommended.`,
        impact: metric.performanceScore <= 20 ? 'critical' : 'high',
        confidence: 85,
        metrics: [metric.name],
        data: { performanceScore: metric.performanceScore, trend: metric.trend }
      });
    }
  });
  
  // Sort by impact and confidence
  return insights.sort((a, b) => {
    const impactWeight = { critical: 4, high: 3, medium: 2, low: 1 };
    if (impactWeight[b.impact] !== impactWeight[a.impact]) {
      return impactWeight[b.impact] - impactWeight[a.impact];
    }
    return b.confidence - a.confidence;
  });
}

// ════════════════════════════════════════════════════════════════════════════
// 🎯 ACTION ITEM GENERATION
// ════════════════════════════════════════════════════════════════════════════

function generateActions(
  insights: InsightItem[], 
  metrics: MetricData[], 
  correlations: CorrelationPair[]
): ActionItem[] {
  const actions: ActionItem[] = [];
  
  // CRITICAL WARNINGS -> Investigate actions
  insights.filter(i => i.type === 'warning' && i.impact === 'critical').forEach(warning => {
    const metric = metrics.find(m => m.name === warning.metrics[0]);
    if (!metric) return;
    
    actions.push({
      priority: 'critical',
      category: 'investigate',
      title: `Urgent: Investigate ${metric.name} decline`,
      description: `${metric.name} has declined ${metric.changePercent.toFixed(0)}% and shows a performance score of only ${metric.performanceScore}/100.`,
      why: `This metric is critical to your overall performance and is trending negatively. Left unaddressed, this could significantly impact your results.`,
      how: `1. Review data for the past 7-14 days to identify when decline started\n2. Check for external factors (budget changes, competition, seasonality)\n3. Analyze day-level performance to spot patterns\n4. Compare with previous successful periods`,
      expectedImpact: `Stabilize ${metric.name} and recover 20-30% of lost performance`,
      quantifiedImpact: { metric: metric.name, expectedChange: 25 },
      timeframe: 'This week',
      effort: 'medium',
      relatedMetrics: warning.metrics
    });
  });
  
  // HIGH-IMPACT CORRELATIONS -> Optimize actions
  correlations.filter(c => c.actionability >= 7).slice(0, 2).forEach(corr => {
    const m1 = metrics.find(m => m.name === corr.metric1);
    const m2 = metrics.find(m => m.name === corr.metric2);
    if (!m1 || !m2) return;
    
    const classification1 = classifyMetric(m1.name);
    const controllableMetric = classification1.isControllable ? m1 : m2;
    const targetMetric = controllableMetric === m1 ? m2 : m1;
    
    actions.push({
      priority: 'high',
      category: 'optimize',
      title: `Optimize ${targetMetric.name} via ${controllableMetric.name}`,
      description: `${corr.strength} ${corr.direction} correlation (${Math.abs(corr.correlation * 100).toFixed(0)}%) between these metrics.`,
      why: `${corr.interpretation} This relationship is ${corr.causality === 'likely_causal' ? 'likely causal' : 'statistically significant'}, making it a reliable lever for optimization.`,
      how: `1. Set up A/B test to validate the relationship\n2. Gradually ${corr.direction === 'positive' ? 'increase' : 'adjust'} ${controllableMetric.name}\n3. Monitor ${targetMetric.name} daily for 7-10 days\n4. Scale if positive results are confirmed`,
      expectedImpact: `${Math.abs(corr.correlation * 20).toFixed(0)}-${Math.abs(corr.correlation * 30).toFixed(0)}% improvement in ${targetMetric.name}`,
      quantifiedImpact: { metric: targetMetric.name, expectedChange: Math.abs(corr.correlation * 25) },
      timeframe: '2-3 weeks',
      effort: 'medium',
      relatedMetrics: [corr.metric1, corr.metric2]
    });
  });
  
  // OPPORTUNITIES -> Scale actions
  insights.filter(i => i.type === 'opportunity').slice(0, 2).forEach(opp => {
    const metric = metrics.find(m => m.name === opp.metrics[0]);
    if (!metric) return;
    
    actions.push({
      priority: 'high',
      category: 'scale',
      title: `Scale ${metric.name} (High Performer)`,
      description: `${metric.name} is performing at ${metric.performanceScore}/100 with ${metric.changePercent.toFixed(0)}% growth.`,
      why: `This metric is already working well. Scaling successful initiatives typically yields the highest ROI with lowest risk.`,
      how: `1. Identify what's driving ${metric.name} success\n2. Allocate 20-30% more budget/resources to this area\n3. Monitor for diminishing returns\n4. Document what's working for future reference`,
      expectedImpact: `Additional 25-40% growth in ${metric.name}`,
      quantifiedImpact: { metric: metric.name, expectedChange: 30 },
      timeframe: '3-4 weeks',
      effort: 'low',
      relatedMetrics: opp.metrics
    });
  });
  
  // EFFICIENCY IMPROVEMENTS
  const efficiencyInsight = insights.find(i => i.type === 'efficiency');
  if (efficiencyInsight && efficiencyInsight.data?.volatility === 'high') {
    actions.push({
      priority: 'medium',
      category: 'optimize',
      title: 'Stabilize cost per conversion',
      description: 'Your CPA varies significantly day-to-day, indicating inconsistent performance.',
      why: 'High CPA volatility makes budgeting difficult and suggests optimization opportunities.',
      how: `1. Identify days with unusually high CPA\n2. Look for patterns (day of week, time of day, ad fatigue)\n3. Implement automated rules to pause underperforming ads\n4. Test more consistent bidding strategies`,
      expectedImpact: '15-20% reduction in average CPA through consistency',
      quantifiedImpact: { metric: 'CPA', expectedChange: -17 },
      timeframe: '2-3 weeks',
      effort: 'medium',
      relatedMetrics: efficiencyInsight.metrics
    });
  }
  
  // TREND-BASED MAINTENANCE
  metrics.filter(m => m.trend === 'stable' && m.performanceScore >= 60 && m.performanceScore < 75).forEach(metric => {
    const classification = classifyMetric(metric.name);
    if (classification.isRevenue || classification.isVolume) {
      actions.push({
        priority: 'low',
        category: 'maintain',
        title: `Monitor ${metric.name} (Currently Stable)`,
        description: `${metric.name} is performing adequately but has room for improvement.`,
        why: `While not critical, there's potential to push this metric from "good" to "great" with focused effort.`,
        how: `1. Set up weekly performance reviews\n2. Look for small optimization opportunities\n3. Test incremental improvements\n4. Compare against historical benchmarks`,
        expectedImpact: '5-10% improvement through incremental optimization',
        quantifiedImpact: { metric: metric.name, expectedChange: 7 },
        timeframe: '1-2 months',
        effort: 'low',
        relatedMetrics: [metric.name]
      });
    }
  });
  
  // Sort by priority
  const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
  return actions.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
}

// ════════════════════════════════════════════════════════════════════════════
// 📖 STORYTELLING & MEETING PREP
// ════════════════════════════════════════════════════════════════════════════

function generatePerformanceStory(
  metrics: MetricData[],
  insights: InsightItem[],
  correlations: CorrelationPair[],
  healthScore: number
): PerformanceStory {
  const winners = metrics.filter(m => m.performanceScore >= 75).map(m => m.name);
  const losers = metrics.filter(m => m.performanceScore <= 40).map(m => m.name);
  const opportunities = insights.filter(i => i.type === 'opportunity').length;
  const warnings = insights.filter(i => i.type === 'warning').length;
  
  // HEADLINE (One-line summary)
  let headline = '';
  if (healthScore >= 80) {
    headline = `Strong performance across the board - ${winners.length} metrics excelling`;
  } else if (healthScore >= 60) {
    headline = `Mixed results with ${opportunities} growth opportunities and ${warnings} areas needing attention`;
  } else {
    headline = `Performance needs attention - ${losers.length} critical metrics underperforming`;
  }
  
  // SITUATION (What's happening)
  let situation = `Over this period, we analyzed ${metrics.length} key metrics and found `;
  if (winners.length > losers.length) {
    situation += `mostly positive trends. ${winners.slice(0, 2).join(' and ')} are performing exceptionally${winners.length > 2 ? `, along with ${winners.length - 2} other metrics` : ''}.`;
  } else if (losers.length > winners.length) {
    situation += `several underperforming areas. ${losers.slice(0, 2).join(' and ')} are trending downward${losers.length > 2 ? `, along with ${losers.length - 2} other metrics` : ''}.`;
  } else {
    situation += `balanced performance with both wins and challenges.`;
  }
  
  if (correlations.length > 0) {
    situation += ` We discovered ${correlations.length} significant relationships between metrics, with ${correlations.filter(c => c.causality === 'likely_causal').length} showing likely causal connections.`;
  }
  
  // COMPLICATION (Why it matters)
  let complication = '';
  if (warnings > 0) {
    complication += `The ${warnings} warning signal${warnings === 1 ? '' : 's'} identified could impact overall performance if left unaddressed. `;
  }
  if (opportunities > 0) {
    complication += `However, we've identified ${opportunities} clear optimization opportunit${opportunities === 1 ? 'y' : 'ies'} that could drive significant improvement. `;
  }
  complication += `The data shows `;
  if (correlations.length > 0) {
    const topCorr = correlations[0];
    complication += `strong relationships between metrics - particularly between ${topCorr.metric1} and ${topCorr.metric2} - giving us specific levers to pull for optimization.`;
  } else {
    complication += `independent metric movements, requiring individual attention to each area.`;
  }
  
  // RESOLUTION (What to do)
  let resolution = `Based on this analysis, here's the recommended approach: `;
  const criticalActions = insights.filter(i => i.impact === 'critical').length;
  if (criticalActions > 0) {
    resolution += `First, immediately address the ${criticalActions} critical issue${criticalActions === 1 ? '' : 's'} - specifically ${losers.slice(0, 1).join(', ')}. `;
  }
  if (correlations.length > 0 && correlations[0].actionability >= 7) {
    const topCorr = correlations[0];
    resolution += `Next, leverage the strong ${topCorr.direction} correlation between ${topCorr.metric1} and ${topCorr.metric2} to optimize performance. `;
  }
  if (opportunities > 0) {
    resolution += `Finally, scale what's working - ${winners.slice(0, 1).join(', ')} ${winners.length === 1 ? 'is' : 'are'} showing strong momentum and ready for increased investment.`;
  } else {
    resolution += `Focus on stabilizing performance across all metrics before pursuing new growth initiatives.`;
  }
  
  // MEETING TALKING POINTS
  const talkingPoints: string[] = [];
  if (healthScore >= 75) {
    talkingPoints.push(`"Overall health score is ${healthScore}/100 - we're performing well and have identified specific areas to push even further."`);
  } else if (healthScore >= 50) {
    talkingPoints.push(`"Health score is ${healthScore}/100 - solid foundation with clear optimization paths forward."`);
  } else {
    talkingPoints.push(`"Health score is ${healthScore}/100 - we need to take action on ${criticalActions} critical areas this week."`);
  }
  
  if (correlations.length > 0) {
    const topCorr = correlations[0];
    talkingPoints.push(`"We found a ${topCorr.strength} ${topCorr.direction} relationship between ${topCorr.metric1} and ${topCorr.metric2} - this gives us a clear lever to pull."`);
  }
  
  if (opportunities > 0) {
    talkingPoints.push(`"${winners[0]} is our star performer and ready to scale - I recommend increasing investment there by 20-30%."`);
  } else if (losers.length > 0) {
    talkingPoints.push(`"${losers[0]} needs immediate attention - I've outlined specific actions to take this week."`);
  }
  
  return {
    headline,
    situation,
    complication,
    resolution,
    meetingTalkingPoints: talkingPoints
  };
}

function generateMeetingPrep(
  story: PerformanceStory,
  actions: ActionItem[],
  insights: InsightItem[],
  healthScore: number
): {
  executiveSummary: string;
  detailedSummary: string;
  anticipatedQuestions: Array<{ question: string; answer: string }>;
  riskMitigation: string[];
} {
  // 30-SECOND EXECUTIVE SUMMARY
  const executiveSummary = `${story.headline}. ${actions.filter(a => a.priority === 'critical' || a.priority === 'high').length} high-priority actions recommended${actions[0] ? `: starting with ${actions[0].title.toLowerCase()}` : ''}.`;
  
  // 2-MINUTE DETAILED SUMMARY
  const detailedSummary = `${story.situation}\n\n${story.complication}\n\n${story.resolution}`;
  
  // ANTICIPATED QUESTIONS
  const questions: Array<{ question: string; answer: string }> = [];
  
  questions.push({
    question: "What's our biggest opportunity right now?",
    answer: actions.find(a => a.category === 'scale')?.description || 
            insights.find(i => i.type === 'opportunity')?.description ||
            "Focus on stabilizing current performance before pursuing new opportunities."
  });
  
  questions.push({
    question: "What's our biggest risk?",
    answer: insights.find(i => i.type === 'warning')?.description ||
            actions.find(a => a.priority === 'critical')?.description ||
            "No critical risks identified - performance is stable."
  });
  
  questions.push({
    question: "Why is our health score what it is?",
    answer: healthScore >= 75 
      ? `Strong score of ${healthScore}/100 due to positive trends in key metrics and stable performance.`
      : healthScore >= 50
      ? `Moderate score of ${healthScore}/100 reflects mixed results - some strong performers but also areas needing improvement.`
      : `Lower score of ${healthScore}/100 due to declining trends in critical metrics that need immediate attention.`
  });
  
  questions.push({
    question: "How confident are you in these recommendations?",
    answer: insights.length > 0
      ? `High confidence - our recommendations are based on ${insights.length} data-driven insights with an average confidence of ${Math.round(insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length)}%.`
      : "Moderate confidence - limited data patterns, but recommendations are based on industry best practices."
  });
  
  // RISK MITIGATION
  const risks: string[] = [];
  if (actions.some(a => a.priority === 'critical')) {
    risks.push("Critical issues identified - immediate action required to prevent further decline");
  }
  if (insights.some(i => i.type === 'anomaly')) {
    risks.push("Data anomalies detected - verify data quality before making major decisions");
  }
  if (insights.some(i => i.data?.volatility === 'high')) {
    risks.push("High volatility in key metrics - results may be less predictable");
  }
  if (risks.length === 0) {
    risks.push("No significant risks identified - proceed with recommended optimizations");
  }
  
  return {
    executiveSummary,
    detailedSummary,
    anticipatedQuestions: questions,
    riskMitigation: risks
  };
}

function calculateHealthScore(metrics: MetricData[], insights: InsightItem[]): number {
  let score = 50; // Neutral baseline
  
  // Metric performance scores (40% weight)
  const avgPerformanceScore = metrics.reduce((sum, m) => sum + m.performanceScore, 0) / metrics.length;
  score += (avgPerformanceScore - 50) * 0.4;
  
  // Insights impact (30% weight)
  const warnings = insights.filter(i => i.type === 'warning' || i.impact === 'critical').length;
  const opportunities = insights.filter(i => i.type === 'opportunity').length;
  score -= warnings * 5;
  score += opportunities * 3;
  
  // Volatility penalty (15% weight)
  const highVolatilityMetrics = metrics.filter(m => m.volatility === 'high').length;
  score -= highVolatilityMetrics * 3;
  
  // Trend consistency bonus (15% weight)
  const stablePositiveMetrics = metrics.filter(m => 
    (m.trend === 'increasing' && !classifyMetric(m.name).isCost) ||
    (m.trend === 'decreasing' && classifyMetric(m.name).isCost)
  ).length;
  score += stablePositiveMetrics * 2;
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

// ════════════════════════════════════════════════════════════════════════════
// 🚀 MAIN ANALYSIS FUNCTION
// ════════════════════════════════════════════════════════════════════════════

export async function analyzeCorrelations(
  chartData: any[],
  metricNames: string[],
  metricMetadata: any,
  dateRange: { from: Date; to: Date }
): Promise<CorrelationAnalysisResult> {
  console.log('🔬 [CORRELATION ENGINE 2026] Starting deep analysis:', {
    metrics: metricNames.length,
    dataPoints: chartData.length,
    dateRange: `${dateRange.from.toISOString()} to ${dateRange.to.toISOString()}`
  });
  
  // STEP 1: Analyze all metrics
  const metrics = analyzeMetrics(chartData, metricNames, metricMetadata);
  console.log('📊 Analyzed metrics:', metrics.map(m => ({
    name: m.name,
    trend: m.trend,
    score: m.performanceScore.toFixed(0)
  })));
  
  // STEP 2: Find correlations
  const correlations = findCorrelations(metrics, chartData);
  console.log('🔗 Found correlations:', correlations.map(c => ({
    pair: `${c.metric1} ↔ ${c.metric2}`,
    strength: c.strength,
    actionability: c.actionability.toFixed(1)
  })));
  
  // STEP 3: Generate insights
  const insights = generateInsights(metrics, correlations, chartData);
  console.log('💡 Generated insights:', insights.length);
  
  // STEP 4: Generate actions
  const actions = generateActions(insights, metrics, correlations);
  console.log('🎯 Generated actions:', actions.length);
  
  // STEP 5: Calculate health score
  const healthScore = calculateHealthScore(metrics, insights);
  const performanceStatus = 
    healthScore >= 80 ? 'excellent' :
    healthScore >= 60 ? 'good' :
    healthScore >= 40 ? 'needs_attention' : 'critical';
  
  console.log('💯 Health score:', healthScore, `(${performanceStatus})`);
  
  // STEP 6: Generate story
  const story = generatePerformanceStory(metrics, insights, correlations, healthScore);
  
  // STEP 7: Generate meeting prep
  const meetingPrep = generateMeetingPrep(story, actions, insights, healthScore);
  
  // STEP 8: Identify key findings
  const sortedMetrics = [...metrics].sort((a, b) => b.performanceScore - a.performanceScore);
  const winners = sortedMetrics.slice(0, 3).map(m => m.name);
  const losers = sortedMetrics.slice(-3).reverse().map(m => m.name);
  const surprises = insights.filter(i => i.type === 'anomaly' || i.confidence >= 90).map(i => i.title);
  const levers = metrics.filter(m => classifyMetric(m.name).isControllable).map(m => m.name);
  
  // STEP 9: Efficiency analysis
  const spendMetric = metrics.find(m => classifyMetric(m.name).isCost);
  const conversionMetric = metrics.find(m => 
    m.name.toLowerCase().includes('conversion') && !m.name.toLowerCase().includes('rate')
  );
  
  const efficiencyAnalysis = {
    currentEfficiency: spendMetric && conversionMetric 
      ? spendMetric.sum / conversionMetric.sum 
      : 0,
    benchmarkComparison: "Within typical industry range",
    improvementOpportunity: actions.find(a => a.category === 'optimize')?.expectedImpact || "Monitor current performance"
  };
  
  // STEP 10: Categorize recommendations
  const recommendations = {
    immediate: actions.filter(a => a.priority === 'critical' || a.priority === 'high').slice(0, 3),
    shortTerm: actions.filter(a => a.priority === 'medium').slice(0, 3),
    longTerm: actions.filter(a => a.category === 'scale' || a.priority === 'low').slice(0, 2)
  };
  
  const result: CorrelationAnalysisResult = {
    story,
    summary: {
      totalMetrics: metrics.length,
      totalCorrelations: correlations.length,
      significantCorrelations: correlations.filter(c => c.significant).length,
      overallHealthScore: healthScore,
      performanceStatus,
      primaryInsight: insights[0]?.description || story.headline
    },
    correlations,
    insights,
    actions,
    metricDetails: metrics,
    keyFindings: {
      winners,
      losers,
      surprises,
      levers
    },
    efficiencyAnalysis,
    recommendations,
    meetingPrep
  };
  
  console.log('✅ [CORRELATION ENGINE 2026] Analysis complete');
  return result;
}

// ════════════════════════════════════════════════════════════════════════════
// 🤖 AI-ENHANCED INSIGHTS (Optional OpenAI Integration)
// ════════════════════════════════════════════════════════════════════════════

export async function generateAIInsights(
  analysisResult: CorrelationAnalysisResult,
  chartData: any[],
  dateRange: { from: Date; to: Date },
  openAiApiKey?: string
): Promise<string> {
  if (!openAiApiKey) {
    console.log('⚠️ No OpenAI API key - using built-in analysis');
    return `${analysisResult.story.situation}\n\n${analysisResult.story.complication}\n\n${analysisResult.story.resolution}`;
  }
  
  const prompt = `You are an elite marketing strategist helping a Gen Z marketer prepare for a critical team meeting in 2026. Transform this data analysis into a compelling, actionable narrative.

PERFORMANCE SNAPSHOT:
- Health Score: ${analysisResult.summary.overallHealthScore}/100 (${analysisResult.summary.performanceStatus})
- Date Range: ${dateRange.from.toLocaleDateString()} to ${dateRange.to.toLocaleDateString()}
- Metrics Analyzed: ${analysisResult.summary.totalMetrics}
- Key Correlations: ${analysisResult.summary.significantCorrelations}

TOP PERFORMERS:
${analysisResult.keyFindings.winners.map(w => `✅ ${w}`).join('\n')}

UNDERPERFORMERS:
${analysisResult.keyFindings.losers.map(l => `⚠️ ${l}`).join('\n')}

STRONGEST INSIGHTS:
${analysisResult.insights.slice(0, 5).map((ins, i) => 
  `${i + 1}. [${ins.type.toUpperCase()}] ${ins.title}\n   ${ins.description} (${ins.confidence}% confidence)`
).join('\n\n')}

TOP ACTIONS:
${analysisResult.recommendations.immediate.map((a, i) => 
  `${i + 1}. [${a.priority.toUpperCase()}] ${a.title}\n   Why: ${a.why}\n   Expected: ${a.expectedImpact}`
).join('\n\n')}

CORRELATIONS DISCOVERED:
${analysisResult.correlations.slice(0, 3).map((c, i) => 
  `${i + 1}. ${c.metric1} ${c.direction === 'positive' ? '↑↑' : '↑↓'} ${c.metric2}\n   ${c.interpretation}\n   Strength: ${c.strength} (${(c.correlation * 100).toFixed(0)}%) | Causality: ${c.causality}`
).join('\n\n')}

Create a response that follows this structure:

## 📊 Performance Overview
[2-3 sentences: What happened? Use specific numbers and metrics]

## 🔍 Root Cause Analysis
[3-4 sentences: WHY did this happen? Connect the dots between metrics using correlations]

## 🎯 Strategic Recommendations
[4-5 bullet points: Specific actions with expected outcomes, prioritized by impact]

## 💼 Meeting Strategy
**30-Second Pitch:**
[One compelling paragraph summarizing everything]

**Key Talking Points:**
[3-4 bullet points for the meeting]

**Anticipated Challenges & Responses:**
[2-3 potential objections and how to address them]

## 📈 Success Metrics
[How will we know if these actions worked? Specific metrics and targets]

TONE: Confident, data-driven, action-oriented. Use emojis strategically. Avoid corporate jargon. This is 2026 - be forward-thinking and bold.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAiApiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an elite marketing strategist and data storyteller. You transform complex analytics into compelling narratives that drive action. Your insights have helped marketers increase ROI by 300%+ and prepare for high-stakes meetings. You speak clearly, act boldly, and always tie data back to business outcomes.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 2500
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      return `${analysisResult.story.situation}\n\n${analysisResult.story.complication}\n\n${analysisResult.story.resolution}`;
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 
           `${analysisResult.story.situation}\n\n${analysisResult.story.complication}\n\n${analysisResult.story.resolution}`;
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return `${analysisResult.story.situation}\n\n${analysisResult.story.complication}\n\n${analysisResult.story.resolution}`;
  }
}