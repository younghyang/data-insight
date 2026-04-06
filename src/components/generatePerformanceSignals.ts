import { PerformanceSignal } from './PerformanceSignals';

export function generatePerformanceSignals(
  chartData: any[],
  selectedMetrics: string[],
  metricMetadata?: Record<string, any>
): { signals: PerformanceSignal[], summary: string, patterns: string[], primaryInsight?: PerformanceSignal } {
  const signals: PerformanceSignal[] = [];
  const patterns: string[] = [];
  
  let overallTrendUp = 0;
  let overallTrendDown = 0;
  let primaryInsight: PerformanceSignal | undefined;

  // Analyze each metric
  selectedMetrics.forEach((metric, index) => {
    const values = chartData.map(d => parseFloat(d[metric])).filter(v => !isNaN(v));
    
    if (values.length < 3) return;

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    const percentChange = ((avgSecond - avgFirst) / avgFirst) * 100;
    const trend = Math.abs(percentChange);

    // Track overall trends for summary
    if (percentChange > 10) overallTrendUp++;
    if (percentChange < -10) overallTrendDown++;

    // 🎯 DETECTION 1: Trend Inflections (significant directional changes)
    if (trend > 10) {
      const direction = percentChange > 0 ? 'up' : 'down';
      const strength = trend > 50 ? 'significantly' : trend > 30 ? 'notably' : 'moderately';
      
      // Generate explanation factors
      const factors: string[] = [];
      const interpretation = percentChange > 0 
        ? `Performance improved ${strength} during the second half, suggesting successful optimization or favorable market conditions.`
        : `Performance declined during the second half, indicating potential fatigue, increased competition, or reduced market demand.`;

      // Try to find correlated metrics for causal relationships
      selectedMetrics.forEach(otherMetric => {
        if (otherMetric === metric) return;
        const otherValues = chartData.map(d => parseFloat(d[otherMetric])).filter(v => !isNaN(v));
        if (otherValues.length < 3) return;
        
        const otherFirstHalf = otherValues.slice(0, Math.floor(otherValues.length / 2));
        const otherSecondHalf = otherValues.slice(Math.floor(otherValues.length / 2));
        const otherAvgFirst = otherFirstHalf.reduce((a, b) => a + b, 0) / otherFirstHalf.length;
        const otherAvgSecond = otherSecondHalf.reduce((a, b) => a + b, 0) / otherSecondHalf.length;
        const otherPercentChange = ((otherAvgSecond - otherAvgFirst) / otherAvgFirst) * 100;
        
        if (Math.abs(otherPercentChange) > 5) {
          const otherDir = otherPercentChange > 0 ? 'rose' : 'declined';
          factors.push(`${otherMetric} ${otherDir} ${Math.abs(otherPercentChange).toFixed(0)}%`);
        }
      });

      const trendSignal: PerformanceSignal = {
        id: `trend-${metric}-${index}`,
        title: direction === 'up' ? `${metric} Momentum` : `Declining ${metric}`,
        metric: metric,
        change: {
          value: Math.round(percentChange),
          direction: direction,
          period: 'Second half of period'
        },
        context: direction === 'up'
          ? `${metric === 'CTR' ? 'Click activity' : metric} surged ${strength}, sustaining growth from the early part of the period.`
          : `Substantial ${metric.toLowerCase()} decline in the second half signaled reduced campaign visibility.`,
        type: 'trend',
        explanation: factors.length > 0 ? {
          factors: factors.slice(0, 3),
          interpretation
        } : undefined,
        isPrimary: !primaryInsight && trend > 30 // First large trend is primary
      };

      if (trendSignal.isPrimary) primaryInsight = trendSignal;
      signals.push(trendSignal);
    }

    // 🎯 DETECTION 2: Anomaly Spikes (significant deviations)
    const max = Math.max(...values);
    const min = Math.min(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const maxIndex = values.indexOf(max);
    const minIndex = values.indexOf(min);
    const maxVolatility = (max - avg) / avg * 100;
    const minVolatility = (avg - min) / avg * 100;

    if (maxVolatility > 50) {
      const dateOfSpike = chartData[maxIndex]?.date || chartData[maxIndex]?.name || 'the period';
      
      signals.push({
        id: `spike-${metric}-${index}`,
        title: `Traffic Surge`,
        metric: metric,
        change: {
          value: Math.round(maxVolatility),
          direction: 'up',
          period: formatDate(dateOfSpike)
        },
        context: `Sharp increase in ${metric.toLowerCase()} on ${formatDate(dateOfSpike)} suggests a major campaign promotion or external referral.`,
        type: 'anomaly',
        explanation: {
          factors: [
            `Peak value was ${formatValue(max, metric, metricMetadata)}`,
            `${maxVolatility.toFixed(0)}% above period average`,
            'Isolated spike pattern suggests event-driven change'
          ],
          interpretation: 'This spike represents a significant one-time event or campaign impact rather than sustained trend growth.'
        }
      });
    }

    // 🎯 DETECTION 3: Performance Drops (negative anomalies)
    if (minVolatility > 40) {
      const dateOfDrop = chartData[minIndex]?.date || chartData[minIndex]?.name || 'the period';
      
      signals.push({
        id: `drop-${metric}-${index}`,
        title: `Performance Drop`,
        metric: metric,
        change: {
          value: -Math.round(minVolatility),
          direction: 'down',
          period: formatDate(dateOfDrop)
        },
        context: `Significant ${metric.toLowerCase()} drop on ${formatDate(dateOfDrop)} indicates potential technical issue or market disruption.`,
        type: 'anomaly',
        explanation: {
          factors: [
            `Lowest value was ${formatValue(min, metric, metricMetadata)}`,
            `${minVolatility.toFixed(0)}% below period average`,
            'Sudden drop suggests external factor or system issue'
          ],
          interpretation: 'This performance dip warrants investigation for technical problems, budget pauses, or competitive pressure.'
        }
      });
    }

    // 🎯 DETECTION 4: Recurring Patterns (sustained momentum)
    const last3 = values.slice(-3);
    const isIncreasing = last3.every((val, i, arr) => i === 0 || val >= arr[i - 1] * 0.95);
    const isDecreasing = last3.every((val, i, arr) => i === 0 || val <= arr[i - 1] * 1.05);

    if (isIncreasing && percentChange > 5) {
      signals.push({
        id: `momentum-${metric}-${index}`,
        title: `${metric} Momentum`,
        metric: metric,
        change: {
          value: Math.round(percentChange),
          direction: 'up',
          period: 'last 3 periods'
        },
        context: `Consistent upward trajectory indicates sustained positive performance.`,
        type: 'pattern'
      });

      // Add to patterns
      patterns.push(`${metric} shows sustained upward momentum over recent periods, indicating stable growth conditions.`);
    } else if (isDecreasing && percentChange < -5) {
      patterns.push(`${metric} declining consistently, suggesting structural performance issues requiring investigation.`);
    }
  });

  // 🎯 DETECTION 5: Efficiency Shifts (cross-metric divergence)
  if (selectedMetrics.length >= 2) {
    const metric1 = selectedMetrics[0];
    const metric2 = selectedMetrics[1];
    
    const values1 = chartData.map(d => parseFloat(d[metric1])).filter(v => !isNaN(v));
    const values2 = chartData.map(d => parseFloat(d[metric2])).filter(v => !isNaN(v));

    if (values1.length > 0 && values2.length > 0) {
      const change1 = ((values1[values1.length - 1] - values1[0]) / values1[0]) * 100;
      const change2 = ((values2[values2.length - 1] - values2[0]) / values2[0]) * 100;

      // Detect efficiency shifts
      if (Math.abs(change1 - change2) > 20) {
        const faster = Math.abs(change1) > Math.abs(change2) ? metric1 : metric2;
        const slower = faster === metric1 ? metric2 : metric1;
        const fasterChange = faster === metric1 ? change1 : change2;
        
        signals.push({
          id: `efficiency-${metric1}-${metric2}`,
          title: `Declining Reach`,
          metric: slower,
          change: {
            value: Math.round(Math.min(change1, change2)),
            direction: Math.min(change1, change2) < 0 ? 'down' : 'up',
            period: 'Second half of period'
          },
          context: `Substantial ${slower.toLowerCase()} decline in the second half signaled reduced campaign visibility.`,
          type: 'efficiency',
          explanation: {
            factors: [
              `${faster} changed ${Math.abs(change1).toFixed(0)}%`,
              `${slower} changed ${Math.abs(change2).toFixed(0)}%`,
              'Divergence suggests changing audience behavior'
            ],
            interpretation: `The widening gap between ${faster} and ${slower} suggests improved targeting, creative performance, or audience quality shifts.`
          }
        });
      }

      // 🎯 DETECTION 6: Recurring Patterns (cyclic behavior)
      if (values1.length > 7) {
        const peaks = findPeaks(values1);
        if (peaks.length >= 2) {
          const intervals = [];
          for (let i = 1; i < peaks.length; i++) {
            intervals.push(peaks[i] - peaks[i-1]);
          }
          const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
          
          if (avgInterval > 0 && avgInterval < values1.length / 2) {
            patterns.push(`Click spikes every ${Math.round(avgInterval)}-${Math.round(avgInterval) + 2} days — Recurring traffic surges observed every ${Math.round(avgInterval)}-${Math.round(avgInterval) + 2} days, likely linked to campaign refresh cycles.`);
          }
        }
      }
    }
  }

  // Generate executive summary
  const summary = generateExecutiveSummary(selectedMetrics, overallTrendUp, overallTrendDown, signals);

  // Return signals grouped by importance, top 2 patterns
  return {
    signals: signals.filter(s => !s.isPrimary).slice(0, 5), // Non-primary signals for Key Signals section
    primaryInsight, // Largest card
    summary,
    patterns: patterns.slice(0, 2)
  };
}

function generateExecutiveSummary(
  metrics: string[], 
  trendsUp: number, 
  trendsDown: number,
  signals: PerformanceSignal[]
): string {
  if (signals.length === 0) {
    return 'Insufficient data to generate performance summary.';
  }

  const hasGrowth = trendsUp > trendsDown;
  const hasDecline = trendsDown > trendsUp;
  const isMixed = trendsUp > 0 && trendsDown > 0;

  // Look for engagement vs reach patterns
  const hasEngagementMetric = metrics.some(m => 
    m.toLowerCase().includes('click') || 
    m.toLowerCase().includes('engagement') ||
    m.toLowerCase().includes('ctr')
  );
  const hasReachMetric = metrics.some(m => 
    m.toLowerCase().includes('impression') || 
    m.toLowerCase().includes('reach')
  );

  const engagementSignal = signals.find(s => 
    s.metric.toLowerCase().includes('click') || 
    s.metric.toLowerCase().includes('engagement')
  );
  const reachSignal = signals.find(s => 
    s.metric.toLowerCase().includes('impression') || 
    s.metric.toLowerCase().includes('reach')
  );

  // Craft contextual summary
  if (hasEngagementMetric && hasReachMetric && engagementSignal && reachSignal) {
    if (engagementSignal.change.direction === 'up' && reachSignal.change.direction === 'down') {
      return 'Engagement improved significantly during the second half of the period despite declining impressions, suggesting stronger creative performance but reduced reach.';
    } else if (engagementSignal.change.direction === 'down' && reachSignal.change.direction === 'up') {
      return 'Impressions expanded while engagement metrics declined, indicating reach growth but reduced audience quality or creative fatigue.';
    } else if (engagementSignal.change.direction === 'up' && reachSignal.change.direction === 'up') {
      return 'Both reach and engagement metrics improved during the period, indicating successful scaling with maintained efficiency.';
    }
  }

  if (hasGrowth && !hasDecline) {
    return 'Performance improved across most tracked metrics during the second half of the period, indicating positive campaign momentum.';
  } else if (hasDecline && !hasGrowth) {
    return 'Performance declined across multiple metrics during the second half, suggesting market headwinds or campaign fatigue.';
  } else if (isMixed) {
    return 'Mixed performance signals detected with some metrics improving while others declined, indicating shifting campaign dynamics requiring attention.';
  }

  return 'Performance metrics show varied trends across the analyzed period, with notable changes requiring deeper investigation.';
}

function formatValue(value: number, metric: string, metricMetadata?: Record<string, any>): string {
  const isCurrency = metric.toLowerCase().includes('cost') || 
                     metric.toLowerCase().includes('spend') || 
                     metric.toLowerCase().includes('revenue');
  const isPercentage = metric.toLowerCase().includes('rate') || 
                       metric.toLowerCase().includes('ctr') || 
                       metric.toLowerCase().includes('cvr');

  if (isCurrency) {
    return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } else if (isPercentage) {
    return `${value.toFixed(2)}%`;
  } else {
    return value.toLocaleString();
  }
}

function formatDate(dateStr: string): string {
  try {
    // If it's already formatted nicely, keep it
    if (!dateStr || dateStr === 'the period') return dateStr;
    
    // Parse YYYY-MM-DD format manually to avoid timezone issues
    const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    
    if (isoMatch) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const year = parseInt(isoMatch[1]);
      const month = parseInt(isoMatch[2]) - 1; // 0-indexed
      const day = parseInt(isoMatch[3]);
      
      return `${monthNames[month]} ${day}`;
    }
    
    // Try to parse as Date object (fallback)
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    // If it's already in a readable format (e.g., "2024-07-15" or "7/15/2024"), try to extract month and day
    const parts = dateStr.match(/(\d{1,2})[-/](\d{1,2})/);
    if (parts) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const [_, first, second] = parts;
      
      // Try both MM-DD and DD-MM formats
      const month = parseInt(first) <= 12 ? parseInt(first) - 1 : parseInt(second) - 1;
      const day = parseInt(first) <= 12 ? parseInt(second) : parseInt(first);
      
      if (month >= 0 && month < 12 && day >= 1 && day <= 31) {
        return `${monthNames[month]} ${day}`;
      }
    }
  } catch (e) {
    console.warn('Failed to parse date:', dateStr, e);
  }
  
  // If we can't parse it reliably, use a generic description
  return 'during the period';
}

function findPeaks(values: number[]): number[] {
  const peaks: number[] = [];
  for (let i = 1; i < values.length - 1; i++) {
    if (values[i] > values[i - 1] && values[i] > values[i + 1]) {
      peaks.push(i);
    }
  }
  return peaks;
}