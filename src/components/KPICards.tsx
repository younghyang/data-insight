import React, { useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Minus, Plus, GripVertical } from 'lucide-react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DraggableKPICard } from './KPICardsDraggable';
import { DraggableBarCard } from './KPICardsDraggable';
import { KPIComparisonTable } from './KPIComparisonTable';
import { calculateMetricAggregations, getMetricDisplayValue } from '../utils/metricCalculations';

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

interface KPICardsProps {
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
    comparisonCount?: number;
  }>;
  chartData?: Array<Record<string, any>>;
  isSampleData?: boolean; // Add explicit sample data flag
  displayMode?: 'grid' | 'bar' | 'table'; // Add external display mode control
  orderedMetricNames?: string[]; // 🎯 NEW: Explicit order of metrics to ensure consistent display
}

// Icon mapping for different metric types
const getMetricIcon = (metricName: string) => {
  const name = metricName.toLowerCase();
  if (name.includes('revenue') || name.includes('cost') || name.includes('spend') || name.includes('value')) {
    return Minus;
  }
  if (name.includes('conversion') || name.includes('rate')) {
    return Plus;
  }
  if (name.includes('click') || name.includes('cpc')) {
    return Minus;
  }
  if (name.includes('impression') || name.includes('view')) {
    return Plus;
  }
  if (name.includes('user') || name.includes('visitor')) {
    return Minus;
  }
  return Plus; // Default icon
};

const formatValue = (value: number, metricName: string, metric?: any) => {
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
        // Handle both decimal (0.15 = 15%) and whole number (15 = 15%) percentages
        const displayValue = value <= 1 ? value * 100 : value;
        return `${displayValue.toFixed(decimalPlaces)}%`;
        
      case 'integer':
        if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        return Math.round(value).toLocaleString();
        
      case 'decimal':
        // 🎯 INTELLIGENT: Decimal with symbol (e.g., ROAS = 23.90x)
        return value.toFixed(decimalPlaces) + symbol;
        
      default:
        return value.toFixed(decimalPlaces);
    }
  }
  
  // 📊 Fallback to pattern-based detection for backward compatibility
  const name = metricName.toLowerCase();
  
  // 🎯 SPECIFIC FIX: Handle conversion value as currency
  if (name.includes('conversion') && (name.includes('value') || name.includes('revenue'))) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
  
  if (name.includes('cost') || name.includes('price') || name.includes('revenue') || name.includes('value') || name.includes('spend')) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
  
  // 🎯 CRITICAL FIX: Handle CTR and conversion rates (multiply by 100 if decimal format)
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || name.includes('ctr')) {
    // If value is in decimal format (0.15), multiply by 100 to get 15%
    const displayValue = value <= 1 ? value * 100 : value;
    return `${displayValue.toFixed(2)}%`;
  }
  
  // 🎯 SPECIFIC: Handle conversion counts vs conversion rates separately
  if (name.includes('conversion')) {
    if (name.includes('rate') || name.includes('%') || name.includes('percent')) {
      // This is a conversion rate - multiply by 100 if decimal format
      const displayValue = value <= 1 ? value * 100 : value;
      return `${displayValue.toFixed(2)}%`;
    } else {
      // This is a conversion count - format as integer (no percentage)
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
      return Math.round(value).toLocaleString();
    }
  }
  
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
};

