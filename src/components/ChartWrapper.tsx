import React from 'react';
import MultiLineChart from './MultiLineChart';

interface ChartWrapperProps {
  chart: {
    id?: string; // 🎯 NEW: Unique chart ID for annotations
    data: any[];
    dateRange?: { from: Date | undefined; to: Date | undefined };
    availableMetrics: string[];
    selectedMetrics: string[];
    metricMetadata: Record<string, any>;
    analysisId?: string;
    selectedIcon?: string; // 🎯 NEW: Icon identifier (e.g., 'instagram', 'tiktok')
  };
  index: number;
  events?: any[];
  hoveredEventId?: string | null;
  onEventHover?: (eventId: string | null) => void;
  correlationVisible?: boolean;
  onCorrelationVisibilityChange?: (visible: boolean) => void;
  onMetricToggle: (metrics: string[]) => void;
  globalDateRange?: { from: Date | undefined; to: Date | undefined }; // 🌍 NEW: Global date filter
  isAnnotationMode?: boolean; // 🎯 NEW: Chart annotation mode
  onAnnotationModeChange?: (mode: boolean) => void; // 🎯 NEW: Annotation mode change handler
  annotationTool?: 'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null; // 🎯 NEW: Global annotation tool
  annotationColor?: string; // 🎯 NEW: Global annotation color
  showAnnotationToolbar?: boolean; // 🎯 NEW: Whether to show toolbar
  refreshKey?: number; // 🎯 NEW: Force refresh annotations
}

// 🎯 Map event platform labels to chart icon keys
const mapPlatformToIconKey = (platformLabel: string): string => {
  const lowerPlatform = platformLabel.toLowerCase();
  const mapping: Record<string, string> = {
    'instagram': 'instagram',
    'facebook': 'meta',
    'tiktok': 'tiktok',
    'google ads': 'google-ads',
    'linkedin': 'linkedin',
    'twitter': 'twitter',
    'youtube': 'youtube',
    'reddit': 'reddit',
    'pinterest': 'pinterest',
    'snapchat': 'snapchat',
  };
  
  // Try exact match first
  if (mapping[lowerPlatform]) {
    return mapping[lowerPlatform];
  }
  
  // Try partial match
  for (const [key, value] of Object.entries(mapping)) {
    if (lowerPlatform.includes(key) || key.includes(lowerPlatform)) {
      return value;
    }
  }
  
  return 'default';
};

// Helper function to parse dates without timezone shifts
const parseDateSafely = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  
  // Handle MM/DD/YYYY format
  if (dateStr.includes('/')) {
    const dateParts = dateStr.split('/');
    if (dateParts.length === 3) {
      const [month, day, year] = dateParts;
      // 🎯 CRITICAL FIX: Create date at noon LOCAL time to avoid timezone shifts (matches MultiChartManager)
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
    }
  }
  
  // Handle ISO format (YYYY-MM-DD)
  if (dateStr.includes('-')) {
    const [year, month, day] = dateStr.split('T')[0].split('-');
    // 🎯 CRITICAL FIX: Create date at noon LOCAL time to avoid timezone shifts (matches MultiChartManager)
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
  }
  
  return new Date(dateStr);
};

// 🎯 CRITICAL FIX: Normalize Date object to UTC date-only (removes time component)
// Use LOCAL date components, not UTC components (matches MultiChartManager)
const normalizeToUTCDate = (date: Date): Date => {
  return new Date(Date.UTC(
    date.getFullYear(),      // Use getFullYear() instead of getUTCFullYear()
    date.getMonth(),          // Use getMonth() instead of getUTCMonth()
    date.getDate(),           // Use getDate() instead of getUTCDate()
    0, 0, 0, 0                // Start of day in UTC
  ));
};

// 🎯 CRITICAL FIX: Normalize "to" date to END of day for inclusive filtering
const normalizeToEndOfDay = (date: Date): Date => {
  return new Date(Date.UTC(
    date.getFullYear(),      // Use getFullYear() instead of getUTCFullYear()
    date.getMonth(),          // Use getMonth() instead of getUTCMonth()
    date.getDate(),           // Use getDate() instead of getUTCDate()
    23, 59, 59, 999          // End of day in UTC
  ));
};

