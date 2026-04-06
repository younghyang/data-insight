import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  Zap, 
  Eye, 
  MousePointer, 
  ShoppingCart,
  CreditCard,
  Activity
} from 'lucide-react';

interface KPIData {
  name: string;
  value: number;
  change: number;
  type: 'currency' | 'number' | 'percentage';
  period: string;
}

interface KPICardsGridProps {
  metrics: Record<string, {
    sum: number;
    avg: number;
    min: number;
    max: number;
    count: number;
  }>;
  chartData: Array<Record<string, any>>;
  isSampleData?: boolean;
  selectedChartId?: string; // 🎯 NEW: Track which chart is selected
}

const getMetricIcon = (metricName: string) => {
  const name = metricName.toLowerCase();
  if (name.includes('revenue') || name.includes('value') || name.includes('income')) {
    return DollarSign;
  }
  if (name.includes('cost') || name.includes('spend') || name.includes('budget')) {
    return CreditCard;
  }
  if (name.includes('conversion') || name.includes('lead') || name.includes('sale')) {
    return Target;
  }
  if (name.includes('click') || name.includes('ctr')) {
    return MousePointer;
  }
  if (name.includes('impression') || name.includes('reach') || name.includes('view')) {
    return Eye;
  }
  if (name.includes('traffic') || name.includes('session') || name.includes('visit')) {
    return Activity;
  }
  if (name.includes('order') || name.includes('purchase') || name.includes('transaction')) {
    return ShoppingCart;
  }
  return Zap;
};

const detectMetricType = (metricName: string): 'currency' | 'number' | 'percentage' => {
  const name = metricName.toLowerCase();
  if (name.includes('cost') || name.includes('price') || name.includes('revenue') || name.includes('value') || name.includes('spend')) {
    return 'currency';
  }
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || name.includes('ctr')) {
    return 'percentage';
  }
  return 'number';
};

const formatMetricValue = (value: number, type: 'currency' | 'number' | 'percentage'): string => {
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'number':
    default:
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
      return Math.round(value).toLocaleString();
  }
};

const getCardGradient = (index: number): string => {
  const gradients = [
    'from-blue-500 to-purple-600',
    'from-green-500 to-blue-500', 
    'from-purple-500 to-pink-500',
    'from-orange-500 to-red-500',
    'from-teal-500 to-cyan-500',
    'from-indigo-500 to-purple-500'
  ];
  return gradients[index % gradients.length];
};

