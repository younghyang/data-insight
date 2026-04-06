// Channel-specific sample data generator for DataInsight
// Each channel has unique performance characteristics to showcase cross-channel insights

export type ChannelIcon = 'google-ads' | 'instagram' | 'meta' | 'youtube' | 'linkedin' | 'tiktok' | 'twitter' | 'pinterest' | 'snapchat';

interface ChannelData {
  chartData: Array<Record<string, any>>;
  metrics: Record<string, {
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
  }>;
}

// Helper function to generate date-based chart data
const generateChartData = (baseValues: number[], multipliers: number[] = [1, 0.95, 1.1, 0.9, 1.05]) => {
  const dates = [
    "2024-01-01",
    "2024-01-02", 
    "2024-01-03",
    "2024-01-04",
    "2024-01-05"
  ];
  
  return dates.map((date, i) => ({
    date,
    name: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    Revenue: Math.round(baseValues[0] * multipliers[i]),
    Cost: Math.round(baseValues[1] * multipliers[i]),
    Conversions: Math.round(baseValues[2] * multipliers[i]),
    Impressions: Math.round(baseValues[3] * multipliers[i]),
    Clicks: Math.round(baseValues[4] * multipliers[i])
  }));
};

// Calculate metrics from chart data
const calculateMetrics = (chartData: Array<Record<string, any>>) => {
  const metricKeys = ['Revenue', 'Cost', 'Conversions', 'Impressions', 'Clicks'];
  const metrics: Record<string, any> = {};
  
  metricKeys.forEach(key => {
    const values = chartData.map(row => row[key]);
    metrics[key] = {
      sum: values.reduce((a, b) => a + b, 0),
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
      preferSum: true,
      isPercentage: false,
      dataType: key === 'Revenue' || key === 'Cost' ? 'currency' : 'integer',
      symbol: key === 'Revenue' || key === 'Cost' ? '$' : '',
      decimalPlaces: key === 'Revenue' || key === 'Cost' ? 2 : 0,
      marketingTerm: key.toLowerCase(),
      category: key === 'Cost' ? 'cost' : key === 'Revenue' ? 'revenue' : 'count'
    };
  });
  
  return metrics;
};

// Channel-specific data configurations
const channelConfigs: Record<ChannelIcon, { baseValues: number[], multipliers: number[] }> = {
  'google-ads': {
    // High cost, high conversions - typical Google Ads performance
    // Steady, reliable growth pattern
    baseValues: [5000, 800, 50, 15000, 600],
    multipliers: [1.0, 1.05, 1.1, 1.15, 1.2]
  },
  'instagram': {
    // DRASTICALLY DIFFERENT: Explosive viral growth with massive engagement
    // Lower cost but HUGE volume spikes
    baseValues: [12000, 300, 120, 85000, 3500],
    multipliers: [1.0, 1.5, 2.2, 3.0, 2.5]
  },
  'meta': {
    // DRASTICALLY DIFFERENT: Declining performance, optimization needed
    // High cost with decreasing returns
    baseValues: [8000, 1200, 30, 45000, 900],
    multipliers: [1.0, 0.9, 0.75, 0.6, 0.5]
  },
  'youtube': {
    // DRASTICALLY DIFFERENT: Volatile performance with huge swings
    // Massive impressions but unpredictable conversions
    baseValues: [15000, 2000, 80, 200000, 5000],
    multipliers: [1.0, 0.6, 1.8, 0.4, 2.2]
  },
  'linkedin': {
    // Lower volume, higher value - B2B focus
    baseValues: [3200, 280, 16, 8000, 200],
    multipliers: [1.2, 1.1, 1.05, 0.9, 0.95]
  },
  'tiktok': {
    // Very high engagement, low cost - viral potential
    baseValues: [1600, 90, 24, 30000, 600],
    multipliers: [1.15, 0.85, 1.25, 1.3, 1.4]
  },
  'twitter': {
    // Real-time engagement, moderate performance
    baseValues: [950, 110, 10, 12000, 280],
    multipliers: [1, 1.05, 0.9, 1.1, 1.15]
  },
  'pinterest': {
    // High intent, good conversion rate
    baseValues: [1400, 100, 20, 16000, 320],
    multipliers: [1.1, 0.95, 1.2, 1.05, 1.1]
  },
  'snapchat': {
    // Young audience, high engagement
    baseValues: [1100, 95, 14, 22000, 480],
    multipliers: [1.05, 0.9, 1.1, 1.25, 1.35]
  }
};

export function getChannelSampleData(channel: ChannelIcon = 'google-ads'): ChannelData {
  const config = channelConfigs[channel] || channelConfigs['google-ads'];
  const chartData = generateChartData(config.baseValues, config.multipliers);
  const metrics = calculateMetrics(chartData);
  
  return { chartData, metrics };
}

// Get all available channel icons
export function getAllChannelIcons(): ChannelIcon[] {
  return Object.keys(channelConfigs) as ChannelIcon[];
}

// Get display name for channel
export function getChannelDisplayName(channel: ChannelIcon): string {
  const names: Record<ChannelIcon, string> = {
    'google-ads': 'Google Ads',
    'instagram': 'Instagram',
    'meta': 'Meta (Facebook)',
    'youtube': 'YouTube',
    'linkedin': 'LinkedIn',
    'tiktok': 'TikTok',
    'twitter': 'X (Twitter)',
    'pinterest': 'Pinterest',
    'snapchat': 'Snapchat'
  };
  return names[channel] || channel;
}