// 🎯 Separate component for each chart to have independent memoization
export const ChartWrapper = React.memo(({
  chart,
  index,
  events,
  hoveredEventId,
  onEventHover,
  correlationVisible,
  onCorrelationVisibilityChange,
  onMetricToggle,
  globalDateRange,
  isAnnotationMode,
  onAnnotationModeChange,
  annotationTool,
  annotationColor,
  showAnnotationToolbar,
  refreshKey
}: ChartWrapperProps) => {
  
  // 🎯 Filter data based on individual chart date range (priority) or global date range
  // This memo recalculates when global date range OR chart's data/dateRange changes
  const filteredData = React.useMemo(() => {
    // 🎯 PRIORITY: Individual chart date range overrides global date range
    // This allows users to customize individual charts while having a global default
    const effectiveDateRange = (chart.dateRange && (chart.dateRange.from || chart.dateRange.to))
      ? chart.dateRange
      : globalDateRange;
    
    if (!effectiveDateRange || (!effectiveDateRange.from && !effectiveDateRange.to)) {
      return chart.data;
    }

    const filtered = chart.data.filter(item => {
      if (!item.date) return false; // 🎯 Exclude items without dates when filtering

      const itemDate = parseDateSafely(item.date);
      const normalizedItemDate = normalizeToUTCDate(itemDate);
      
      const normalizedFromDate = effectiveDateRange!.from 
        ? normalizeToUTCDate(effectiveDateRange!.from)
        : null;
      const normalizedToDate = effectiveDateRange!.to 
        ? normalizeToEndOfDay(effectiveDateRange!.to)
        : null;

      const isAfterStart = !normalizedFromDate || normalizedItemDate >= normalizedFromDate;
      const isBeforeEnd = !normalizedToDate || normalizedItemDate <= normalizedToDate;

      return isAfterStart && isBeforeEnd;
    });

    return filtered;
  }, [chart.data, chart.dateRange?.from, chart.dateRange?.to, globalDateRange?.from, globalDateRange?.to]);

  // 🎯 Filter events based on chart's platform icon
  const filteredEvents = React.useMemo(() => {
    console.log('🔍 [EVENT FILTER START]', {
      chartIndex: index,
      chartIcon: chart.selectedIcon,
      totalEvents: events?.length || 0,
      allEvents: events?.map(e => ({ 
        title: e.title, 
        platform: e.labels?.[0],
        allLabels: e.labels,
        startDate: e.startDate,
        endDate: e.endDate
      }))
    });
    
    if (!events || events.length === 0) {
      console.log('⚠️ [EVENT FILTER] No events to filter');
      return [];
    }
    
    if (!chart.selectedIcon || chart.selectedIcon === 'default') {
      // If no platform selected or default, show all events
      console.log('✅ [EVENT FILTER] Default icon - showing ALL events:', events.length);
      return events;
    }
    
    // Get the chart's icon key
    const chartIconKey = chart.selectedIcon.toLowerCase();
    console.log('🎯 [EVENT FILTER] Chart icon key:', chartIconKey);
    
    // Filter events where the platform label matches the chart's icon
    const filtered = events.filter(event => {
      if (!event.labels || event.labels.length === 0) {
        console.log('⚠️ [EVENT FILTER] Event has no labels:', event.title);
        return false;
      }
      const eventPlatform = event.labels[0]; // Platform is stored in labels[0]
      const eventIconKey = mapPlatformToIconKey(eventPlatform);
      
      const isMatch = chartIconKey === eventIconKey;
      console.log(`${isMatch ? '✅' : '❌'} [EVENT FILTER]`, 
        'Event:', event.title,
        '| Platform:', eventPlatform,
        '| Event Icon Key:', eventIconKey,
        '| Chart Icon Key:', chartIconKey,
        '| Match:', isMatch
      );
      
      return isMatch;
    });
    
    console.log('📊 [EVENT FILTER RESULT] Chart:', chartIconKey, '| Filtered:', filtered.length, 'events', filtered.map(e => e.title));
    
    return filtered;
  }, [events, chart.selectedIcon, index]);

  // Debug annotation mode
  React.useEffect(() => {
    console.log('🎨 [ChartWrapper] Annotation mode changed:', {
      index,
      isAnnotationMode,
      chartId: chart.analysisId
    });
  }, [isAnnotationMode, index, chart.analysisId]);

  return (
    <MultiLineChart
      data={filteredData}
      availableMetrics={chart.availableMetrics}
      selectedMetrics={chart.selectedMetrics}
      onMetricToggle={onMetricToggle}
      events={filteredEvents}
      hoveredEventId={hoveredEventId}
      onEventHover={onEventHover}
      metricMetadata={chart.metricMetadata}
      correlationVisible={index === 0 ? correlationVisible : false}
      onCorrelationVisibilityChange={index === 0 ? onCorrelationVisibilityChange : undefined}
      chartId={chart.id} // 🎯 NEW: Pass unique chart ID for annotations
      analysisId={chart.analysisId}
      isAnnotationMode={isAnnotationMode}
      onAnnotationModeChange={onAnnotationModeChange}
      annotationTool={annotationTool}
      annotationColor={annotationColor}
      showAnnotationToolbar={showAnnotationToolbar}
      refreshKey={refreshKey}
    />
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if these specific props change
  return (
    prevProps.chart.data === nextProps.chart.data &&
    prevProps.chart.dateRange?.from === nextProps.chart.dateRange?.from &&
    prevProps.chart.dateRange?.to === nextProps.chart.dateRange?.to &&
    prevProps.chart.selectedMetrics === nextProps.chart.selectedMetrics &&
    prevProps.chart.availableMetrics === nextProps.chart.availableMetrics &&
    prevProps.chart.selectedIcon === nextProps.chart.selectedIcon &&
    prevProps.hoveredEventId === nextProps.hoveredEventId &&
    prevProps.correlationVisible === nextProps.correlationVisible &&
    prevProps.events === nextProps.events &&
    prevProps.globalDateRange?.from === nextProps.globalDateRange?.from &&
    prevProps.globalDateRange?.to === nextProps.globalDateRange?.to &&
    prevProps.isAnnotationMode === nextProps.isAnnotationMode &&
    prevProps.refreshKey === nextProps.refreshKey
  );
});

ChartWrapper.displayName = 'ChartWrapper';