// 🎯 Determine if metric should show total or average
const getDisplayType = (metricName: string, metric?: any): 'total' | 'avg' => {
  // 🎯 PRIORITY 1: Use backend metadata if available
  if (metric && typeof metric.preferSum === 'boolean') {
    console.log(`🔍 KPI DISPLAY TYPE: "${metricName}" → ${metric.preferSum ? 'total (sum)' : 'avg'} (from backend metadata)`);
    return metric.preferSum ? 'total' : 'avg';
  }
  
  console.log(`🔍 KPI DISPLAY TYPE: "${metricName}" using pattern-based detection`);
  
  const name = metricName.toLowerCase();
  
  // These metrics should show totals (SUM)
  if (name.includes('revenue') || name.includes('cost') || name.includes('spend') || 
      name.includes('click') || name.includes('impression') || name.includes('view') ||
      name.includes('user') || name.includes('visitor') ||
      name.includes('total') || name.includes('sum') ||
      (name.includes('conversion') && !name.includes('rate'))) {  // 🎯 All conversions except "conversion rate"
    return 'total';
  }
  
  // These metrics should show averages
  if (name.includes('rate') || name.includes('percent') || name.includes('%') || 
      name.includes('cpc') || name.includes('cpm') || name.includes('cpa') ||
      name.includes('cpl') || name.includes('cpv') || name.includes('avg') || 
      name.includes('average') || name.includes('score') || name.includes('roas') ||
      (name.includes('cost') && (name.includes('/conv') || name.includes('_conv') || name.includes(' conv'))) ||
      name.includes('cost per') || name.includes('cost_per')) {
    return 'avg';
  }
  
  // Default to total for counts and sums
  return 'total';
};

