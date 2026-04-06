/**
 * 🎯 CENTRALIZED METRIC CALCULATIONS
 * 
 * This utility ensures ALL metric calculations across the app (KPI cards, charts, legends)
 * use the exact same logic for consistency.
 */

export interface MetricCalculation {
  sum: number;
  avg: number;
  min: number;
  max: number;
  count: number;
  values: number[]; // All valid values for additional analysis
}

/**
 * Calculate all standard aggregations for a metric from a dataset
 * @param data - Array of data points
 * @param metricKey - The metric key to calculate
 * @returns MetricCalculation with sum, avg, min, max, count
 */
export function calculateMetricAggregations(
  data: Array<Record<string, any>>,
  metricKey: string
): MetricCalculation {
  let sum = 0;
  let count = 0;
  let min = Infinity;
  let max = -Infinity;
  const values: number[] = [];

  // 🎯 CRITICAL: Consistent null/NaN handling
  data.forEach(item => {
    const value = item[metricKey];
    
    // Only include valid numeric values
    if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
      sum += value;
      count++;
      min = Math.min(min, value);
      max = Math.max(max, value);
      values.push(value);
    }
  });

  const avg = count > 0 ? sum / count : 0;

  return {
    sum,
    avg,
    min: min === Infinity ? 0 : min,
    max: max === -Infinity ? 0 : max,
    count,
    values
  };
}

/**
 * Calculate all metrics at once for a dataset
 * @param data - Array of data points
 * @param metricKeys - Array of metric keys to calculate
 * @returns Record of metric key to MetricCalculation
 */
export function calculateAllMetrics(
  data: Array<Record<string, any>>,
  metricKeys: string[]
): Record<string, MetricCalculation> {
  const results: Record<string, MetricCalculation> = {};

  metricKeys.forEach(metricKey => {
    results[metricKey] = calculateMetricAggregations(data, metricKey);
  });

  return results;
}

/**
 * Determine the display value for a metric based on backend metadata
 * @param calculation - The calculated metric aggregations
 * @param metricMetadata - Backend metadata for the metric
 * @returns The display value (sum or avg)
 */
export function getMetricDisplayValue(
  calculation: MetricCalculation,
  metricMetadata?: {
    preferSum?: boolean;
    dataType?: string;
  }
): number {
  // 🎯 PRIORITY 1: Use backend metadata if available
  if (metricMetadata && typeof metricMetadata.preferSum === 'boolean') {
    return metricMetadata.preferSum ? calculation.sum : calculation.avg;
  }

  // 🎯 FALLBACK: Default to avg for safety
  return calculation.avg;
}

/**
 * Calculate trend between two values
 * @param firstValue - Starting value
 * @param lastValue - Ending value
 * @returns Percentage change
 */
export function calculateTrend(firstValue: number, lastValue: number): number {
  if (firstValue === 0) return 0;
  return ((lastValue - firstValue) / firstValue) * 100;
}

/**
 * Calculate trend from a dataset
 * @param data - Array of data points
 * @param metricKey - The metric key to analyze
 * @returns Object with trend percentage and direction
 */
export function calculateMetricTrend(
  data: Array<Record<string, any>>,
  metricKey: string
): { trend: number; direction: 'up' | 'down' | 'neutral' } {
  if (!data || data.length < 2) {
    return { trend: 0, direction: 'neutral' };
  }

  const values = data
    .map(item => item[metricKey])
    .filter(val => typeof val === 'number' && !isNaN(val) && isFinite(val));

  if (values.length < 2) {
    return { trend: 0, direction: 'neutral' };
  }

  const firstValue = values[0];
  const lastValue = values[values.length - 1];
  const trend = calculateTrend(firstValue, lastValue);

  return {
    trend,
    direction: trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral'
  };
}
