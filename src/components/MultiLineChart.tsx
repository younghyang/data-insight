import React, { useState, useEffect, useMemo, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Filter, Eye, EyeOff, X, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { InsightEngine, AIDecisionSystem, type PerformanceInsight, type InsightAction } from './insights';
import { generatePerformanceSignals } from './generatePerformanceSignals';
import { convertLegacySignals } from '@/utils/insights/insightHelpers';
import { EliteLegend } from './EliteLegend';
import { SpendEfficiencyInsight } from './SpendEfficiencyInsight';
import { ChartAnnotations } from './ChartAnnotations';

// 🎯 Multi-line chart component with performance signals - v1.1
// 🎯 Display name mapping for metrics
const getMetricDisplayName = (metricName: string): string => {
  const nameLower = metricName.toLowerCase().trim();
  
  // Check for "Cost per conversion" variations and abbreviate to "CPC"
  if (nameLower === 'cost per conversion' || 
      nameLower === 'cost_per_conversion' ||
      nameLower === 'costperconversion' ||
      nameLower === 'cost-per-conversion') {
    return 'CPC';
  }
  
  // Return original name for all other metrics
  return metricName;
};

interface MetricData {
  name: string;
  color: string;
  visible: boolean;
  type: 'currency' | 'number' | 'percentage';
}

interface ChartDataPoint {
  date: string;
  name: string;
  [key: string]: any;
}

interface EventData {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  labels: string[];
  type: 'campaign' | 'budget' | 'creative' | 'optimization' | 'other';
}

interface MultiLineChartProps {
  data: ChartDataPoint[];
  availableMetrics: string[];
  selectedMetrics?: string[]; // 🎯 NEW: Accept initial selected metrics from parent
  onMetricToggle?: (metrics: string[]) => void;
  events?: EventData[];
  hoveredEventId?: string | null;
  onEventHover?: (eventId: string | null) => void;
  metricMetadata?: Record<string, {
    dataType?: string;
    symbol?: string;
    decimalPlaces?: number;
    marketingTerm?: string;
    category?: string;
  }>;
  correlationVisible?: boolean;
  onCorrelationVisibilityChange?: (visible: boolean) => void;
  comparisonData?: ChartDataPoint[]; // 🎯 NEW: Comparison period data
  chartId?: string; // 🎯 NEW: Unique chart ID for annotations (replaces analysisId)
  analysisId?: string; // 🎯 NEW: Analysis ID for backend correlation analysis
  isAnnotationMode?: boolean; // 🎯 NEW: External annotation mode control
  onAnnotationModeChange?: (mode: boolean) => void; // 🎯 NEW: Callback for annotation mode changes
  annotationTool?: 'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null; // 🎯 NEW: Global annotation tool
  annotationColor?: string; // 🎯 NEW: Global annotation color
  showAnnotationToolbar?: boolean; // 🎯 NEW: Whether to show individual toolbar
  refreshKey?: number; // 🎯 NEW: Force refresh annotations
}

const metricColors = [
  '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444',
  '#06B6D4', '#F97316', '#84CC16', '#EC4899', '#6366F1'
];

const detectMetricType = (metricName: string): 'currency' | 'number' | 'percentage' => {
  const name = metricName.toLowerCase();
  if (name.includes('cost') || name.includes('price') || name.includes('revenue') || name.includes('value') || name.includes('spend')) {
    return 'currency';
  }
  
  // 🎯 CRITICAL FIX: Only classify as percentage if it's actually a rate, NOT a conversion count
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || name.includes('ctr') || name.includes('cvr') || name.includes('conv') && (name.includes('rate') || name.includes('%'))) {
    return 'percentage';
  }
  
  // 🎯 SPECIFIC: Handle conversion counts vs conversion rates separately
  if (name.includes('conversion')) {
    if (name.includes('rate') || name.includes('%') || name.includes('percent')) {
      return 'percentage';  // This is a conversion rate
    } else {
      return 'number';      // This is a conversion count
    }
  }
  
  return 'number';
};