export function KPICards({ metrics = {}, chartData = [], isSampleData = false, displayMode = 'grid', orderedMetricNames }: KPICardsProps) {
  // 🎯 DEBUG: Log when component receives new props
  React.useEffect(() => {
    console.log('🎴 KPICards: Props updated');
    console.log('  - chartData length:', chartData.length);
    console.log('  - metrics keys:', Object.keys(metrics));
    console.log('  - orderedMetricNames:', orderedMetricNames);
    console.log('  - isSampleData:', isSampleData);
    console.log('  - displayMode:', displayMode);
  }, [chartData, metrics, isSampleData, displayMode, orderedMetricNames]);

  // 🎯 Helper: Parse date string without timezone conversion
  const parseDateWithoutTimezone = (dateStr: string | Date): Date => {
    if (dateStr instanceof Date) {
      return dateStr;
    }
    
    const str = String(dateStr);
    
    // Handle ISO format dates (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
      const [year, month, day] = str.split('T')[0].split('-');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
    }
    
    // Handle M/D/YYYY format
    if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(str)) {
      const [month, day, year] = str.split('/');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
    }
    
    // Fallback: parse as-is but set to noon
    const date = new Date(str);
    date.setHours(12, 0, 0, 0);
    return date;
  };

  // 🎯 REMOVED: Internal dragLayout state - now controlled by parent via displayMode prop
  // const [dragLayout, setDragLayout] = React.useState<'grid' | 'bar' | 'table'>('grid');
  const [orderedKpiData, setOrderedKpiData] = React.useState<any[]>([]);
  const [metricAssignments, setMetricAssignments] = React.useState<string[]>([]);
  // 🎯 REMOVED: comparisonPeriod state - this should be controlled by parent component's dataGrouping
  // const [comparisonPeriod, setComparisonPeriod] = React.useState<'WoW' | 'MoM' | 'QoQ'>('WoW');

  // Get all available metrics
  const availableMetrics = metrics ? Object.keys(metrics) : [];

  // Use chartData directly without re-grouping
  // The parent (PerformanceReport) already handles all grouping via dataGrouping state
  const displayChartData = React.useMemo(() => {
    return chartData || [];
  }, [chartData]);

  // 🎯 FIX: Don't recalculate metrics if comparison data exists - MultiChartManager has already done this correctly
  // Only recalculate if we need to sync with displayChartData AND there's no comparison data
  const recalculatedMetrics = React.useMemo(() => {
    if (!metrics || !displayChartData || displayChartData.length === 0) {
      return metrics;
    }

    // 🎯 CRITICAL: Check if ANY metric has comparison data
    // If so, DON'T recalculate because MultiChartManager has already calculated everything correctly
    const hasAnyComparisonData = Object.values(metrics).some(metric => 
      metric.changePercent !== undefined && 
      !isNaN(metric.changePercent) && 
      isFinite(metric.changePercent)
    );

    if (hasAnyComparisonData) {
      console.log(`✅ KPICards: Using metrics AS-IS because comparison data exists (${displayChartData.length} data points)`);
      console.log(`📊 Metrics with comparison data:`, Object.keys(metrics).filter(key => metrics[key].changePercent !== undefined));
      return metrics; // Use metrics exactly as provided - they're already correct from MultiChartManager
    }

    console.log(`🔄 KPICards: Recalculating metrics for ${displayChartData.length} data points (no comparison data)`);
    console.log(`📊 Sample dates from KPI chartData:`, displayChartData.slice(0, 3).map(d => d.date || d.name));

    const newMetrics: Record<string, any> = {};

    Object.keys(metrics).forEach(metricKey => {
      const originalMetric = metrics[metricKey];
      
      // 🎯 Use centralized calculation utility
      const calculation = calculateMetricAggregations(displayChartData, metricKey);

      // Preserve all metadata from backend, but update the calculated values
      newMetrics[metricKey] = {
        ...originalMetric, // Keep dataType, symbol, decimalPlaces, preferSum, etc.
        sum: calculation.sum,
        avg: calculation.avg,
        min: calculation.min,
        max: calculation.max,
        count: calculation.count
      };

      console.log(`  📊 KPICards: ${metricKey} → sum=${calculation.sum.toFixed(2)}, avg=${calculation.avg.toFixed(2)}, count=${calculation.count}`);
    });

    return newMetrics;
  }, [metrics, displayChartData]);

  // 🎯 CRITICAL FIX: Use orderedMetricNames to ensure consistent order across all 4 cards
  // Use recalculated metrics or fallback to sample data
  const kpiData = recalculatedMetrics ? (orderedMetricNames || Object.keys(recalculatedMetrics)).map(key => {
    const metric = recalculatedMetrics[key];
    
    // Skip if metric doesn't exist
    if (!metric) {
      console.log(`⚠️ KPICards: Metric "${key}" not found in recalculatedMetrics`);
      return null;
    }
    
    // 🎯 DEBUG: Log ALL metric details to diagnose ROAS issue
    console.log(`📊 KPI METRIC: \"${key}\"`, {
      dataType: metric.dataType,
      symbol: metric.symbol,
      decimalPlaces: metric.decimalPlaces,
      preferSum: metric.preferSum,
      marketingTerm: metric.marketingTerm,
      sum: metric.sum,
      avg: metric.avg,
      count: metric.count
    });
    
    // Generate mini chart data from chartData if available
    const miniChartData = displayChartData.map((item, index) => {
      return {
        value: item[key] || 0,
        index,
        date: item.name || item.date || `D${index + 1}`
      };
    });
    
    // 🎯 NEW: Check if there's enough data for meaningful calculations
    const hasEnoughData = metric.count >= 1;
    const displayType = getDisplayType(key, metric);
    const displayValue = displayType === 'total' ? metric.sum : metric.avg;
    
    // 🎯 If date filter results in no data, show "Data N/A"
    if (!hasEnoughData || isNaN(displayValue)) {
      console.log(`⚠️ No data available for KPI: "${key}" → count=${metric.count}, sum=${metric.sum}, avg=${metric.avg}`);
      
      return {
        title: getMetricDisplayName(key),
        value: 'Data N/A',
        change: 'N/A',
        trend: 'neutral',
        icon: getMetricIcon(key),
        description: 'No data for selected date range',
        miniChartData: []
      };
    }
    
    // 🎯 If value is exactly 0 (not filtered out, but actually 0), show it
    if (displayValue === 0 && hasEnoughData) {
      console.log(`📊 Zero value for KPI: "${key}" → showing as 0`);
      // Continue to show the value normally
    }
    
    // BULLETPROOF: If this is real uploaded data, FORCE N/A (no previous period to compare)
    // Sample data should show calculated percentages to demonstrate tool capabilities
    if (!isSampleData) {
      console.log(`🎯 KPI VALUE (Non-Sample): "${key}" → displayType=${displayType}, sum=${metric.sum}, avg=${metric.avg}, final=${displayValue}`);
      
      // 🎯 NEW: Check if comparison data exists from date range filter
      const hasComparisonData = metric.changePercent !== undefined && !isNaN(metric.changePercent) && isFinite(metric.changePercent);
      
      if (hasComparisonData) {
        console.log(`📊 KPI HAS COMPARISON DATA: \"${key}\" → changePercent=${metric.changePercent}%`);
        
        const changeValue = `${metric.changePercent >= 0 ? '+' : ''}${metric.changePercent.toFixed(1)}%`;
        const trendValue = metric.changePercent >= 0 ? 'up' : 'down';
        
        return {
          title: getMetricDisplayName(key),
          value: formatValue(displayValue, key, metric),
          rawValue: displayValue, // 🎯 NEW: Store raw value for hover tooltip
          displayType: displayType, // 🎯 NEW: Store display type (total/avg)
          change: changeValue,
          trend: trendValue,
          icon: getMetricIcon(key),
          description: `${displayType} • vs. comparison period`,
          miniChartData
        };
      }
      
      // No comparison data available
      return {
        title: getMetricDisplayName(key),
        value: formatValue(displayValue, key, metric),
        rawValue: displayValue, // 🎯 NEW: Store raw value for hover tooltip
        displayType: displayType, // 🎯 NEW: Store display type (total/avg)
        change: 'N/A',
        trend: 'neutral',
        icon: getMetricIcon(key),
        description: `${displayType} • no previous period data`,
        miniChartData
      };
    }
    
    // For sample data, calculate trends normally to demonstrate tool capabilities
    let trend = 0;
    let hasTrend = false;
    
    if (miniChartData.length > 1 && miniChartData[0].value !== 0 && !isNaN(miniChartData[0].value)) {
      trend = (miniChartData[miniChartData.length - 1].value - miniChartData[0].value) / miniChartData[0].value * 100;
      hasTrend = !isNaN(trend) && isFinite(trend);
    }
    
    const changeValue = hasTrend ? `${trend >= 0 ? '+' : ''}${trend.toFixed(1)}%` : 'N/A';
    const trendValue = hasTrend ? (trend >= 0 ? 'up' : 'down') : 'neutral';

    return {
      title: getMetricDisplayName(key),
      value: formatValue(displayValue, key, metric),
      change: changeValue,
      trend: trendValue,
      icon: getMetricIcon(key),
      description: hasTrend ? `${displayType} • vs. previous period` : `${displayType} • no previous period data`,
      miniChartData
    };
  }).filter(Boolean) : [
    {
      title: 'Total Revenue',
      value: '$12,945.67',
      change: '+12.5%',
      trend: 'up',
      icon: Minus,
      description: 'total • vs. previous period',
      miniChartData: [
        { value: 1200, index: 0 },
        { value: 950, index: 1 },
        { value: 2500, index: 2 },
        { value: 1800, index: 3 },
        { value: 2200, index: 4 },
        { value: 2400, index: 5 },
        { value: 2600, index: 6 }
      ]
    },
    {
      title: 'Conversion Rate',
      value: '3.24%',
      change: '+8.2%',
      trend: 'up',
      icon: Plus,
      description: 'avg • vs. previous period',
      miniChartData: [
        { value: 2.1, index: 0 },
        { value: 2.8, index: 1 },
        { value: 3.2, index: 2 },
        { value: 2.9, index: 3 },
        { value: 3.4, index: 4 },
        { value: 3.1, index: 5 },
        { value: 3.24, index: 6 }
      ]
    },
    {
      title: 'Total Clicks',
      value: '8,647',
      change: '+15.7%',
      trend: 'up',
      icon: Minus,
      description: 'total • vs. previous period',
      miniChartData: [
        { value: 250, index: 0 },
        { value: 180, index: 1 },
        { value: 400, index: 2 },
        { value: 300, index: 3 },
        { value: 320, index: 4 },
        { value: 290, index: 5 },
        { value: 275, index: 6 }
      ]
    },
    {
      title: 'Unique Visitors',
      value: '4,291',
      change: '-3.1%',
      trend: 'down',
      icon: Minus,
      description: 'total • vs. previous period',
      miniChartData: [
        { value: 1000, index: 0 },
        { value: 850, index: 1 },
        { value: 1500, index: 2 },
        { value: 1200, index: 3 },
        { value: 1400, index: 4 },
        { value: 1350, index: 5 },
        { value: 1450, index: 6 }
      ]
    }
  ];

  // Initialize ordered data when kpiData changes
  useEffect(() => {
    console.log('🔄 KPICards: kpiData changed, updating orderedKpiData');
    console.log('  - New kpiData titles:', kpiData.map(kpi => kpi.title));
    console.log('  - Available metrics:', availableMetrics);
    
    setOrderedKpiData(kpiData);
    // Initialize metric assignments to match kpiData titles
    if (kpiData.length > 0) {
      setMetricAssignments(kpiData.map(kpi => kpi.title));
    }
  }, [JSON.stringify(kpiData), availableMetrics.join(',')]);

  // 🎯 CRITICAL FIX: Reset ordered KPI data when available metrics change (chart switch)
  // This ensures dropdowns show the correct metrics for the selected chart
  React.useEffect(() => {
    if (availableMetrics.length > 0 && kpiData.length > 0) {
      // Check if kpiData titles match availableMetrics (to detect chart switches)
      const kpiTitles = new Set(kpiData.map(kpi => kpi.title));
      const allKpiTitlesValid = Array.from(kpiTitles).every(title => 
        availableMetrics.includes(title) || title === 'Data N/A'
      );
      
      if (!allKpiTitlesValid) {
        console.log('⚠️ KPICards: Chart switched - metrics mismatch detected');
        console.log('  - KPI titles:', Array.from(kpiTitles));
        console.log('  - Available metrics:', availableMetrics);
        // The first useEffect will handle the update when kpiData recalculates
      }
    }
  }, [availableMetrics.join(','), kpiData.length]);

  // Handler for changing metric on a specific card
  const handleMetricChange = useCallback((cardIndex: number, newMetric: string) => {
    if (!recalculatedMetrics || !chartData) return;
    
    const metric = recalculatedMetrics[newMetric];
    if (!metric) return;

    // Generate mini chart data for the new metric
    const miniChartData = chartData.map((item, index) => {
      // Use the name field if available (which is already formatted for weekly/monthly)
      // Otherwise parse the date field
      let formattedDate: string;
      
      if (item.name && typeof item.name === 'string') {
        // Use the pre-formatted name from grouped data (already in MM/DD format)
        formattedDate = item.name;
      } else if (item.date) {
        // 🎯 FIX: Parse date string and format as MM/DD
        const dateStr = String(item.date);
        
        // Try to parse the date string directly
        if (dateStr.includes('-')) {
          // ISO format: YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss
          const dateParts = dateStr.split('T')[0].split('-');
          if (dateParts.length >= 3) {
            const month = parseInt(dateParts[1], 10).toString().padStart(2, '0');
            const day = parseInt(dateParts[2], 10).toString().padStart(2, '0');
            formattedDate = `${month}/${day}`;
          } else {
            formattedDate = `D${index + 1}`;
          }
        } else if (dateStr.includes('/')) {
          // Already in M/D or M/D/YYYY format - convert to MM/DD
          const dateParts = dateStr.split('/');
          const month = parseInt(dateParts[0], 10).toString().padStart(2, '0');
          const day = parseInt(dateParts[1], 10).toString().padStart(2, '0');
          formattedDate = `${month}/${day}`;
        } else {
          // Fallback to Date object
          const date = new Date(item.date);
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const day = date.getDate().toString().padStart(2, '0');
          formattedDate = `${month}/${day}`;
        }
      } else {
        formattedDate = `D${index + 1}`;
      }
      
      return {
        value: item[newMetric] || 0,
        index,
        date: formattedDate
      };
    });

    // Calculate trend for the new metric
    let trend = 0;
    let hasTrend = false;
    
    if (miniChartData.length > 1 && miniChartData[0].value !== 0 && !isNaN(miniChartData[0].value)) {
      trend = (miniChartData[miniChartData.length - 1].value - miniChartData[0].value) / miniChartData[0].value * 100;
      hasTrend = !isNaN(trend) && isFinite(trend);
    }

    const displayType = getDisplayType(newMetric, metric);
    const displayValue = displayType === 'total' ? metric.sum : metric.avg;
    
    const changeValue = hasTrend ? `${trend >= 0 ? '+' : ''}${trend.toFixed(1)}%` : 'N/A';
    const trendValue = hasTrend ? (trend >= 0 ? 'up' : 'down') : 'neutral';

    const newKpiData = {
      title: getMetricDisplayName(newMetric),
      value: formatValue(displayValue, newMetric, metric),
      change: changeValue,
      trend: trendValue,
      icon: getMetricIcon(newMetric),
      description: hasTrend ? `${displayType} • vs. previous period` : `${displayType} • no previous period data`,
      miniChartData
    };

    // Update the card at the specific index
    setOrderedKpiData((prevCards) => {
      const newCards = [...prevCards];
      newCards[cardIndex] = newKpiData;
      return newCards;
    });

    console.log(`✅ Metric changed for card ${cardIndex}: ${newMetric}`);
  }, [recalculatedMetrics, chartData, isSampleData]);

  // Callback for moving cards
  const moveCard = useCallback((dragIndex: number, hoverIndex: number) => {
    setOrderedKpiData((prevCards) => {
      const newCards = [...prevCards];
      const dragCard = newCards[dragIndex];
      newCards.splice(dragIndex, 1);
      newCards.splice(hoverIndex, 0, dragCard);
      return newCards;
    });
  }, []);

  // Callback for removing a card
  const removeCard = useCallback((cardIndex: number) => {
    setOrderedKpiData((prevCards) => {
      const newCards = [...prevCards];
      newCards.splice(cardIndex, 1);
      return newCards;
    });
  }, []);

  const getGridCols = (count: number) => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2";
    if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    if (count === 4) return "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";
    // For 5+ cards: 1 col on mobile, 2 on tablet, 3 on desktop, 4 on wide screens
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  };

  // Prepare data for bar chart view
  const barChartData = orderedKpiData.map(kpi => ({
    name: kpi.title,
    value: parseFloat(kpi.value.replace(/[^0-9.-]+/g, "")) || 0,
    trend: kpi.trend
  }));

  if (displayMode === 'bar') {
    return (
      <DndProvider backend={HTML5Backend}>
        {/* Individual Black Bar Charts - Elon Musk Style with Drag & Drop */}
        <div className={`grid ${getGridCols(orderedKpiData.length)} gap-4`}>
          {orderedKpiData.map((kpi, index) => {
            return (
              <DraggableBarCard 
                key={`${kpi.title}-${index}`} 
                kpi={kpi} 
                index={index} 
                moveCard={moveCard} 
                metrics={metrics} 
                formatValue={formatValue}
                onMetricChange={handleMetricChange}
                availableMetrics={availableMetrics}
                removeCard={removeCard}
              />
            );
          })}
        </div>
      </DndProvider>
    );
  }

  if (displayMode === 'table') {
    return (
      /* Table View */
      <KPIComparisonTable
        metrics={recalculatedMetrics}
        chartData={displayChartData}
        isSampleData={isSampleData}
      />
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      {/* Cards View with Drag and Drop */}
      <div className={`grid ${getGridCols(orderedKpiData.length)} gap-4`}>
        {orderedKpiData.map((kpi, index) => (
          <DraggableKPICard
            key={`${kpi.title}-${index}`}
            kpi={kpi}
            index={index}
            moveCard={moveCard}
            metrics={metrics}
            onMetricChange={handleMetricChange}
            availableMetrics={availableMetrics}
            removeCard={removeCard}
          />
        ))}
      </div>
    </DndProvider>
  );
}

// 🎯 PERFORMANCE: Memoize KPICards to prevent re-renders during annotation drawing
export default React.memo(KPICards, (prevProps, nextProps) => {
  // Only re-render if these specific props change
  return (
    prevProps.metrics === nextProps.metrics &&
    prevProps.chartData === nextProps.chartData &&
    prevProps.isSampleData === nextProps.isSampleData &&
    prevProps.displayMode === nextProps.displayMode &&
    prevProps.orderedMetricNames === nextProps.orderedMetricNames
  );
});