export function KPICardsGrid({ metrics, chartData, isSampleData, selectedChartId }: KPICardsGridProps) {
  const metricKeys = Object.keys(metrics).slice(0, 4); // Only show first 4 KPIs
  
  console.log('🎯 KPICardsGrid render:', { 
    selectedChartId, 
    metricKeysCount: metricKeys.length,
    metricKeys,
    hasChartData: chartData.length > 0 
  });
  
  // Extract date range from chartData
  const dateRange = React.useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { startDate: null, endDate: null, formattedRange: 'N/A' };
    }
    
    // Look for date column (could be 'date', 'Date', 'day', etc.)
    const dateKeys = Object.keys(chartData[0] || {}).filter(key => 
      key.toLowerCase() === 'date' || 
      key.toLowerCase() === 'day' || 
      key.toLowerCase() === 'week' ||
      key.toLowerCase() === 'month'
    );
    
    if (dateKeys.length === 0) {
      return { startDate: null, endDate: null, formattedRange: 'N/A' };
    }
    
    const dateKey = dateKeys[0];
    const dates = chartData.map(d => d[dateKey]).filter(Boolean);
    
    if (dates.length === 0) {
      return { startDate: null, endDate: null, formattedRange: 'N/A' };
    }
    
    const startDate = dates[0];
    const endDate = dates[dates.length - 1];
    
    // Format dates nicely - handle both string formats and Date objects
    const formatDate = (dateStr: string | Date) => {
      // If it's already a Date object, use it directly
      if (dateStr instanceof Date) {
        const month = dateStr.getMonth() + 1;
        const day = dateStr.getDate();
        return `${month}/${day}`;
      }
      
      // Convert string to date - be careful with timezone issues
      const dateString = String(dateStr);
      
      // Check if it's already in M/D format
      if (/^\d{1,2}\/\d{1,2}$/.test(dateString)) {
        return dateString;
      }
      
      // Try parsing as ISO date (YYYY-MM-DD) without timezone conversion
      if (/^\d{4}-\d{2}-\d{2}/.test(dateString)) {
        const [year, month, day] = dateString.split('T')[0].split('-');
        return `${parseInt(month)}/${parseInt(day)}`;
      }
      
      // Fallback: try to parse as a date, but use UTC to avoid timezone shifts
      try {
        const date = new Date(dateString + 'T00:00:00Z'); // Force UTC
        if (isNaN(date.getTime())) {
          return dateString; // Return as-is if can't parse
        }
        const month = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        return `${month}/${day}`;
      } catch (e) {
        return dateString; // Return as-is on error
      }
    };
    
    const formattedStart = formatDate(startDate);
    const formattedEnd = formatDate(endDate);
    const formattedRange = formattedStart === formattedEnd ? formattedStart : `${formattedStart} - ${formattedEnd}`;
    
    return { startDate, endDate, formattedRange };
  }, [chartData]);
  
  // Transform metrics into KPI data with simulated trends
  const kpiData: KPIData[] = metricKeys.map((key, index) => {
    const metric = metrics[key];
    const type = detectMetricType(key);
    
    // Try to calculate real change if we have enough data points
    let change: number = 0;
    let hasComparableData = false;
    
    if (chartData.length >= 2) {
      const values = chartData.map(d => d[key]).filter(v => typeof v === 'number' && !isNaN(v));
      if (values.length >= 2) {
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        
        const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
        
        if (firstAvg > 0) {
          change = ((secondAvg - firstAvg) / firstAvg) * 100;
          hasComparableData = true;
        }
      }
    }
    
    // Fallback to simulated trends if no comparable data
    if (!hasComparableData) {
      if (type === 'currency' && key.toLowerCase().includes('revenue')) {
        change = Math.random() * 30 - 5; // Revenue usually positive
      } else if (type === 'currency' && key.toLowerCase().includes('cost')) {
        change = Math.random() * 20 - 10; // Cost can vary
      } else if (key.toLowerCase().includes('conversion')) {
        change = Math.random() * 15 - 7.5; // Conversions moderate variance
      } else {
        change = Math.random() * 25 - 12.5; // General metrics
      }
    }

    return {
      name: key,
      value: metric.sum,
      change: hasComparableData ? parseFloat(change.toFixed(1)) : NaN,
      type,
      period: dateRange.formattedRange !== 'N/A' ? dateRange.formattedRange : (hasComparableData ? 'vs. last period' : 'N/A')
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpiData.map((kpi, index) => {
        const Icon = getMetricIcon(kpi.name);
        const isPositive = !isNaN(kpi.change) && kpi.change >= 0;
        const hasValidChange = !isNaN(kpi.change);
        const gradient = getCardGradient(index);

        // Generate mini chart data for this metric
        const miniChartData = chartData.map((item, idx) => ({
          value: item[kpi.name] || 0,
          index: idx
        })).filter(item => typeof item.value === 'number' && !isNaN(item.value));

        return (
          <Card 
            key={kpi.name} 
            className={`relative overflow-hidden group hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 ${
              selectedChartId && selectedChartId !== 'primary-chart'
                ? 'border-3 border-[#27CCF5] shadow-xl ring-2 ring-[#27CCF5]/60 bg-gradient-to-br from-cyan-50/30 to-blue-50/30'
                : 'border-2 hover:border-blue-200'
            }`}
          >
            {/* Animated Background Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300`} />
            
            {/* Subtle Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.02]" style={{
              backgroundImage: 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }} />
            
            <div className="p-6 relative">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                  <Icon className="h-6 w-6" />
                </div>
                
                {hasValidChange && (
                  <Badge 
                    variant={isPositive ? "default" : "secondary"}
                    className={`${isPositive ? 
                      "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-200 hover:from-green-100 hover:to-emerald-100" : 
                      "bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border-red-200 hover:from-red-100 hover:to-rose-100"
                    } shadow-sm px-3 py-1 font-semibold transition-all duration-200`}
                  >
                    {isPositive ? (
                      <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    {Math.abs(kpi.change).toFixed(1)}%
                  </Badge>
                )}
              </div>

              {/* Metric Name */}
              <h3 className="text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
                {kpi.name}
              </h3>

              {/* Value - Enhanced Typography */}
              <div className="mb-4">
                <div className={`text-3xl font-bold bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
                  {formatMetricValue(kpi.value, kpi.type)}
                </div>
              </div>

              {/* Trend Description with Better Styling */}
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-slate-500 font-medium">{kpi.period}</span>
                {hasValidChange && (
                  <span className={`${isPositive ? "text-green-600" : "text-red-600"} font-semibold flex items-center gap-1`}>
                    <span className="text-base">{isPositive ? "↗" : "↘"}</span>
                    {Math.abs(kpi.change).toFixed(1)}%
                  </span>
                )}
              </div>

              {/* Enhanced Progress Bar with Glow Effect */}
              <div className="relative w-full bg-gradient-to-r from-slate-100 to-slate-200 rounded-full h-2 overflow-hidden shadow-inner">
                <div 
                  className={`absolute top-0 left-0 h-2 rounded-full bg-gradient-to-r ${gradient} transition-all duration-700 ease-out shadow-lg`}
                  style={{ 
                    width: `${Math.min(100, hasValidChange ? Math.abs(kpi.change) * 5 : 0)}%`,
                  }}
                >
                  {/* Glow effect */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${gradient} blur-sm opacity-50`} />
                </div>
                
                {/* Shimmer effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transform -skew-x-12 group-hover:translate-x-full transition-all duration-1000" />
              </div>

              {/* Mini Sparkline Chart (if we have data) */}
              {miniChartData.length > 0 && (
                <div className="mt-4 h-12 -mx-2 opacity-30 group-hover:opacity-50 transition-opacity duration-300">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={miniChartData}>
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke={`url(#gradient-${index})`}
                        strokeWidth={2}
                        dot={false}
                      />
                      <defs>
                        <linearGradient id={`gradient-${index}`} x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#3B82F6" />
                          <stop offset="100%" stopColor="#8B5CF6" />
                        </linearGradient>
                      </defs>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Corner Accent */}
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${gradient} opacity-5 rounded-bl-full`} />
          </Card>
        );
      })}
    </div>
  );
}