const MultiLineChart = ({ 
  data, 
  availableMetrics, 
  selectedMetrics, // 🎯 NEW: Accept initial selected metrics from parent
  onMetricToggle,
  events = [],
  hoveredEventId,
  onEventHover,
  metricMetadata = {},
  correlationVisible = false,
  onCorrelationVisibilityChange,
  comparisonData = [], // 🎯 NEW: Comparison period data
  chartId, // 🎯 NEW: Unique chart ID for annotations (replaces analysisId)
  analysisId, // 🎯 NEW: Analysis ID for backend correlation analysis
  isAnnotationMode = false, // 🎯 NEW: External annotation mode control
  onAnnotationModeChange, // 🎯 NEW: Callback for annotation mode changes
  annotationTool = null, // 🎯 NEW: Global annotation tool
  annotationColor = '#EF4444', // 🎯 NEW: Global annotation color
  showAnnotationToolbar = true, // 🎯 NEW: Whether to show individual toolbar
  refreshKey = 0 // 🎯 NEW: Force refresh annotations
}: MultiLineChartProps) => {
  // 🚨 CRITICAL DEBUG: Log component mount and data
  console.log('='.repeat(80));
  console.log('🔥 MULTILINECHART COMPONENT LOADED');
  console.log('📊 Data points received:', data?.length || 0);
  console.log('📅 ALL DATES IN DATA:', data?.map(d => d.date || d.name) || []);
  console.log('='.repeat(80));
  
  // Helper function to format dates without timezone issues
  const formatDateForDisplay = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}/${day}/${year}`;
  };

  // 🎯 Helper function to parse dates without timezone shifts - MATCHES MULTICHARTMANAGER
  const parseDateSafely = (dateStr: string): Date => {
    if (!dateStr) return new Date();
    
    // Handle MM/DD/YYYY format
    if (dateStr.includes('/')) {
      const dateParts = dateStr.split('/');
      if (dateParts.length === 3) {
        const [month, day, year] = dateParts;
        // Create date at noon local time to avoid timezone shifts
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
      }
    }
    
    // Handle YYYY-MM-DD format
    if (dateStr.includes('-')) {
      const [year, month, day] = dateStr.split('T')[0].split('-');
      // Create date at noon local time to avoid timezone shifts
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
    }
    
    // 🎯 NEW: Handle "Jan 2", "Feb 15" format (recharts default format)
    // Extract year from data context
    if (dateStr.match(/^[A-Za-z]{3}\s+\d{1,2}$/)) {
      const currentYear = new Date().getFullYear();
      // Parse with current year, then adjust based on data
      const parsed = new Date(`${dateStr}, ${currentYear}`);
      
      // If we have data, try to infer the year from the first data point
      if (data && data.length > 0) {
        const firstDataPoint = data[0];
        const firstDate = firstDataPoint.date || firstDataPoint.name;
        
        if (firstDate && firstDate.includes('/')) {
          const [m, d, y] = firstDate.split('/');
          const dataYear = parseInt(y);
          if (!isNaN(dataYear)) {
            parsed.setFullYear(dataYear);
          }
        } else if (firstDate && firstDate.includes('-')) {
          const [y] = firstDate.split('-');
          const dataYear = parseInt(y);
          if (!isNaN(dataYear)) {
            parsed.setFullYear(dataYear);
          }
        }
      }
      
      parsed.setHours(12, 0, 0, 0);
      return parsed;
    }
    
    // Fallback - create date at noon local time
    const date = new Date(dateStr);
    date.setHours(12, 0, 0, 0);
    return date;
  };

  // 🎯 ELITE INTELLIGENCE: Get actual data date range
  const getDataDateRange = () => {
    if (!data || data.length === 0) return { start: new Date(), end: new Date() };
    
    const dates = data.map(item => {
      let dateStr = item.date || item.name;
      return parseDateSafely(dateStr);
    }).filter(date => !isNaN(date.getTime())).sort((a, b) => a.getTime() - b.getTime());
    
    if (dates.length === 0) return { start: new Date(), end: new Date() };
    
    return {
      start: dates[0],
      end: dates[dates.length - 1]
    };
  };

  const dataRange = getDataDateRange();
  
  // 🎯 Initialize metrics based on parent's selectedMetrics prop (if provided)
  const [metrics, setMetrics] = useState<MetricData[]>(() => {
    console.log('📊 MultiLineChart: Initializing with selectedMetrics:', selectedMetrics);
    
    return availableMetrics.map((metric, index) => ({
      name: metric,
      color: metricColors[index % metricColors.length],
      // If selectedMetrics provided, use it; otherwise default to first 4
      visible: selectedMetrics ? selectedMetrics.includes(metric) : index < 4,
      type: detectMetricType(metric)
    }));
  });

  // 🎯 NEW: Track insights panel expansion state
  const [insightsExpanded, setInsightsExpanded] = useState(false);
  
  // 🎯 NEW: Track chart container dimensions for annotations
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartDimensions, setChartDimensions] = useState({ width: 0, height: 0 });
  
  // 🎯 NEW: Track annotation drawing mode
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  // 🎯 Update chart dimensions when container resizes
  useEffect(() => {
    const updateDimensions = () => {
      if (chartContainerRef.current) {
        const rect = chartContainerRef.current.getBoundingClientRect();
        setChartDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, [insightsExpanded]);

  // 🎯 Update metrics when availableMetrics or selectedMetrics changes
  useEffect(() => {
    console.log('📊 MultiLineChart: Updating metrics. selectedMetrics:', selectedMetrics, 'availableMetrics:', availableMetrics);
    
    const newMetrics = availableMetrics.map((metric, index) => {
      const existing = metrics.find(m => m.name === metric);
      return existing || {
        name: metric,
        color: metricColors[index % metricColors.length],
        // If selectedMetrics provided, use it; otherwise keep existing visibility
        visible: selectedMetrics ? selectedMetrics.includes(metric) : (existing?.visible ?? index < 4),
        type: detectMetricType(metric)
      };
    });
    setMetrics(newMetrics);
  }, [availableMetrics, selectedMetrics]);

  const toggleMetric = (metricName: string) => {
    const newMetrics = metrics.map(metric => 
      metric.name === metricName 
        ? { ...metric, visible: !metric.visible }
        : metric
    );
    setMetrics(newMetrics);
    
    const visibleMetrics = newMetrics.filter(m => m.visible).map(m => m.name);
    onMetricToggle?.(visibleMetrics);
  };

  const visibleMetrics = metrics.filter(m => m.visible);

  const formatValue = (value: number, metricName: string, context: 'display' | 'chart' = 'display') => {
    // 🎯 ELITE MARKETING INTELLIGENCE - Use backend metadata when available
    const metadata = metricMetadata[metricName];
    if (metadata?.dataType && metadata?.decimalPlaces !== undefined) {
      const decimalPlaces = metadata.decimalPlaces;
      const symbol = metadata.symbol || '';
      
      switch (metadata.dataType) {
        case 'currency':
          if (context === 'chart' && value >= 1000) {
            // Abbreviated format for charts
            if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
            if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
          }
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces
          }).format(value);
          
        case 'percentage':
          // Handle both decimal (0.15 = 15%) and whole number (15 = 15%) percentages
          const displayValue = value > 1 ? value : value * 100;
          return `${displayValue.toFixed(decimalPlaces)}${symbol}`;
          
        case 'integer':
          if (context === 'chart' && value >= 1000) {
            // Abbreviated format for charts
            if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
            if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
          }
          return Math.round(value).toLocaleString();
          
        case 'decimal':
          if (symbol === ':1') {
            // ROAS formatting
            return `${value.toFixed(decimalPlaces)}:1`;
          }
          return value.toFixed(decimalPlaces) + symbol;
          
        default:
          return value.toFixed(decimalPlaces);
      }
    }
    
    // 📊 Fallback to pattern-based detection for backward compatibility
    const metricType = detectMetricType(metricName);
    switch (metricType) {
      case 'currency':
        if (context === 'chart' && value >= 1000) {
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
          if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        }
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(value);
      case 'percentage':
        return `${value.toFixed(2)}%`;
      case 'number':
      default:
        if (context === 'chart' && value >= 1000) {
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
          if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        }
        return value.toFixed(0);
    }
  };

  // 🎯 NEW: Use only the actual uploaded data points (no date filling)
  const getFilteredData = () => {
    console.log('🎯 [CHART DATA] Using filtered data from parent:', data.length, 'points');
    console.log('📅 [CHART] Sample dates (first 5):', data.slice(0, 5).map(d => d.date || d.name));
    console.log('📅 [CHART] Sample dates (last 5):', data.slice(-5).map(d => d.date || d.name));
    console.log('📅 [CHART] ALL dates:', data.map(d => d.date || d.name));
    
    // 🔍 DEBUG: Calculate and log metrics from chart data for comparison with KPI cards
    if (data.length > 0 && visibleMetrics.length > 0) {
      console.log('📊 [CHART] Metric calculations from chart data:');
      visibleMetrics.forEach(metric => {
        const values = data
          .map(d => d[metric.name])
          .filter(v => typeof v === 'number' && !isNaN(v) && isFinite(v));
        
        const sum = values.reduce((acc, v) => acc + v, 0);
        const avg = values.length > 0 ? sum / values.length : 0;
        
        console.log(`  📈 [CHART] ${metric.name} → sum=${sum.toFixed(2)}, avg=${avg.toFixed(2)}, count=${values.length}`);
      });
    }
    
    if (!data || data.length === 0) {
      console.log('🎯 [CHART DATA] No data available, returning empty array');
      return [];
    }

    // Simply return the data as-is from the parent (already filtered by date range and grouped)
    // No need to fill in missing dates - only show what was actually uploaded
    console.log('🎯 [CHART DATA] Returning actual data points only:', data.length);
    
    // 🎯 NEW: If comparison data exists, merge it into the chart
    // We'll add comparison metrics with "_comparison" suffix for easy identification
    if (comparisonData && comparisonData.length > 0) {
      console.log('📊 [COMPARISON] Merging comparison data:', comparisonData.length, 'points');
      
      // Create a combined dataset with both primary and comparison data
      // Add comparison metrics as separate data keys with "_comparison" suffix
      const comparisonDataWithSuffix = comparisonData.map(item => {
        const newItem: any = { ...item };
        // Rename all metric keys to add "_comparison" suffix
        Object.keys(item).forEach(key => {
          if (key !== 'date' && key !== 'name') {
            newItem[`${key}_comparison`] = item[key];
            delete newItem[key];
          }
        });
        return newItem;
      });
      
      // Merge primary and comparison data by date
      const mergedData = [...data];
      comparisonDataWithSuffix.forEach(compItem => {
        const existingItem = mergedData.find(d => d.date === compItem.date || d.name === compItem.name);
        if (existingItem) {
          Object.assign(existingItem, compItem);
        } else {
          mergedData.push(compItem);
        }
      });
      
      // 🎯 FIX: Ensure each data point has a unique key for recharts
      return mergedData
        .sort((a, b) => {
          const dateA = new Date(a.date || a.name);
          const dateB = new Date(b.date || b.name);
          return dateA.getTime() - dateB.getTime();
        })
        .map((item, index) => ({
          ...item,
          _uniqueKey: `data-point-${index}-${item.date || item.name}` // Add unique key
        }));
    }
    
    // 🎯 FIX: Even for non-comparison data, ensure unique keys
    return data.map((item, index) => ({
      ...item,
      _uniqueKey: `data-point-${index}-${item.date || item.name}` // Add unique key
    }));
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      console.log('🎯 [CHART TOOLTIP] Active tooltip for date:', label);
      console.log('🎯 [CHART TOOLTIP] Total events passed to chart:', events.length);
      console.log('🎯 [CHART TOOLTIP] All events:', events.map(e => ({
        title: e.title,
        startDate: e.startDate,
        endDate: e.endDate,
        platform: e.labels?.[0]
      })));
      
      const chartDateStr = label;
      const chartDate = parseDateSafely(chartDateStr);
      const chartDateOnly = new Date(Date.UTC(
        chartDate.getUTCFullYear(), 
        chartDate.getUTCMonth(), 
        chartDate.getUTCDate(), 
        12, 0, 0
      ));
      
      console.log('🎯 [CHART TOOLTIP] Chart date parsed:', {
        original: chartDateStr,
        parsed: chartDate.toISOString(),
        normalized: chartDateOnly.toISOString()
      });
      
      const dayEvents = events.filter(event => {
        // Convert event dates to UTC date-only comparison
        // Handle both Date objects and string dates
        const startDate = typeof event.startDate === 'string' ? new Date(event.startDate) : event.startDate;
        const endDate = typeof event.endDate === 'string' ? new Date(event.endDate) : event.endDate;
        
        console.log('🎯 [CHART TOOLTIP] Event dates raw:', {
          title: event.title,
          startDate: startDate,
          endDate: endDate,
          startDateType: typeof event.startDate,
          endDateType: typeof event.endDate
        });
        
        const eventStart = parseDateSafely(startDate.toISOString().split('T')[0]);
        const eventEnd = parseDateSafely(endDate.toISOString().split('T')[0]);
        const eventStartOnly = new Date(Date.UTC(
          eventStart.getUTCFullYear(), 
          eventStart.getUTCMonth(), 
          eventStart.getUTCDate(), 
          12, 0, 0
        ));
        const eventEndOnly = new Date(Date.UTC(
          eventEnd.getUTCFullYear(), 
          eventEnd.getUTCMonth(), 
          eventEnd.getUTCDate(), 
          12, 0, 0
        ));
        
        const isMatch = chartDateOnly >= eventStartOnly && chartDateOnly <= eventEndOnly;
        
        console.log('🎯 [CHART TOOLTIP] Event:', event.title, {
          chartDateStr,
          chartDateOnly: chartDateOnly.toISOString(),
          eventStartOnly: eventStartOnly.toISOString(),
          eventEndOnly: eventEndOnly.toISOString(),
          comparison: {
            chartDate: chartDateOnly.getTime(),
            eventStart: eventStartOnly.getTime(),
            eventEnd: eventEndOnly.getTime(),
            isAfterStart: chartDateOnly >= eventStartOnly,
            isBeforeEnd: chartDateOnly <= eventEndOnly
          },
          isMatch
        });
        
        return isMatch;
      });
      
      console.log('🎯 [CHART TOOLTIP] Matching events:', dayEvents.length, dayEvents.map(e => e.title));

      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => {
            // Check if the value is null (N/A data)
            const isNA = entry.value === null || entry.value === undefined;
            
            return (
              <div key={index} className="flex items-center justify-between space-x-4">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: isNA ? '#d1d5db' : entry.color }}
                  />
                  <span className="text-sm text-gray-600">{entry.dataKey}:</span>
                </div>
                <span className={`text-sm font-medium ${isNA ? 'text-gray-400 italic' : 'text-gray-900'}`}>
                  {isNA ? 'N/A' : formatValue(entry.value, entry.dataKey, 'display')}
                </span>
              </div>
            );
          })}
          
          {dayEvents.length > 0 && (
            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-1.5">Events on this date:</p>
              {dayEvents.map(event => {
                const isHovered = hoveredEventId === event.id;
                return (
                  <div 
                    key={event.id} 
                    className={`text-xs py-1 cursor-pointer transition-colors rounded px-1 flex items-start gap-1 ${isHovered ? 'bg-blue-100 text-blue-900 font-medium' : 'text-blue-600 hover:bg-blue-50'}`}
                    onMouseEnter={() => onEventHover?.(event.id)}
                    onMouseLeave={() => onEventHover?.(null)}
                  >
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span className="font-medium">{event.title}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // 🎯 CRITICAL FIX: Create stable dependency for visible metric names
  // This prevents regeneration when non-visible metrics change
  const visibleMetricNames = visibleMetrics.map(m => m.name).sort().join(',');

  // 🎯 CRITICAL FIX: Memoize performance signals to prevent heartbeat animation
  // This MUST be after all functions (getFilteredData, etc.) are defined
  const performanceSignalsData = useMemo(() => {
    console.log('🎯 Generating performance signals');
    const legacyData = generatePerformanceSignals(
      getFilteredData(), 
      visibleMetrics.map(m => m.name),
      metricMetadata
    );
    
    // Convert legacy signals to new format
    const insights = convertLegacySignals(legacyData.signals);
    const primaryInsight = legacyData.primaryInsight 
      ? convertLegacySignals([legacyData.primaryInsight])[0]
      : undefined;
    
    return {
      insights,
      primaryInsight,
      summary: legacyData.summary,
      detectedPatterns: legacyData.patterns
    };
  }, [data, visibleMetricNames, metricMetadata]); // ✅ Use stable string instead of metrics array
  
  // Handle insight actions
  const handleInsightAction = (action: InsightAction) => {
    console.log(`Insight action:`, action);
    // TODO: Implement insight actions (save to backend, add to tasks, etc.)
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* ✅ REMOVED: "Performance Metrics" headline - now only shown in parent component */}
          
          {/* ✅ REMOVED: Date picker - now handled by parent DateRangePicker component */}


        </div>

        {/* ✅ REMOVED: Metrics and data points info row - unnecessary information */}
      </div>

      {/* Metric Toggles */}
      <div className="flex flex-wrap gap-2">
        {metrics.map((metric, index) => (
          <Button
            key={`metric-toggle-${metric.name || index}`}
            variant={metric.visible ? "default" : "outline"}
            size="sm"
            onClick={() => toggleMetric(metric.name)}
            className={metric.visible ? 
              "bg-primary text-primary-foreground hover:bg-primary/90" : 
              "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
            }
          >
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: metric.color }}
              />
              <span>{getMetricDisplayName(metric.name)}</span>
              {metric.visible && (
                <X className="h-3 w-3" />
              )}
            </div>
          </Button>
        ))}
      </div>

      {/* Chart */}
      <div 
        ref={chartContainerRef}
        className={`w-full transition-all duration-300 relative ${insightsExpanded ? 'h-64 md:h-80' : 'h-48 md:h-64'}`}
      >
        {getFilteredData().length === 0 ? (
          // No data available message
          <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50/50">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No data available</h3>
              <p className="text-sm text-gray-500 max-w-xs">
                No data points found for the selected date range. Try adjusting your date filter.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Chart Annotations Overlay */}
            {chartDimensions.width > 0 && chartDimensions.height > 0 && (
              <>
                {console.log('🔥 [MultiLineChart] Rendering ChartAnnotations:', {
                  chartId: chartId || `chart-${analysisId || 'sample'}`,
                  uniqueChartId: chartId,
                  analysisId,
                  isAnnotationMode,
                  width: chartDimensions.width,
                  height: chartDimensions.height,
                  storageKey: `chart-annotations-${chartId || analysisId || 'sample'}`
                })}
                <ChartAnnotations
                  chartId={chartId || analysisId || 'sample'} // 🎯 FIX: Always use chartId first, never fall back to shared analysisId unless it's truly unique
                  width={chartDimensions.width}
                  height={chartDimensions.height}
                  isDrawingMode={isAnnotationMode}
                  onDrawingModeChange={onAnnotationModeChange}
                  currentTool={annotationTool}
                  selectedColor={annotationColor}
                  showToolbar={showAnnotationToolbar}
                  refreshKey={refreshKey}
                />
              </>
            )}
            
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getFilteredData()} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid key="grid" strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  key="xaxis"
                  dataKey="name" 
                  fontSize={12}
                  tick={{ fill: '#64748b' }}
                  domain={['dataMin', 'dataMax']}
                  type="category"
                  allowDataOverflow={false}
                />
                <YAxis 
                  key="yaxis"
                  fontSize={12}
                  tick={{ fill: '#64748b' }}
                  tickFormatter={(value) => formatValue(value, 'number')}
                />
                <Tooltip key="tooltip" content={<CustomTooltip />} />
                <Legend key="legend" content={() => null} />
                
                {/* Primary period lines - solid */}
                {metrics.filter(m => m.visible && m.name).map((metric, index) => (
                  <Line
                    key={`primary-${metric.name || index}`}
                    type="monotone"
                    dataKey={metric.name}
                    stroke={metric.color}
                    strokeWidth={3}
                    dot={{ fill: metric.color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: metric.color, strokeWidth: 2 }}
                    connectNulls={false}
                    strokeDasharray={undefined}
                  />
                ))}
                
                {/* Comparison period lines - dashed and lighter */}
                {comparisonData && comparisonData.length > 0 && metrics.filter(m => m.visible && m.name).map((metric, index) => (
                  <Line
                    key={`comparison-${metric.name || index}`}
                    type="monotone"
                    dataKey={`${metric.name}_comparison`}
                    stroke={metric.color}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    opacity={0.5}
                    dot={{ fill: metric.color, strokeWidth: 1, r: 3, opacity: 0.5 }}
                    activeDot={{ r: 5, stroke: metric.color, strokeWidth: 1, opacity: 0.6 }}
                    connectNulls={false}
                    name={`${metric.name} (Comparison)`}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </div>

      {/* Elite Custom Legend */}
      <EliteLegend 
        metrics={metrics} 
        data={getFilteredData()} 
        onToggleMetric={toggleMetric}
      />
      
      {/* Spend Efficiency Insight */}
      <SpendEfficiencyInsight 
        chartData={getFilteredData()} 
        selectedMetrics={visibleMetrics.map(m => m.name)}
        analysisId={analysisId || 'sample'}
        isVisible={correlationVisible}
        onVisibilityChange={onCorrelationVisibilityChange}
      />
      
      {/* Performance Signals Panel */}
      <InsightEngine
        insights={performanceSignalsData.insights}
        primaryInsight={performanceSignalsData.primaryInsight}
        summary={performanceSignalsData.summary}
        detectedPatterns={performanceSignalsData.detectedPatterns}
        status="ready"
        onInsightAction={handleInsightAction}
        isExpanded={insightsExpanded}
        onExpandedChange={setInsightsExpanded}
      />
    </div>
  );
};

// 🎯 Memoize component to prevent unnecessary re-renders when unrelated state changes (e.g., checklist items)
export default React.memo(MultiLineChart, (prevProps, nextProps) => {
  // Only re-render if these specific props change
  return (
    prevProps.data === nextProps.data &&
    prevProps.availableMetrics === nextProps.availableMetrics &&
    prevProps.selectedMetrics === nextProps.selectedMetrics &&
    prevProps.events === nextProps.events &&
    prevProps.hoveredEventId === nextProps.hoveredEventId &&
    prevProps.metricMetadata === nextProps.metricMetadata &&
    prevProps.correlationVisible === nextProps.correlationVisible &&
    prevProps.comparisonData === nextProps.comparisonData &&
    prevProps.isAnnotationMode === nextProps.isAnnotationMode && // 🎯 CRITICAL: Include annotation mode in comparison
    prevProps.refreshKey === nextProps.refreshKey // 🎯 NEW: Include refreshKey in comparison
  );
});