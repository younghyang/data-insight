import React, { useState, useRef, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Upload, Plus, X, Minimize2, Maximize2, Calendar as CalendarIcon, Image as ImageIcon, ChevronDown, Pencil } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import * as PlatformIconsModule from './PlatformIcons';
import MultiLineChart from './MultiLineChart';
import { ChartWrapper } from './ChartWrapper';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { motion, AnimatePresence } from 'motion/react';
import { DateRangePicker } from './DateRangePicker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

interface ChartData {
  id: string;
  fileName: string;
  data: any[];
  availableMetrics: string[];
  selectedMetrics: string[];
  metricMetadata: Record<string, any>;
  isMinimized: boolean;
  analysisId?: string;
  dateRange?: { from: Date | undefined; to: Date | undefined };
  comparisonRange?: { from: Date | undefined; to: Date | undefined };
  selectedIcon?: string; // Icon identifier for the chart (e.g., 'google-ads', 'meta', 'instagram')
  isAnnotationMode?: boolean; // 🎯 NEW: Track annotation mode for each chart
}

interface MultiChartManagerProps {
  initialChart: ChartData;
  initialAdditionalCharts?: ChartData[]; // 🎯 NEW: Additional charts to load on mount
  events?: any[];
  hoveredEventId?: string | null;
  onEventHover?: (eventId: string | null) => void;
  correlationVisible?: boolean;
  onCorrelationVisibilityChange?: (visible: boolean) => void;
  onPrimaryMetricToggle?: (metrics: string[]) => void;
  onChartSelect?: (chartId: string, chartData: any[], chartMetrics: Record<string, any>, availableMetrics?: string[]) => void;
  selectedChartId?: string;
  onChartsChange?: (charts: ChartData[]) => void;
  globalDateRange?: { from: Date | undefined; to: Date | undefined }; // 🎯 NEW: Global date filter
  onMinimizeAll?: () => void; // 🎯 NEW: Callback to expose minimize all functionality
  globalAnnotationMode?: boolean; // 🎯 NEW: Global annotation mode control
  globalAnnotationTool?: 'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null; // 🎯 NEW: Global annotation tool
  globalAnnotationColor?: string; // 🎯 NEW: Global annotation color
  refreshKey?: number; // 🎯 NEW: Force refresh annotations
}

export function MultiChartManager({
  initialChart,
  initialAdditionalCharts = [], // 🎯 NEW: Additional charts to load on mount
  events = [],
  hoveredEventId,
  onEventHover,
  correlationVisible = false,
  onCorrelationVisibilityChange,
  onPrimaryMetricToggle,
  onChartSelect,
  selectedChartId = 'primary-chart',
  onChartsChange,
  globalDateRange, // 🎯 NEW: Global date filter
  onMinimizeAll, // 🎯 NEW: Callback to expose minimize all functionality
  globalAnnotationMode, // 🎯 NEW: Global annotation mode control
  globalAnnotationTool, // 🎯 NEW: Global annotation tool
  globalAnnotationColor, // 🎯 NEW: Global annotation color
  refreshKey // 🎯 NEW: Force refresh annotations
}: MultiChartManagerProps) {
  const { addNotification } = useNotification();
  const [charts, setCharts] = useState<ChartData[]>([initialChart, ...initialAdditionalCharts]);
  const hasInitializedAdditionalCharts = useRef(false);
  
  // 🎯 Initialize additional charts when they become available (after data loads)
  useEffect(() => {
    if (initialAdditionalCharts.length > 0 && !hasInitializedAdditionalCharts.current) {
      console.log('🎨 Initializing additional charts:', initialAdditionalCharts.length);
      hasInitializedAdditionalCharts.current = true;
      setCharts([initialChart, ...initialAdditionalCharts]);
    }
  }, [initialAdditionalCharts, initialChart]);
  
  // 🎯 UPDATED: Don't force all charts into annotation mode - let each chart control its own mode
  // The global toolbar will be shown when globalAnnotationMode is true, but charts annotate independently
  useEffect(() => {
    if (globalAnnotationMode !== undefined) {
      console.log('🎨 Global annotation toolbar is now:', globalAnnotationMode ? 'visible' : 'hidden');
      // Don't sync annotation mode to all charts - let them manage independently
      // This allows users to annotate one chart without affecting others
    }
  }, [globalAnnotationMode]);
  
  // 🎨 Ensure all charts have a selectedIcon (for backwards compatibility)
  useEffect(() => {
    setCharts(prevCharts => prevCharts.map(chart => ({
      ...chart,
      selectedIcon: chart.selectedIcon || 'default',
      isAnnotationMode: chart.isAnnotationMode ?? false // Ensure it's explicitly false
    })));
  }, []);
  
  const [uploadingIndices, setUploadingIndices] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingChartIndex, setPendingChartIndex] = useState<number | null>(null);
  const [hasLoadedPendingFiles, setHasLoadedPendingFiles] = useState(false);
  const [showAddChartDialog, setShowAddChartDialog] = useState(false);
  const lastKPIUpdateRef = useRef<{ data: any[], dateRange: any }>({ data: [], dateRange: null });
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [isAddChartVisible, setIsAddChartVisible] = useState(true); // Toggle for Add Chart section
  const [openIconDropdown, setOpenIconDropdown] = useState<number | null>(null); // Track which chart's icon dropdown is open
  const iconDropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>({}); // Refs for each dropdown container
  
  // 🎯 NEW: Track previous global date range to detect changes
  const prevGlobalDateRangeRef = useRef<{ from: Date | undefined; to: Date | undefined } | undefined>(undefined);
  
  // 🎯 NEW: Throttle chart clicks to prevent glitchy rapid switching
  const lastClickTimeRef = useRef<number>(0);
  const CLICK_THROTTLE_MS = 200; // Minimum time between chart clicks

  const MAX_CHARTS = 4;
  const PLATFORM_ICONS = PlatformIconsModule.PLATFORM_ICONS;

  // 🎯 Click-outside detection for icon dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openIconDropdown === null) return;
      
      const dropdownContainer = iconDropdownRefs.current[openIconDropdown];
      if (dropdownContainer && !dropdownContainer.contains(event.target as Node)) {
        setOpenIconDropdown(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openIconDropdown]);

  // 🎯 REMOVED: Old primary chart initialization moved to after getFilteredChartData is defined
  // This ensures all charts use consistent filtering logic

  // 🎯 Helper function to parse dates without timezone shifts - matches PerformanceReportUpdated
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

    // Handle ISO format (YYYY-MM-DD)
    if (dateStr.includes('-')) {
      const [year, month, day] = dateStr.split('T')[0].split('-');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
    }

    return new Date(dateStr);
  };

  // 🎯 Helper: Calculate first week (Monday to Sunday) from chart data - MATCHES PRIMARY CHART
  const calculateFirstWeek = (chartData: any[]): { from: Date; to: Date } | null => {
    if (!chartData || chartData.length === 0) {
      return null;
    }

    // Find the earliest date in the data
    let earliestDate: Date | null = null;
    chartData.forEach(item => {
      if (item.date) {
        const date = parseDateSafely(item.date);
        if (!earliestDate || date < earliestDate) {
          earliestDate = date;
        }
      }
    });

    if (!earliestDate) {
      return null;
    }

    // Find the Monday of the week containing the earliest date
    const dayOfWeek = earliestDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const monday = new Date(earliestDate);
    
    // Calculate days to go back to get to Monday
    // If Sunday (0), go back 6 days. If Monday (1), stay. If Tuesday (2), go back 1 day, etc.
    const daysToGoBack = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    monday.setDate(earliestDate.getDate() - daysToGoBack);
    monday.setHours(0, 0, 0, 0);

    // Calculate Sunday of that week (Monday + 6 days)
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    console.log('📅 First week calculated (Mon-Sun):', {
      earliestDate: earliestDate.toLocaleDateString(),
      firstMonday: monday.toLocaleDateString(),
      lastSunday: sunday.toLocaleDateString(),
      daysIncluded: 7
    });

    return { from: monday, to: sunday };
  };

  // 🎯 Normalize Date object to UTC date-only (removes time component)
  const normalizeToUTCDate = (date: Date): Date => {
    // 🎯 CRITICAL FIX: Use LOCAL date components, not UTC components
    // The DateRangePicker gives us dates in local timezone (e.g., Aug 3 2025 at 00:00 local)
    // We need to create a UTC date that represents the SAME calendar day
    return new Date(Date.UTC(
      date.getFullYear(),      // Use getFullYear() instead of getUTCFullYear()
      date.getMonth(),          // Use getMonth() instead of getUTCMonth()
      date.getDate(),           // Use getDate() instead of getUTCDate()
      0, 0, 0, 0                // Start of day in UTC
    ));
  };

  // 🎯 CRITICAL FIX: Normalize "to" date to END of day for inclusive filtering
  const normalizeToEndOfDay = (date: Date): Date => {
    // 🎯 CRITICAL FIX: Use LOCAL date components, not UTC components
    return new Date(Date.UTC(
      date.getFullYear(),      // Use getFullYear() instead of getUTCFullYear()
      date.getMonth(),          // Use getMonth() instead of getUTCMonth()
      date.getDate(),           // Use getDate() instead of getUTCDate()
      23, 59, 59, 999          // End of day in UTC
    ));
  };

  // 🎯 NEW: Load pending CSV files from upload interface on mount
  useEffect(() => {
    if (hasLoadedPendingFiles) return; // Only run once

    const loadPendingFiles = async () => {
      // 🎯 NEW: Check for pre-analyzed data first (instant loading)
      const additionalAnalysesStr = localStorage.getItem('additionalAnalyses');
      if (additionalAnalysesStr) {
        try {
          const additionalAnalyses = JSON.parse(additionalAnalysesStr);
          console.log(`📊 Loading ${additionalAnalyses.length} pre-analyzed charts instantly...`);
          
          setHasLoadedPendingFiles(true);
          
          // Create charts from pre-analyzed data
          const newCharts = additionalAnalyses.map((analysis: any, i: number) => {
            const chartData = analysis.analysis.chartData || [];
            const metrics = analysis.analysis.metricOrder && Array.isArray(analysis.analysis.metricOrder)
              ? analysis.analysis.metricOrder
              : Object.keys(analysis.analysis.metrics || {});
            const selectedMetrics = metrics.slice(0, Math.min(4, metrics.length));
            
            console.log(`📊 Creating chart for ${analysis.fileName} with ${chartData.length} data points`);
            
            return {
              id: `chart-${Date.now()}-${i}-${Math.random()}`,
              fileName: analysis.fileName,
              data: chartData,
              availableMetrics: metrics,
              selectedMetrics: selectedMetrics,
              metricMetadata: analysis.analysis.metrics,
              analysisId: analysis.analysisId,
              dateRange: { from: undefined, to: undefined },
              isMinimized: false,
              selectedIcon: 'default'
            };
          });
          
          // Add all charts at once
          setCharts(prevCharts => [...prevCharts, ...newCharts]);
          
          // Clear the stored data
          localStorage.removeItem('additionalAnalyses');
          
          // Charts loaded silently - no notification needed for minor UI action
          return;
        } catch (error) {
          console.error('Error loading pre-analyzed data:', error);
        }
      }
      
      // 🎯 FALLBACK: Load from pending files (old flow)
      const pendingFiles = (window as any).__pendingCsvFiles as File[] | undefined;
      
      if (!pendingFiles || pendingFiles.length === 0) {
        console.log('📊 No pending CSV files to load');
        return;
      }

      console.log(`📊 Loading ${pendingFiles.length} pending CSV file(s)...`);
      setHasLoadedPendingFiles(true);

      // 🎯 CRITICAL FIX: Don't pre-create empty slots. Create charts on successful upload.
      // Upload each file sequentially to avoid index issues
      for (let i = 0; i < pendingFiles.length; i++) {
        const file = pendingFiles[i];

        try {
          console.log(`📤 Uploading ${file.name}...`);

          const formData = new FormData();
          formData.append('csv_file', file);

          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/upload-csv`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`,
              },
              body: formData
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to upload file');
          }

          const result = await response.json();
          
          // Process the data
          const chartData = result.analysis.chartData || [];
          // 🎯 USE metricOrder TO PRESERVE CSV COLUMN ORDER
          const metrics = result.analysis.metricOrder && Array.isArray(result.analysis.metricOrder)
            ? result.analysis.metricOrder  // Use backend's ordered list (preserves CSV column order)
            : Object.keys(result.analysis.metrics || {});  // Fallback to Object.keys
          const selectedMetrics = metrics.slice(0, Math.min(4, metrics.length));

          // 🎯 DEBUG: Log what dates we received from backend
          const sampleDates = chartData.slice(0, 5).map((item: any) => item.date);
          console.log('='.repeat(80));
          console.log(`📊 RECEIVED CHART DATA FROM BACKEND FOR: ${file.name}`);
          console.log(`📊 File name: ${file.name}`);
          console.log(`📊 Data point count: ${chartData.length}`);
          console.log(`📊 Sample dates (first 5):`, sampleDates);
          console.log(`📊 First date:`, chartData[0]?.date);
          console.log(`📊 Last date:`, chartData[chartData.length - 1]?.date);
          
          // 🚨 SPECIAL TRACKING FOR 3.csv
          if (file.name === '3.csv') {
            console.log(`🚨🚨🚨 FILE "3.csv" DETECTED 🚨🚨🚨`);
            console.log(`Data received for 3.csv:`, chartData.slice(0, 3));
            console.log(`Metrics for 3.csv:`, metrics);
          }
          
          console.log('='.repeat(80));

          // 🎯 NEW: Calculate first week (Monday-Sunday) for default date range
          const firstWeek = calculateFirstWeek(chartData);
          console.log(`📅 Calculated first week for ${file.name}:`, {
            firstWeek,
            from: firstWeek?.from?.toISOString(),
            to: firstWeek?.to?.toISOString(),
            fileIndex: i,
            fileName: file.name
          });
          
          // 🚨 SPECIAL TRACKING FOR 3.csv
          if (file.name === '3.csv') {
            console.log(`🚨🚨🚨 CALCULATED DATE RANGE FOR "3.csv" 🚨🚨🚨`);
            console.log(`First week from: ${firstWeek?.from?.toISOString()}`);
            console.log(`First week to: ${firstWeek?.to?.toISOString()}`);
            console.log(`First data point date: ${chartData[0]?.date}`);
            console.log(`Last data point date: ${chartData[chartData.length - 1]?.date}`);
          }

          // 🎯 CRITICAL FIX: Create new chart with unique ID
          const newChartId = `chart-${Date.now()}-${i}-${Math.random()}`;
          const newChart: ChartData = {
            id: newChartId,
            fileName: file.name,
            data: chartData,
            availableMetrics: metrics,
            selectedMetrics: selectedMetrics,
            metricMetadata: result.analysis.metrics,
            analysisId: result.analysisId,
            dateRange: { from: undefined, to: undefined },
            isMinimized: false,
            selectedIcon: 'default'
          };
          
          console.log(`📅 NEW CHART CREATED for ${file.name}:`, {
            id: newChart.id,
            fileName: newChart.fileName,
            dateRange: newChart.dateRange,
            dateRangeFrom: newChart.dateRange?.from?.toISOString(),
            dateRangeTo: newChart.dateRange?.to?.toISOString(),
            dataLength: newChart.data.length,
            fileIndex: i
          });

          // Add chart to state
          setCharts(prevCharts => {
            const newCharts = [...prevCharts, newChart];
            const newChartIndex = newCharts.length - 1;
            console.log(`📊 Adding chart ${newChartId} for ${file.name}`, {
              previousChartsCount: prevCharts.length,
              newChartsCount: newCharts.length,
              newChartIndex: newChartIndex,
              fileLoopIndex: i,
              isThirdChart: newChartIndex === 2,
              newChart: {
                id: newChart.id,
                fileName: newChart.fileName,
                dateRange: newChart.dateRange,
                dateRangeFrom: newChart.dateRange?.from?.toISOString(),
                dateRangeTo: newChart.dateRange?.to?.toISOString()
              },
              allCharts: newCharts.map((c, idx) => ({
                index: idx,
                id: c.id,
                fileName: c.fileName,
                dateRange: c.dateRange,
                dateRangeFrom: c.dateRange?.from?.toISOString(),
                dateRangeTo: c.dateRange?.to?.toISOString()
              }))
            });
            
            // 🎯 EXTRA DEBUG: Special logging for third chart (index 2)
            if (newChartIndex === 2) {
              console.log(`🔴🔴🔴 THIRD CHART (INDEX 2) ADDED 🔴🔴🔴`);
              console.log(`File name: ${file.name}`);
              console.log(`Date range:`, newChart.dateRange);
              console.log(`Date range FROM: ${newChart.dateRange?.from?.toISOString()}`);
              console.log(`Date range TO: ${newChart.dateRange?.to?.toISOString()}`);
              console.log(`Data length: ${newChart.data.length}`);
              console.log(`First data point date: ${newChart.data[0]?.date}`);
              console.log(`Last data point date: ${newChart.data[newChart.data.length - 1]?.date}`);
            }
            
            return newCharts;
          });

          // 🎯 DISABLED AUTO-FILTER: Commenting out to avoid race conditions
          // if (firstWeek) {
          if (false && firstWeek) {
            console.log(`🎯 Auto-applying Mon-Sun filter for ${file.name} with ID ${newChartId}...`, {
              dateRange: {
                from: firstWeek.from.toLocaleDateString(),
                to: firstWeek.to.toLocaleDateString()
              }
            });
            // Use setTimeout to ensure state update has completed, stagger by file index
            setTimeout(() => {
              // 🎯 CRITICAL FIX: Look up chart by ID fresh right before calling handler
              console.log(`🔍 Looking up chart with ID ${newChartId} to apply date filter...`);
              
              setCharts(currentCharts => {
                const freshIndex = currentCharts.findIndex(c => c.id === newChartId);
                
                if (freshIndex >= 0 && currentCharts[freshIndex]?.fileName === file.name) {
                  console.log(`✅ Found chart "${file.name}" at index ${freshIndex}. Applying date filter now...`);
                  
                  // Use queueMicrotask to call handleDateRangeChange outside React's render cycle
                  queueMicrotask(() => {
                    handleDateRangeChange(freshIndex, firstWeek);
                  });
                } else {
                  console.warn(`⚠️ Chart with ID ${newChartId} not found in array of ${currentCharts.length} charts. Skipping auto-filter.`);
                }
                return currentCharts; // Return unchanged to avoid re-render
              });
            }, 200 + (i * 100)); // Stagger the calls to avoid race conditions
          }

          console.log(`✅ ${file.name} uploaded successfully`);
        } catch (error) {
          console.error(`Error uploading ${file.name}:`, error);
          addNotification('error', `Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Clear pending files after loading
      (window as any).__pendingCsvFiles = undefined;
      localStorage.removeItem('additionalCsvFiles');
      
      // Files loaded silently - no notification needed
    };

    // Run after a small delay to ensure component is mounted
    setTimeout(() => {
      loadPendingFiles();
    }, 500);
  }, [hasLoadedPendingFiles]);

  // Update primary chart when initialChart changes (e.g., date range updates)
  useEffect(() => {
    // console.log('🔥🔥🔥 PRIMARY CHART SYNC useEffect TRIGGERED 🔥🔥🔥');
    // console.log('📊 initialChart.data.length:', initialChart.data?.length);
    // console.log('📊 initialChart.fileName:', initialChart.fileName);
    // console.log('📊 initialChart.dateRange:', initialChart.dateRange);
    
    setCharts(prevCharts => {
      // 🎯 Check if update is actually needed to prevent infinite loops
      const currentPrimaryChart = prevCharts[0];
      const dataChanged = currentPrimaryChart.data !== initialChart.data;
      const selectedMetricsChanged = JSON.stringify(currentPrimaryChart.selectedMetrics) !== JSON.stringify(initialChart.selectedMetrics);
      const availableMetricsChanged = JSON.stringify(currentPrimaryChart.availableMetrics) !== JSON.stringify(initialChart.availableMetrics);
      const dateRangeChanged = JSON.stringify(currentPrimaryChart.dateRange) !== JSON.stringify(initialChart.dateRange);
      
      // Only update if something actually changed
      if (!dataChanged && !selectedMetricsChanged && !availableMetricsChanged && !dateRangeChanged) {
        // console.log('📊 MultiChartManager: No changes detected, skipping update');
        return prevCharts; // Return same reference to prevent re-render
      }
      
      // console.log('��� MultiChartManager: Updating primary chart', {
      //   dataChanged,
      //   selectedMetricsChanged,
      //   availableMetricsChanged,
      //   dateRangeChanged
      // });
      
      const newCharts = [...prevCharts];
      // 🎯 CRITICAL FIX: Don't sync dateRange from initialChart - let chart[0] manage its own
      // This allows independent date filters to work on chart 0 just like other charts
      const { dateRange: _, comparisonRange: __, ...initialChartWithoutDateRange } = initialChart;
      
      newCharts[0] = {
        ...newCharts[0],
        ...initialChartWithoutDateRange,
        // Preserve the current dateRange, comparisonRange, and isMinimized (don't overwrite from initialChart)
        dateRange: currentPrimaryChart.dateRange,
        comparisonRange: currentPrimaryChart.comparisonRange,
        isMinimized: currentPrimaryChart.isMinimized,
        id: newCharts[0].id // Keep the existing ID
      };
      return newCharts;
    });
  }, [initialChart.data, initialChart.selectedMetrics, initialChart.availableMetrics]);

  // 🎯 NEW: Auto-apply date filter for primary chart when it gets a dateRange
  useEffect(() => {
    const primaryChart = charts[0];
    
    // Check if primary chart has a dateRange that should be applied
    if (primaryChart?.dateRange?.from && primaryChart?.dateRange?.to && 
        primaryChart.data && primaryChart.data.length > 0) {
      
      console.log('🎯 PRIMARY CHART: Auto-applying date filter...', {
        chartId: primaryChart.id,
        fileName: primaryChart.fileName,
        dateRange: {
          from: primaryChart.dateRange.from.toLocaleDateString(),
          to: primaryChart.dateRange.to.toLocaleDateString()
        },
        dataLength: primaryChart.data.length,
        firstDate: primaryChart.data[0]?.date,
        lastDate: primaryChart.data[primaryChart.data.length - 1]?.date
      });
      
      // 🎯 DISABLED AUTO-FILTER: Commenting out to avoid race conditions
      // Use setTimeout to ensure state is fully updated
      setTimeout(() => {
        // DISABLED - was causing race conditions
        console.log('⚠️ Skipping auto-apply date filter for primary chart to avoid race conditions.');
      }, 100);
    }
  }, [charts[0]?.dateRange?.from, charts[0]?.dateRange?.to, charts[0]?.data?.length]);

  // 🎯 NEW: Notify parent when charts change
  useEffect(() => {
    if (onChartsChange) {
      onChartsChange(charts);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charts]); // Only depend on charts, not onChartsChange to avoid infinite loop

  // 🎯 NEW: Expose toggle all function to parent
  useEffect(() => {
    if (onMinimizeAll) {
      // Expose the toggle function to parent via window global
      (window as any).__toggleAllCharts = handleToggleAllCharts;
      // Also expose a getter for all minimized state
      (window as any).__areAllChartsMinimized = () => charts.every(chart => chart.isMinimized);
    }
    return () => {
      delete (window as any).__toggleAllCharts;
      delete (window as any).__areAllChartsMinimized;
    };
  }, [onMinimizeAll, charts]);

  // 🌍 NEW: Update all charts when global date range changes
  useEffect(() => {
    if (!globalDateRange) return;
    
    // 🎯 Check if global date range actually changed
    const prev = prevGlobalDateRangeRef.current;
    const hasChanged = !prev || 
      prev.from?.getTime() !== globalDateRange.from?.getTime() || 
      prev.to?.getTime() !== globalDateRange.to?.getTime();
    
    if (!hasChanged) {
      console.log('🌍 Global date range unchanged, skipping clear');
      return;
    }
    
    console.log('🌍 Global date range changed:', globalDateRange);
    prevGlobalDateRangeRef.current = globalDateRange;
    
    // 🎯 NEW: Clear all individual chart date ranges when global filter changes
    // This ensures the global filter takes precedence
    setCharts(prevCharts => 
      prevCharts.map(chart => ({
        ...chart,
        dateRange: { from: undefined, to: undefined },
        comparisonRange: { from: undefined, to: undefined }, // 🎯 CRITICAL: Also clear comparison range
        // Preserve isMinimized state during global date range updates
        isMinimized: chart.isMinimized
      }))
    );
    console.log('🧹 Cleared all individual chart date ranges AND comparison ranges to apply global filter');
    
    // Trigger update for the currently selected chart after clearing individual filters
    setTimeout(() => {
      if (selectedChartId && onChartSelect) {
        const currentChart = charts.find(c => c.id === selectedChartId);
        if (currentChart) {
          console.log('🌍 Triggering update for selected chart due to global date change');
          
          const filteredData = getFilteredChartData(currentChart);
          
          // Recalculate metrics based on filtered data
          const recalculatedMetrics: Record<string, any> = {};
          
          if (filteredData.length > 0) {
            const numericKeys = Object.keys(filteredData[0]).filter(key => {
              const lowerKey = key.toLowerCase();
              return !lowerKey.includes('date') && 
                     !lowerKey.includes('time') && 
                     !lowerKey.includes('day') &&
                     !lowerKey.includes('name') &&
                     typeof filteredData[0][key] === 'number';
            });
            
            numericKeys.forEach(key => {
              let sum = 0;
              let count = 0;
              let min = Infinity;
              let max = -Infinity;
              
              filteredData.forEach(item => {
                const value = item[key];
                if (typeof value === 'number' && !isNaN(value)) {
                  sum += value;
                  count++;
                  min = Math.min(min, value);
                  max = Math.max(max, value);
                }
              });
              
              const avg = count > 0 ? sum / count : 0;
              
              const originalMetric = currentChart.metricMetadata?.[key] || {};
              recalculatedMetrics[key] = {
                ...originalMetric,
                sum,
                avg,
                min: min === Infinity ? 0 : min,
                max: max === -Infinity ? 0 : max,
                count
              };
            });
          }
          
          const metricsToUse = Object.keys(recalculatedMetrics).length > 0 
            ? recalculatedMetrics 
            : currentChart.metricMetadata;
          
          onChartSelect(currentChart.id, filteredData, metricsToUse, currentChart.availableMetrics);
        }
      }
    }, 100);
  }, [globalDateRange?.from, globalDateRange?.to]);

  // 🎯 NEW: Update KPI cards when primary chart's filtered data changes
  useEffect(() => {
    // Only update if primary chart is selected
    if (selectedChartId !== 'primary-chart' || !onChartSelect) {
      return;
    }
    
    const primaryChart = charts[0];
    
    if (!primaryChart || !primaryChart.data || primaryChart.data.length === 0) {
      return;
    }
    
    // Skip if data and dateRange haven't changed (optimization for minimize/expand)
    const currentData = primaryChart.data;
    const currentDateRange = primaryChart.dateRange;
    if (lastKPIUpdateRef.current.data === currentData && 
        lastKPIUpdateRef.current.dateRange === currentDateRange) {
      return;
    }
    
    lastKPIUpdateRef.current = { data: currentData, dateRange: currentDateRange };
    
    // Get filtered data based on primary chart's date range
    const filteredData = getFilteredChartData(primaryChart);
    
    // 🎯 Calculate comparison data if comparison range exists
    let comparisonData: any[] = [];
    if (primaryChart.comparisonRange && primaryChart.comparisonRange.from && primaryChart.comparisonRange.to) {
      const chartWithComparisonRange = {
        ...primaryChart,
        dateRange: primaryChart.comparisonRange
      };
      comparisonData = getFilteredChartData(chartWithComparisonRange);
      console.log(`📊 PRIMARY CHART: Comparison data filtered: ${comparisonData.length} data points`);
    }
    
    // Recalculate metrics based on filtered data
    const recalculatedMetrics: Record<string, any> = {};
    
    if (filteredData.length > 0) {
      // 🎯 CRITICAL FIX: Use primaryChart.availableMetrics to preserve CSV column order
      const numericKeys = primaryChart.availableMetrics.filter(key => {
        const lowerKey = key.toLowerCase();
        return !lowerKey.includes('date') && 
               !lowerKey.includes('time') && 
               !lowerKey.includes('day') &&
               !lowerKey.includes('name') &&
               filteredData[0] && typeof filteredData[0][key] === 'number';
      });
      
      numericKeys.forEach(key => {
        let sum = 0;
        let count = 0;
        let min = Infinity;
        let max = -Infinity;
        
        filteredData.forEach(item => {
          const value = item[key];
          if (typeof value === 'number' && !isNaN(value)) {
            sum += value;
            count++;
            min = Math.min(min, value);
            max = Math.max(max, value);
          }
        });
        
        const avg = count > 0 ? sum / count : 0;
        
        // Preserve metadata from original metrics
        const originalMetric = primaryChart.metricMetadata?.[key] || {};
        recalculatedMetrics[key] = {
          ...originalMetric,
          sum,
          avg,
          min: min === Infinity ? 0 : min,
          max: max === -Infinity ? 0 : max,
          count
        };
        
        // 🎯 Calculate comparison metrics if comparison data exists
        if (comparisonData.length > 0) {
          const comparisonValues = comparisonData.map(row => row[key]).filter(v => typeof v === 'number' && !isNaN(v));
          
          if (comparisonValues.length > 0) {
            const comparisonSum = comparisonValues.reduce((acc, val) => acc + val, 0);
            const comparisonAvg = comparisonSum / comparisonValues.length;
            
            recalculatedMetrics[key].comparisonSum = comparisonSum;
            recalculatedMetrics[key].comparisonAvg = comparisonAvg;
            recalculatedMetrics[key].comparisonCount = comparisonValues.length;
            
            // Calculate percentage change
            const primaryValue = originalMetric.preferSum ? sum : avg;
            const comparisonValue = originalMetric.preferSum ? comparisonSum : comparisonAvg;
            
            if (comparisonValue !== 0) {
              recalculatedMetrics[key].changePercent = ((primaryValue - comparisonValue) / comparisonValue) * 100;
            }
            
            console.log(`📊 PRIMARY CHART: Comparison metrics for ${key}:`, {
              primary: primaryValue,
              comparison: comparisonValue,
              change: recalculatedMetrics[key].changePercent
            });
          }
        }
      });
    }
    
    const metricsToUse = Object.keys(recalculatedMetrics).length > 0 
      ? recalculatedMetrics 
      : primaryChart.metricMetadata;
    
    // Use queueMicrotask instead of setTimeout for faster execution
    queueMicrotask(() => {
      onChartSelect('primary-chart', filteredData, metricsToUse, primaryChart.availableMetrics);
    });
    
  }, [charts[0]?.data, charts[0]?.dateRange?.from, charts[0]?.dateRange?.to, charts[0]?.comparisonRange?.from, charts[0]?.comparisonRange?.to, charts[0]?.availableMetrics, selectedChartId, onChartSelect]); // Only depend on primary chart's data/dateRange/comparisonRange, not entire charts array

  const handleAddChart = () => {
    if (charts.length >= MAX_CHARTS) {
      // User already sees visual feedback - no notification needed
      return;
    }

    // Directly trigger file upload instead of showing dialog
    handleUploadFile();
  };

  const handleUploadFile = () => {
    setShowAddChartDialog(false);
    
    const newChart: ChartData = {
      id: `chart-${Date.now()}`,
      fileName: '',
      data: [],
      availableMetrics: [],
      selectedMetrics: [],
      metricMetadata: {},
      isMinimized: false,
      selectedIcon: 'default'
    };

    const newChartIndex = charts.length;
    setCharts([...charts, newChart]);
    
    // Immediately trigger file selection for the new chart
    setPendingChartIndex(newChartIndex);
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 100);
  };

  const handleUploadImage = () => {
    setShowAddChartDialog(false);
    // TODO: Implement image upload functionality
  };

  const handleFileSelect = (index: number) => {
    setPendingChartIndex(index);
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || pendingChartIndex === null) return;

    const startingIndex = pendingChartIndex;
    const fileArray = Array.from(files);
    
    console.log(`🎯 FILE UPLOAD START:`, {
      fileCount: fileArray.length,
      startingIndex,
      currentChartCount: charts.length,
      fileNames: fileArray.map(f => f.name)
    });
    
    // Create chart slots for all files upfront
    const newChartSlots: ChartData[] = fileArray.map((_, i) => ({
      id: `chart-${Date.now()}-${i}`,
      fileName: '',
      data: [],
      availableMetrics: [],
      selectedMetrics: [],
      dateRange: { from: undefined, to: undefined },
      isMinimized: false,
      selectedIcon: 'default',
      metricMetadata: {}
    }));
    
    // 🎯 FIX: Ensure we have enough chart slots for all files
    // - First file fills the slot at startingIndex (which should exist from the click)
    // - Additional files beyond the first are added as new charts
    if (fileArray.length > 1) {
      // Add chart slots for all files after the first one
      setCharts(prev => {
        const updatedCharts = [...prev, ...newChartSlots.slice(1)];
        console.log(`🎯 ADDED CHART SLOTS:`, {
          previousCount: prev.length,
          newCount: updatedCharts.length,
          addedSlots: newChartSlots.slice(1).length
        });
        return updatedCharts;
      });
    }
    
    // Set all indices to uploading state
    const allIndices = fileArray.map((_, i) => startingIndex + i);
    setUploadingIndices(prev => {
      const newSet = new Set(prev);
      allIndices.forEach(idx => newSet.add(idx));
      return newSet;
    });
    
    // Process all files in parallel (silently - user sees upload progress in UI)
    const uploadPromises = fileArray.map(async (file, i) => {
      const currentIndex = startingIndex + i;
      
      try {
        // Upload directly to backend for analysis
        const formData = new FormData();
        formData.append('csv_file', file);

        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/upload-csv`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            },
            body: formData
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to upload file');
        }

        const result = await response.json();
        
        // Process the data
        const chartData = result.analysis.chartData || [];
        const metrics = Object.keys(result.analysis.metrics || {});
        const selectedMetrics = metrics.slice(0, Math.min(4, metrics.length));

        // 🎯 DEBUG: Log what dates we received from backend
        const sampleDates = chartData.slice(0, 5).map((item: any) => item.date);
        console.log('='.repeat(80));
        console.log(`📊 RECEIVED CHART DATA FROM BACKEND FOR: ${file.name}`);
        console.log(`📊 Data point count: ${chartData.length}`);
        console.log(`📊 Sample dates (first 5):`, sampleDates);
        console.log(`📊 First date:`, chartData[0]?.date);
        console.log(`📊 Last date:`, chartData[chartData.length - 1]?.date);
        console.log('='.repeat(80));

        // 🎯 NEW: Calculate first week (Monday-Sunday) for default date range
        const firstWeek = calculateFirstWeek(chartData);
        console.log(`📅 Calculated first week for ${file.name}:`, {
          firstWeek,
          from: firstWeek?.from?.toISOString(),
          to: firstWeek?.to?.toISOString(),
          chartIndex: currentIndex,
          fileName: file.name
        });

        return {
          success: true,
          index: currentIndex,
          fileName: file.name,
          chartData,
          metrics,
          selectedMetrics,
          analysisId: result.analysisId,
          metricMetadata: result.analysis.metrics,
        };
      } catch (error) {
        console.error(`Error uploading ${file.name}:`, error);
        return {
          success: false,
          index: currentIndex,
          fileName: file.name,
          error: error instanceof Error ? error.message : 'Failed to upload file'
        };
      }
    });
    
    // Wait for all uploads to complete
    const results = await Promise.all(uploadPromises);
    
    console.log(`🎯 ALL UPLOADS COMPLETE:`, {
      totalFiles: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    });
    
    // Update all charts at once with results
    setCharts(prevCharts => {
      console.log(`🎯 UPDATING CHARTS - Before:`, {
        chartCount: prevCharts.length,
        chartFileNames: prevCharts.map(c => c.fileName || '(empty)')
      });
      
      const newCharts = [...prevCharts];
      
      results.forEach(result => {
        if (result.success && 'chartData' in result) {
          console.log(`🎯 Populating chart at index ${result.index} with ${result.fileName}`);
          newCharts[result.index] = {
            ...newCharts[result.index],
            fileName: result.fileName,
            data: result.chartData,
            availableMetrics: result.metrics,
            selectedMetrics: result.selectedMetrics,
            metricMetadata: result.metricMetadata,
            analysisId: result.analysisId,
            dateRange: { from: undefined, to: undefined }
          };
          
          console.log(`✅ Successfully processed ${result.fileName} at index ${result.index}`);
        } else {
          // Mark failed charts for removal
          console.error(`❌ Failed to process ${result.fileName}:`, result.error);
        }
      });
      
      // Filter out failed charts
      const failedIndices = results
        .filter(r => !r.success)
        .map(r => r.index);
      
      const finalCharts = newCharts.filter((_, idx) => !failedIndices.includes(idx));
      
      console.log(`🎯 UPDATING CHARTS - After:`, {
        chartCount: finalCharts.length,
        chartFileNames: finalCharts.map(c => c.fileName || '(empty)')
      });
      
      return finalCharts;
    });
    
    // Clear all uploading states
    setUploadingIndices(new Set());
    
    // Show results summary
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;
    
    // ⚠️ Only show notifications for ERRORS (important to user)
    if (failureCount > 0) {
      // Show critical upload failures
      addNotification('error', `Failed to upload ${failureCount} file${failureCount > 1 ? 's' : ''}`);
      
      // Show individual error messages for debugging
      results.forEach(result => {
        if (!result.success) {
          addNotification('error', `${result.fileName}: ${result.error}`);
        }
      });
    }
    // Success is expected behavior - no notification needed
    
    // Clean up
    setPendingChartIndex(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveChart = (index: number) => {
    setCharts(prevCharts => prevCharts.filter((_, i) => i !== index));
    // Chart removed - visual feedback is sufficient
  };

  const handleToggleMinimize = (index: number) => {
    console.log(`⚡ INSTANT TOGGLE - Index ${index} at ${Date.now()}`);
    // Close any open icon dropdown
    setOpenIconDropdown(null);
    // Use flushSync to force immediate synchronous DOM update
    flushSync(() => {
      setCharts(prevCharts => {
        const newCharts = [...prevCharts];
        const wasMinimized = newCharts[index].isMinimized;
        newCharts[index] = {
          ...newCharts[index],
          isMinimized: !wasMinimized
        };
        console.log(`⚡ State changed: ${wasMinimized ? 'MINIMIZED → EXPANDED' : 'EXPANDED → MINIMIZED'}`);
        return newCharts;
      });
    });
    console.log(`✅ Toggle complete at ${Date.now()}`);
  };

  // 🎯 NEW: Minimize all charts
  const handleMinimizeAll = () => {
    console.log('📉 MINIMIZE ALL - Collapsing all charts');
    setOpenIconDropdown(null);
    flushSync(() => {
      setCharts(prevCharts => {
        return prevCharts.map(chart => ({
          ...chart,
          isMinimized: true
        }));
      });
    });
    // Charts minimized - visual feedback is sufficient
  };

  // 🎯 NEW: Expand all charts
  const handleExpandAll = () => {
    console.log('📈 EXPAND ALL - Expanding all charts');
    setOpenIconDropdown(null);
    flushSync(() => {
      setCharts(prevCharts => {
        return prevCharts.map(chart => ({
          ...chart,
          isMinimized: false
        }));
      });
    });
    // Charts expanded - visual feedback is sufficient
  };

  // 🎯 NEW: Toggle all charts (smart toggle based on current state)
  const handleToggleAllCharts = () => {
    const allMinimized = charts.every(chart => chart.isMinimized);
    if (allMinimized) {
      handleExpandAll();
    } else {
      handleMinimizeAll();
    }
  };

  const handleIconChange = (index: number, iconKey: string) => {
    console.log(`🎨 Icon change for chart ${index}: ${iconKey}`);
    setCharts(prevCharts => {
      const newCharts = [...prevCharts];
      newCharts[index] = {
        ...newCharts[index],
        selectedIcon: iconKey
      };
      return newCharts;
    });
    // Icon changed - visual feedback is sufficient
  };

  const handleMetricToggle = (index: number, metrics: string[]) => {
    setCharts(prevCharts => {
      const newCharts = [...prevCharts];
      newCharts[index] = {
        ...newCharts[index],
        selectedMetrics: metrics
      };
      return newCharts;
    });
    
    // If it's the primary chart, notify parent
    if (index === 0 && onPrimaryMetricToggle) {
      onPrimaryMetricToggle(metrics);
    }
  };

  // 🎯 NEW: Handle date range change for a specific chart
  const handleDateRangeChange = (
    index: number, 
    range: { from: Date | undefined; to: Date | undefined },
    rangeData?: { primary: { from: Date | undefined; to: Date | undefined }; comparison?: { from: Date | undefined; to: Date | undefined } }
  ) => {
    console.log(`\n========== DATE RANGE CHANGE START ==========`);
    console.log(`📅 Chart ${index} date range changed:`, {
      from: range.from?.toISOString(),
      to: range.to?.toISOString()
    });
    console.log(`📅 Comparison range data:`, rangeData);
    console.log(`📅 Current charts state:`, charts.map((c, i) => ({ 
      index: i,
      id: c.id, 
      fileName: c.fileName, 
      currentDateRange: c.dateRange,
      dateRangeFrom: c.dateRange?.from?.toISOString(),
      dateRangeTo: c.dateRange?.to?.toISOString(),
      dataLength: c.data?.length
    })));
    console.log(`📅 selectedChartId:`, selectedChartId);
    console.log(`📅 Charts array length:`, charts.length);
    
    const currentChart = charts[index];
    
    // 🎯 SAFETY CHECK: Ensure chart exists before proceeding
    if (!currentChart) {
      console.error(`❌ ERROR: Chart at index ${index} does not exist in charts array (length: ${charts.length})`);
      console.error(`📅 Available charts:`, charts.map((c, i) => ({ index: i, id: c.id, fileName: c.fileName })));
      return;
    }
    
    console.log(`📅 Current chart being updated:`, { 
      index: index,
      id: currentChart.id, 
      fileName: currentChart.fileName, 
      oldDateRange: currentChart.dateRange,
      oldDateRangeFrom: currentChart.dateRange?.from?.toISOString(),
      oldDateRangeTo: currentChart.dateRange?.to?.toISOString(),
      newDateRangeFrom: range.from?.toISOString(),
      newDateRangeTo: range.to?.toISOString()
    });
    
    // 🎯 EXTRA DEBUG: Special tracking for third chart
    if (index === 2) {
      console.log(`🔴🔴🔴 APPLYING DATE CHANGE TO THIRD CHART (INDEX 2) 🔴🔴🔴`);
      console.log(`Chart ID: ${currentChart.id}`);
      console.log(`File name: ${currentChart.fileName}`);
      console.log(`Old date range: ${currentChart.dateRange?.from?.toISOString()} to ${currentChart.dateRange?.to?.toISOString()}`);
      console.log(`New date range: ${range.from?.toISOString()} to ${range.to?.toISOString()}`);
      console.log(`Data points before filtering: ${currentChart.data.length}`);
    }
    
    // 🚨 SPECIAL TRACKING FOR 3.csv BY NAME
    if (currentChart.fileName === '3.csv') {
      console.log(`🚨🚨🚨 APPLYING DATE CHANGE TO "3.csv" 🚨🚨🚨`);
      console.log(`Chart index: ${index}`);
      console.log(`Chart ID: ${currentChart.id}`);
      console.log(`Old date range: ${currentChart.dateRange?.from?.toISOString()} to ${currentChart.dateRange?.to?.toISOString()}`);
      console.log(`New date range: ${range.from?.toISOString()} to ${range.to?.toISOString()}`);
      console.log(`Data points before filtering: ${currentChart.data.length}`);
      console.log(`First 3 data points:`, currentChart.data.slice(0, 3));
    }
    
    // 🎯 Extract comparison range from rangeData
    const comparisonRange = rangeData?.comparison;
    console.log(`📅 Comparison range:`, comparisonRange);
    
    // 🎯 CRITICAL: Calculate filtered data IMMEDIATELY with the new range (before state update)
    // Always update KPI when ANY chart's date filter changes - this makes KPI reflect the last modified chart
    if (onChartSelect) {
      console.log(`🔥 Updating KPI for chart ${index} (${currentChart.fileName}) - making it the active chart for KPI display`);
      
      const chartWithNewRange = {
        ...currentChart,
        dateRange: range,
        comparisonRange: comparisonRange
      };
      
      const filteredData = getFilteredChartData(chartWithNewRange);
      
      // 🎯 Calculate comparison data if comparison range exists
      let comparisonData: any[] = [];
      if (comparisonRange && comparisonRange.from && comparisonRange.to) {
        const chartWithComparisonRange = {
          ...currentChart,
          dateRange: comparisonRange
        };
        comparisonData = getFilteredChartData(chartWithComparisonRange);
        console.log(`📊 Comparison data filtered: ${comparisonData.length} data points`);
      }
      
      // Recalculate metrics based on filtered data
      const recalculatedMetrics: Record<string, any> = {};
      
      if (filteredData.length > 0) {
        // 🎯 CRITICAL FIX: Use currentChart.availableMetrics to preserve CSV column order
        const numericKeys = currentChart.availableMetrics.filter(key => {
          const lowerKey = key.toLowerCase();
          return !lowerKey.includes('date') && 
                 !lowerKey.includes('day') && 
                 !lowerKey.includes('month') &&
                 !lowerKey.includes('id') &&
                 filteredData[0] && typeof filteredData[0][key] === 'number';
        });
        
        numericKeys.forEach(key => {
          const values = filteredData.map(row => row[key]).filter(v => typeof v === 'number' && !isNaN(v));
          
          if (values.length > 0) {
            const sum = values.reduce((acc, val) => acc + val, 0);
            const avg = sum / values.length;
            const min = Math.min(...values);
            const max = Math.max(...values);
            
            // 🎯 CRITICAL: Preserve ALL metadata from original metric, then update calculated values
            const originalMetadata = currentChart.metricMetadata[key] || {};
            recalculatedMetrics[key] = {
              ...originalMetadata, // Preserve dataType, symbol, decimalPlaces, preferSum, category, etc.
              sum,
              avg,
              min,
              max,
              count: values.length
            };
            
            // 🎯 Calculate comparison metrics if comparison data exists
            if (comparisonData.length > 0) {
              const comparisonValues = comparisonData.map(row => row[key]).filter(v => typeof v === 'number' && !isNaN(v));
              
              if (comparisonValues.length > 0) {
                const comparisonSum = comparisonValues.reduce((acc, val) => acc + val, 0);
                const comparisonAvg = comparisonSum / comparisonValues.length;
                
                recalculatedMetrics[key].comparisonSum = comparisonSum;
                recalculatedMetrics[key].comparisonAvg = comparisonAvg;
                recalculatedMetrics[key].comparisonCount = comparisonValues.length;
                
                // Calculate percentage change
                const primaryValue = originalMetadata.preferSum ? sum : avg;
                const comparisonValue = originalMetadata.preferSum ? comparisonSum : comparisonAvg;
                
                if (comparisonValue !== 0) {
                  recalculatedMetrics[key].changePercent = ((primaryValue - comparisonValue) / comparisonValue) * 100;
                }
                
                console.log(`📊 Comparison metrics for ${key}:`, {
                  primary: primaryValue,
                  comparison: comparisonValue,
                  change: recalculatedMetrics[key].changePercent
                });
              }
            }
          }
        });
      }
      
      const metricsToUse = Object.keys(recalculatedMetrics).length > 0 
        ? recalculatedMetrics 
        : currentChart.metricMetadata;
      
      console.log(`📊 Updating KPI cards with ${filteredData.length} filtered data points from chart ${index} (${currentChart.fileName})`);
      console.log(`📊 Recalculated metrics:`, Object.keys(recalculatedMetrics).map(key => ({
        metric: key,
        sum: recalculatedMetrics[key].sum,
        avg: recalculatedMetrics[key].avg,
        count: recalculatedMetrics[key].count,
        comparisonSum: recalculatedMetrics[key].comparisonSum,
        comparisonAvg: recalculatedMetrics[key].comparisonAvg,
        changePercent: recalculatedMetrics[key].changePercent
      })));
      console.log(`🚀 INDIVIDUAL CHART FILTER: Calling onChartSelect with chart ID: ${currentChart.id}`);
      console.log(`🚀 This should update KPI to reflect THIS chart's filtered data`);
      onChartSelect(currentChart.id, filteredData, metricsToUse, currentChart.availableMetrics);
      console.log(`✅ onChartSelect called successfully - KPI now reflects chart ${index}`);
    } else {
      console.log(`⚠️ handleDateRangeChange: onChartSelect callback not provided`);
    }
    
    // 🎯 Update state with new date range AND comparison range (after calling onChartSelect)
    setCharts(prevCharts => {
      const newCharts = [...prevCharts];
      newCharts[index] = {
        ...newCharts[index],
        dateRange: range,
        comparisonRange: comparisonRange
      };
      console.log(`📅 Updated charts state with new date range and comparison range for index ${index}`);
      return newCharts;
    });
    
    console.log(`========== DATE RANGE CHANGE END ==========\n`);
    // Date filter applied - visual feedback is sufficient
  };

  // 🎯 NEW: Get filtered data for a chart based on its date range
  const getFilteredChartData = (chart: ChartData) => {
    console.log(`\n🚨🚨🚨 getFilteredChartData CALLED 🚨🚨🚨`);
    console.log(`Chart ID: ${chart.id}`);
    console.log(`Chart FileName: ${chart.fileName}`);
    console.log(`Has chart date range:`, !!chart.dateRange);
    console.log(`Chart date range:`, chart.dateRange);
    console.log(`Has global date range:`, !!globalDateRange);
    console.log(`Global date range:`, globalDateRange);
    
    // 🎯 FIXED: Individual chart date range takes priority over global (last applied wins)
    // If chart has its own date range, use it. Otherwise fall back to global.
    const effectiveDateRange = (chart.dateRange && (chart.dateRange.from || chart.dateRange.to))
      ? chart.dateRange
      : globalDateRange;
    
    console.log(`📊 Effective date range (individual chart takes priority):`, effectiveDateRange);
    
    if (!effectiveDateRange || (!effectiveDateRange.from && !effectiveDateRange.to)) {
      console.log(`❌ NO DATE RANGE - returning all ${chart.data.length} data points`);
      return chart.data;
    }

    console.log(`\n🔍 FILTERING DATA FOR: ${chart.fileName}`);
    console.log(`📅 Date Range FROM:`, effectiveDateRange.from?.toISOString());
    console.log(`📅 Date Range TO:`, effectiveDateRange.to?.toISOString());
    console.log(`📅 Total data points BEFORE filter:`, chart.data.length);
    
    // 🎯 NEW: Log first and last data point dates
    if (chart.data.length > 0) {
      console.log(`📊 Data range:`, {
        first: chart.data[0]?.date,
        last: chart.data[chart.data.length - 1]?.date,
        totalPoints: chart.data.length
      });
    }
    
    // 🎯 DEBUG: Log the exact "to" date timestamp we're comparing against
    const normalizedToDate = effectiveDateRange!.to 
      ? normalizeToEndOfDay(effectiveDateRange!.to)
      : null;
    console.log(`🔍 CRITICAL - Normalized TO date:`, {
      original: effectiveDateRange!.to,
      normalized: normalizedToDate?.toISOString(),
      timestamp: normalizedToDate?.getTime()
    });

    const filtered = chart.data.filter(item => {
      if (!item.date) {
        return false; // 🎯 Exclude items without dates when filtering
      }

      // Parse the item date safely (handles timezone issues)
      const itemDate = parseDateSafely(item.date);
      const normalizedItemDate = normalizeToUTCDate(itemDate);
      
      // Normalize the selected date range to UTC date-only
      const normalizedFromDate = effectiveDateRange!.from 
        ? normalizeToUTCDate(effectiveDateRange!.from)
        : null;
      const normalizedToDate = effectiveDateRange!.to 
        ? normalizeToEndOfDay(effectiveDateRange!.to)
        : null;

      // 🎯 CRITICAL FIX: Use getTime() for accurate date comparison
      // This ensures we're comparing timestamps, not Date objects
      const itemTimestamp = normalizedItemDate.getTime();
      const fromTimestamp = normalizedFromDate ? normalizedFromDate.getTime() : -Infinity;
      const toTimestamp = normalizedToDate ? normalizedToDate.getTime() : Infinity;

      const isAfterStart = itemTimestamp >= fromTimestamp;
      const isBeforeEnd = itemTimestamp <= toTimestamp;
      const included = isAfterStart && isBeforeEnd;
      
      // 🎯 DEBUG: Log EVERY item to see exactly what's happening
      console.log(`🔍 FILTER CHECK:`, {
        rawDate: item.date,
        itemDate: normalizedItemDate.toISOString(),
        itemTimestamp,
        fromTimestamp,
        toDate: normalizedToDate?.toISOString(),
        toTimestamp,
        isAfterStart,
        isBeforeEnd,
        included
      });

      return included;
    });

    console.log(`✅ Filtered ${chart.fileName}: ${filtered.length}/${chart.data.length} data points`);
    
    // 🎯 DEBUG: Log all dates in filtered data to verify correctness
    if (filtered.length > 0) {
      const filteredDates = filtered.map(item => item.date);
      console.log(`📅 FILTERED DATES:`, filteredDates);
      console.log(`📅 FIRST DATE IN FILTERED: ${filteredDates[0]}`);
      console.log(`📅 LAST DATE IN FILTERED: ${filteredDates[filteredDates.length - 1]}`);
    }
    
    // 🎯 If filtering resulted in 0 data points, log details for debugging
    if (filtered.length === 0 && chart.data.length > 0) {
      console.warn(`⚠️ WARNING: Date filter returned 0 data points!`);
      console.log(`📊 Sample data dates:`, chart.data.slice(0, 3).map(item => ({
        raw: item.date,
        parsed: parseDateSafely(item.date).toISOString(),
        normalized: normalizeToUTCDate(parseDateSafely(item.date)).toISOString()
      })));
      console.log(`📅 Filter range:`, {
        from: chart.dateRange.from ? normalizeToUTCDate(chart.dateRange.from).toISOString() : 'none',
        to: chart.dateRange.to ? normalizeToEndOfDay(chart.dateRange.to).toISOString() : 'none'
      });
    }
    
    return filtered;
  };

  // 🎯 NEW: Memoize filtered data PER CHART using individual dependencies
  // This ensures only the chart with changed data/dateRange recalculates
  const getChartFilteredDataMemoized = (index: number) => {
    const chart = charts[index];
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return React.useMemo(() => {
      return getFilteredChartData(chart);
    }, [chart.data, chart.dateRange?.from, chart.dateRange?.to, chart.fileName]);
  };

  // �� NEW: Calculate earliest date from chart data for date picker default month
  const getChartDataStartDate = (chartData: any[]) => {
    if (!chartData || chartData.length === 0) return undefined;

    // 🎯 DEBUG: Log what dates we're actually receiving
    console.log('🔍 getChartDataStartDate: Analyzing chart data dates...');
    console.log('🔍 Chart data length:', chartData.length);
    console.log('🔍 First 5 date values:', chartData.slice(0, 5).map(item => item.date));

    // 🎯 CRITICAL: Safe date parsing to avoid 1900 date defaults
    const parseDateSafely = (dateStr: string | Date): Date | null => {
      if (!dateStr) return null;
      
      if (dateStr instanceof Date) {
        return dateStr;
      }
      
      const str = String(dateStr);
      console.log(`🔍 Parsing date string: "${str}"`);
      
      // Handle MM/DD/YYYY format
      if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(str)) {
        const [month, day, year] = str.split('/');
        const parsed = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
        console.log(`✅ Parsed MM/DD/YYYY: "${str}" → ${parsed.toISOString().split('T')[0]}`);
        return parsed;
      }
      
      // Handle YYYY-MM-DD format
      if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        const [year, month, day] = str.split('T')[0].split('-');
        const parsed = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0);
        console.log(`✅ Parsed YYYY-MM-DD: "${str}" → ${parsed.toISOString().split('T')[0]}`);
        return parsed;
      }
      
      // Handle M/D/YY format (two-digit year)
      if (/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(str)) {
        const [month, day, year] = str.split('/');
        const fullYear = parseInt(year) + 2000; // Assume 2000s
        const parsed = new Date(fullYear, parseInt(month) - 1, parseInt(day), 12, 0, 0);
        console.log(`✅ Parsed M/D/YY: "${str}" → ${parsed.toISOString().split('T')[0]}`);
        return parsed;
      }
      
      // Fallback: try native Date parsing but validate result
      const fallbackDate = new Date(str);
      // Reject dates before 1990 (likely parsing errors)
      if (fallbackDate.getFullYear() < 1990) {
        console.warn(`❌ REJECTED Invalid date parsed: "${str}" resulted in ${fallbackDate.toISOString()} (year: ${fallbackDate.getFullYear()})`);
        return null;
      }
      console.log(`✅ Fallback parsed: "${str}" → ${fallbackDate.toISOString().split('T')[0]}`);
      return fallbackDate;
    };

    let earliestDate: Date | undefined = undefined;
    
    chartData.forEach((item, index) => {
      if (item.date) {
        const date = parseDateSafely(item.date);
        if (date && (!earliestDate || date < earliestDate)) {
          earliestDate = date;
          if (index < 5) {
            console.log(`🔍 New earliest date found: ${earliestDate.toISOString().split('T')[0]}`);
          }
        }
      }
    });

    console.log('📅 MultiChartManager: Calculated dataStartDate:', earliestDate?.toISOString());
    return earliestDate;
  };

  // 🎯 NEW: Handle chart click for KPI card updates (with throttle)
  const handleChartClick = (index: number) => {
    // 🎯 Throttle rapid clicks
    const now = Date.now();
    if (now - lastClickTimeRef.current < CLICK_THROTTLE_MS) {
      console.log('⏸️ Click throttled - too fast');
      return;
    }
    lastClickTimeRef.current = now;
    
    const chart = charts[index];
    if (!chart.fileName || !onChartSelect) return; // Only clickable if chart has data
    
    console.log('📊 Chart clicked:', chart.id, 'Index:', index);
    
    // 🎯 CRITICAL: Pass filtered data based on chart's date range, not raw data
    const filteredData = getFilteredChartData(chart);
    
    // 🎯 Recalculate metrics based on filtered data
    // 🎯 CRITICAL FIX: Use chart.availableMetrics to preserve CSV column order
    const recalculatedMetrics: Record<string, { sum: number; avg: number; min: number; max: number; count: number }> = {};
    
    if (filteredData.length > 0) {
      // Use availableMetrics array (which preserves CSV order) instead of Object.keys()
      const numericKeys = chart.availableMetrics.filter(key => {
        const lowerKey = key.toLowerCase();
        return !lowerKey.includes('date') && 
               !lowerKey.includes('day') && 
               !lowerKey.includes('month') &&
               !lowerKey.includes('id') &&
               filteredData[0] && typeof filteredData[0][key] === 'number';
      });
      
      console.log('📊 Using chart.availableMetrics for column order:', numericKeys.slice(0, 4));
      
      numericKeys.forEach(key => {
        const values = filteredData.map(row => row[key]).filter(v => typeof v === 'number' && !isNaN(v));
        
        if (values.length > 0) {
          const sum = values.reduce((acc, val) => acc + val, 0);
          const avg = sum / values.length;
          const min = Math.min(...values);
          const max = Math.max(...values);
          
          // 🎯 CRITICAL: Preserve ALL metadata from original metric, then update calculated values
          const originalMetadata = chart.metricMetadata[key] || {};
          recalculatedMetrics[key] = {
            ...originalMetadata, // Preserve dataType, symbol, decimalPlaces, preferSum, category, etc.
            sum,
            avg,
            min,
            max,
            count: values.length
          };
        }
      });
    }
    
    // If we have recalculated metrics from filtered data, use those; otherwise fallback to original
    const metricsToUse = Object.keys(recalculatedMetrics).length > 0 
      ? recalculatedMetrics 
      : chart.metricMetadata;
    
    console.log('📊 Calling onChartSelect with metrics in CSV order');
    console.log('📊 Passing availableMetrics in CSV order:', chart.availableMetrics.slice(0, 6));
    onChartSelect(chart.id, filteredData, metricsToUse, chart.availableMetrics);
  };

  // 🎯 REMOVED: MultiChartManager initialization - we rely on PerformanceReportUpdated's global date filter effect
  // which runs whenever globalDateRange changes and properly initializes the KPI cards with filtered data
  // This ensures the primary chart uses the same logic as all other charts

  // Calculate grid layout class based on number of charts
  // Responsive: 1 col on mobile, 1-2 cols on tablet, 2 cols on desktop
  const getGridClass = () => {
    if (charts.length === 1) return 'grid-cols-1';
    if (charts.length === 2) return 'grid-cols-1 xl:grid-cols-2';
    // For 3+ charts, use responsive grid that adapts to screen size
    return 'grid-cols-1 xl:grid-cols-2';
  };

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv, .xlsx"
        multiple
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Charts Grid - Auto-sizing rows to allow minimized charts to collapse */}
      <div className={`grid ${getGridClass()} gap-4 md:gap-5 lg:gap-6 auto-rows-auto w-full`}>
        <AnimatePresence mode="popLayout">
          {charts.map((chart, index) => (
            <motion.div
              key={chart.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Card 
                onClick={(e) => {
                  // Only handle chart selection when not minimized
                  if (!chart.isMinimized) {
                    handleChartClick(index);
                  }
                }}
                className={`transition-all duration-200 flex flex-col overflow-hidden ${
                  chart.isMinimized ? 'p-2 md:p-3 h-auto' : 'p-3 md:p-6 h-full'
                } ${
                  chart.fileName ? 'cursor-pointer active:scale-[0.98] hover:shadow-lg' : ''
                } ${
                  selectedChartId === chart.id && chart.fileName
                    ? 'border-3 border-[#27CCF5] shadow-xl ring-2 ring-[#27CCF5]/60 bg-gradient-to-br from-cyan-50/30 to-blue-50/30' 
                    : 'border-2 border-gray-200 hover:border-blue-200 hover:shadow-lg'
                }`}
              >
                {/* Chart Header - Hidden when minimized */}
                {!chart.isMinimized && (
                <div className="flex items-center justify-between p-2 md:p-4 border-b bg-gradient-to-r from-blue-50/50 to-purple-50/50 flex-wrap gap-2">
                  <div className="flex items-center gap-3 flex-1">
                    {/* Icon Selector Dropdown */}
                    <div 
                      className="relative" 
                      ref={(el) => { iconDropdownRefs.current[index] = el; }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenIconDropdown(openIconDropdown === index ? null : index);
                        }}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${PLATFORM_ICONS[(chart.selectedIcon || 'default') as keyof typeof PLATFORM_ICONS]?.bgStyle} hover:scale-105 active:scale-95 transition-all duration-200 relative group`}
                        title="Click to change icon"
                      >
                        {(() => {
                          const IconComponent = PLATFORM_ICONS[(chart.selectedIcon || 'default') as keyof typeof PLATFORM_ICONS]?.icon;
                          return <IconComponent className="h-6 w-6" />;
                        })()}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all group-hover:scale-110">
                          <ChevronDown className="h-2.5 w-2.5 text-slate-600" />
                        </div>
                      </button>
                      
                      {/* Dropdown Menu */}
                      {openIconDropdown === index && (
                        <div 
                          className="platform-icon-dropdown absolute top-full left-0 mt-2 bg-white border border-slate-200/60 rounded-2xl shadow-2xl z-50 p-3 w-[280px] sm:w-80 max-h-[500px] overflow-y-auto backdrop-blur-xl"
                          style={{ animation: 'dropdownSlideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-200/60 mb-3">
                              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                              <span className="text-sm font-bold text-slate-800">Select Platform</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(PLATFORM_ICONS).map(([key, config]) => {
                                const IconComp = config.icon;
                                const isSelected = (chart.selectedIcon || 'default') === key;
                                return (
                                  <button
                                    key={key}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleIconChange(index, key);
                                      setOpenIconDropdown(null);
                                    }}
                                    className={`group relative flex flex-col items-center gap-2.5 px-3 py-3.5 rounded-xl transition-all text-center hover:bg-slate-50/80 active:scale-95 ${
                                      isSelected ? 'bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 ring-2 ring-cyan-400 shadow-lg' : 'hover:shadow-md'
                                    }`}
                                    title={config.description}
                                  >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${config.bgStyle} flex-shrink-0 transition-transform group-hover:scale-110`}>
                                      <IconComp className="h-7 w-7" />
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                      <span className="text-xs font-semibold text-slate-800 leading-tight">{config.label}</span>
                                      <span className="text-[10px] text-slate-500 leading-tight line-clamp-1">{config.description}</span>
                                    </div>
                                    {isSelected && (
                                      <div className="absolute top-2 right-2 w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center shadow-sm">
                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 md:gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm md:text-base text-gray-900">
                          {chart.fileName ? chart.fileName.substring(0, 10) + (chart.fileName.length > 10 ? '...' : '') : `Chart ${index + 1}`}
                        </h3>
                        {selectedChartId === chart.id && chart.fileName && (
                          <Badge variant="outline" className="text-[10px] md:text-xs bg-cyan-100 text-cyan-700 border-[#27CCF5] px-1.5 py-0.5">
                            Selected
                          </Badge>
                        )}
                        {/* 🌍 Global Filter badge - only show if global filter is active AND chart doesn't have its own filter */}
                        {globalDateRange && (globalDateRange.from || globalDateRange.to) && !(chart.dateRange?.from || chart.dateRange?.to) && (
                          <Badge variant="outline" className="text-[10px] md:text-xs bg-blue-100 text-blue-700 border-blue-300 px-1.5 py-0.5">
                            🌍 Global
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* 🎯 CONDENSED: Date Filter in Header Row */}
                    {chart.fileName && chart.data.length > 0 && !chart.isMinimized && (() => {
                      // 🎯 DEBUG: Log chart date range for debugging
                      console.log(`📅 Rendering DateRangePicker for chart ${index} (${chart.fileName}):`, {
                        chartId: chart.id,
                        dateRange: chart.dateRange,
                        dateRangeFrom: chart.dateRange?.from?.toISOString(),
                        dateRangeTo: chart.dateRange?.to?.toISOString(),
                        dataStartDate: getChartDataStartDate(chart.data)?.toISOString(),
                        dataLength: chart.data.length
                      });
                      
                      // 🎯 EXTRA DEBUG: Special logging for third chart
                      if (index === 2) {
                        console.log(`🔴🔴🔴 RENDERING DATEPICKER FOR THIRD CHART (INDEX 2) 🔴🔴🔴`);
                        console.log(`Chart ID: ${chart.id}`);
                        console.log(`File name: ${chart.fileName}`);
                        console.log(`Date range FROM: ${chart.dateRange?.from?.toISOString()}`);
                        console.log(`Date range TO: ${chart.dateRange?.to?.toISOString()}`);
                        console.log(`Data start date: ${getChartDataStartDate(chart.data)?.toISOString()}`);
                      }
                      
                      // 🚨 SPECIAL TRACKING FOR 3.csv BY NAME
                      if (chart.fileName === '3.csv') {
                        console.log(`🚨🚨🚨 RENDERING DATEPICKER FOR "3.csv" 🚨🚨🚨`);
                        console.log(`Chart index: ${index}`);
                        console.log(`Chart ID: ${chart.id}`);
                        console.log(`Date range FROM: ${chart.dateRange?.from?.toISOString()}`);
                        console.log(`Date range TO: ${chart.dateRange?.to?.toISOString()}`);
                        console.log(`Data start date: ${getChartDataStartDate(chart.data)?.toISOString()}`);
                        console.log(`Data length: ${chart.data.length}`);
                      }
                      
                      const isGlobalFilterActive = !!(globalDateRange && (globalDateRange.from || globalDateRange.to));
                      
                      return (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <DateRangePicker
                            key={`date-picker-${chart.id}`}
                            dateRange={
                              // Show chart's own range if set, otherwise show global range
                              (chart.dateRange?.from || chart.dateRange?.to) 
                                ? chart.dateRange 
                                : (globalDateRange || { from: undefined, to: undefined })
                            }
                            onDateRangeChange={(range, rangeData) => {
                              console.log(`📅 DateRangePicker onChange triggered for chart ${index} (${chart.fileName}):`, {
                                range,
                                rangeFrom: range.from?.toISOString(),
                                rangeTo: range.to?.toISOString(),
                                rangeData,
                                chartId: chart.id,
                                currentChartIndex: index
                              });
                              
                              // 🎯 EXTRA DEBUG for third chart
                              if (index === 2) {
                                console.log(`🔴🔴🔴 DATE CHANGE FOR THIRD CHART (INDEX 2) 🔴🔴🔴`);
                                console.log(`New range FROM: ${range.from?.toISOString()}`);
                                console.log(`New range TO: ${range.to?.toISOString()}`);
                              }
                              
                              // 🚨 SPECIAL TRACKING FOR 3.csv BY NAME
                              if (chart.fileName === '3.csv') {
                                console.log(`🚨🚨🚨 DATE CHANGE FOR "3.csv" 🚨🚨🚨`);
                                console.log(`Chart index: ${index}`);
                                console.log(`New range FROM: ${range.from?.toISOString()}`);
                                console.log(`New range TO: ${range.to?.toISOString()}`);
                              }
                              
                              handleDateRangeChange(index, range, rangeData);
                            }}
                            dataStartDate={getChartDataStartDate(chart.data)}
                            className="w-auto"
                          />
                          {chart.dateRange && (chart.dateRange.from || chart.dateRange.to) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDateRangeChange(index, { from: undefined, to: undefined });
                              }}
                              className="text-xs text-gray-600 hover:text-gray-800 h-8 px-2"
                            >
                              Clear
                            </Button>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                  
                  <div className="flex items-center gap-1 md:gap-2">
                    {chart.fileName && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          handleToggleMinimize(index);
                        }}
                        className="h-9 w-9 p-0 touch-manipulation"
                        title={chart.isMinimized ? "Expand" : "Minimize"}
                      >
                        {chart.isMinimized ? (
                          <Maximize2 className="h-4 w-4" />
                        ) : (
                          <Minimize2 className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveChart(index);
                      }}
                      className="h-9 w-9 p-0 hover:bg-red-50 hover:text-red-600 touch-manipulation"
                      title="Remove chart"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                )}

                {/* Chart Content */}
                {!chart.fileName ? (
                  // Upload State or Loading State
                  <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-blue-300 rounded-lg bg-gradient-to-br from-blue-50/30 to-purple-50/30 hover:from-blue-50/50 hover:to-purple-50/50 transition-all">
                    {uploadingIndices.has(index) ? (
                      // Loading state
                      <div>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center mb-4"
                        >
                          <Upload className="h-8 w-8 text-blue-600" />
                        </motion.div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">Uploading & Analyzing...</h3>
                        <p className="text-sm text-gray-600 text-center max-w-md">
                          Processing your CSV file and detecting marketing metrics
                        </p>
                      </div>
                    ) : (
                      // Empty upload slot
                      <div>
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center mb-4">
                          <Upload className="h-8 w-8 text-blue-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">Upload CSV File</h3>
                        <p className="text-sm text-gray-600 mb-6 text-center max-w-md">
                          Add data from another channel or platform to compare performance metrics
                        </p>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFileSelect(index);
                          }}
                          disabled={uploadingIndices.has(index)}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose CSV File
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  // Chart content - always mounted for instant expand
                  <>
                    {/* Minimized View - Collapsed to Horizontal Line */}
                    {chart.isMinimized && (
                      <div 
                        className="w-full py-2 cursor-pointer hover:opacity-80 active:scale-[0.99] transition-all group"
                        onPointerDown={(e) => {
                          console.log('🔥 POINTER DOWN - Expanding immediately');
                          handleToggleMinimize(index);
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        title={`Click to expand ${chart.fileName || 'chart'}`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Platform icon + Chart name on left */}
                          <div className="flex items-center gap-2">
                            {/* Platform Icon */}
                            {chart.selectedIcon && PLATFORM_ICONS[chart.selectedIcon] && (
                              <div className="shrink-0 w-4 h-4 flex items-center justify-center">
                                {(() => {
                                  const IconComponent = PLATFORM_ICONS[chart.selectedIcon].icon;
                                  return IconComponent ? <IconComponent className="w-4 h-4" /> : null;
                                })()}
                              </div>
                            )}
                            
                            {/* Chart name */}
                            <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                              {chart.fileName || 'Unnamed Chart'}
                            </span>
                          </div>
                          
                          {/* Horizontal line that represents the collapsed chart */}
                          <div className="flex-1 h-[3px] bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 rounded-full relative overflow-hidden shadow-sm pointer-events-none">
                            {/* Animated shimmer effect */}
                            <div 
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" 
                              style={{
                                animation: 'shimmer 2s infinite',
                                backgroundSize: '200% 100%'
                              }}
                            />
                          </div>
                          
                          {/* Expand icon on right - appears on hover */}
                          <Maximize2 className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    )}
                    
                    {/* Full Chart View - Use conditional rendering to avoid recharts height/width errors */}
                    {!chart.isMinimized && (
                      <div className="mt-2">
                        <ChartWrapper
                          chart={chart}
                          index={index}
                          events={events}
                          hoveredEventId={hoveredEventId}
                          onEventHover={onEventHover}
                          correlationVisible={correlationVisible}
                          onCorrelationVisibilityChange={onCorrelationVisibilityChange}
                          onMetricToggle={(metrics) => handleMetricToggle(index, metrics)}
                          globalDateRange={globalDateRange}
                          isAnnotationMode={globalAnnotationMode || chart.isAnnotationMode}
                          onAnnotationModeChange={(mode) => {
                            setCharts(prevCharts => prevCharts.map((c, i) => 
                              i === index ? { ...c, isAnnotationMode: mode } : c
                            ));
                          }}
                          annotationTool={globalAnnotationTool}
                          annotationColor={globalAnnotationColor}
                          showAnnotationToolbar={false}
                          refreshKey={refreshKey}
                        />
                      </div>
                    )}
                  </>
                )}
              </Card>
            </motion.div>
          ))}
          
          {/* Add Chart Slot - Auto-minimizes with odd chart count for visual balance */}
          {charts.length < MAX_CHARTS && (
            <motion.div
              key="add-chart-slot"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {/* 
                Display Logic:
                - Even chart count (0, 2, 4) → Full expanded Add Chart slot
                - Odd chart count (1, 3, 5) → Minimized horizontal line (matches minimized chart height)
                This ensures visual balance in the 2-column grid
              */}
              {(isAddChartVisible && charts.length % 2 === 0) ? (
                <Card className="p-6 h-full flex flex-col border-2 border-dashed border-blue-300 hover:border-blue-400 transition-all bg-gradient-to-br from-blue-50/20 to-purple-50/20 hover:from-blue-50/40 hover:to-purple-50/40 relative">
                  {/* Hide button when only 1 chart */}
                  {charts.length === 1 && (
                    <button
                      onClick={() => setIsAddChartVisible(false)}
                      className="absolute top-3 right-3 p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                      title="Hide Add Chart section"
                    >
                      <Minimize2 className="h-4 w-4" />
                    </button>
                  )}
                  <div className="flex-1 flex flex-col items-center justify-center py-20">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center mb-4">
                      <Plus className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Add Chart</h3>
                    <p className="text-sm text-gray-600 mb-6 text-center max-w-md px-4">
                      Compare data from multiple channels side-by-side (up to {MAX_CHARTS} charts)
                    </p>
                    <Button
                      onClick={handleAddChart}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Chart ({charts.length}/{MAX_CHARTS})
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="p-3 h-auto border-2 border-gray-200 hover:border-blue-300 transition-all bg-gradient-to-br from-blue-50/10 to-purple-50/10 hover:from-blue-50/30 hover:to-purple-50/30">
                  <div
                    className="w-full py-2 cursor-pointer hover:opacity-80 active:scale-[0.99] transition-all group flex items-center gap-3"
                    onPointerDown={(e) => {
                      console.log('🔥 Add Chart clicked');
                      handleUploadFile();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    title="Click to add a new chart"
                  >
                    {/* Plus icon on left */}
                    <Plus className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                    
                    {/* Horizontal line matching minimized chart style */}
                    <div className="flex-1 h-[3px] bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300 group-hover:from-blue-400 group-hover:via-purple-400 group-hover:to-cyan-400 rounded-full relative overflow-hidden shadow-sm pointer-events-none transition-all">
                      {/* Animated shimmer effect on hover */}
                      <div 
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" 
                        style={{
                          animation: 'shimmer 2s infinite',
                          backgroundSize: '200% 100%'
                        }}
                      />
                    </div>
                    
                    {/* Text on right */}
                    <span className="text-xs font-medium text-slate-600 group-hover:text-blue-600 whitespace-nowrap transition-colors">Add Chart</span>
                  </div>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Chart Dialog */}
      <Dialog open={showAddChartDialog} onOpenChange={setShowAddChartDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Chart</DialogTitle>
            <DialogDescription>
              Choose how you want to add a new chart.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button
              onClick={handleUploadFile}
              className="w-full h-24 flex flex-col items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
            >
              <Upload className="h-8 w-8" />
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-base">Upload CSV File</span>
                <span className="text-xs text-blue-100">Analyze data with charts and metrics</span>
              </div>
            </Button>
            <Button
              onClick={handleUploadImage}
              variant="outline"
              className="w-full h-24 flex flex-col items-center justify-center gap-3 border-2 border-blue-300 hover:border-blue-400 hover:bg-blue-50 transition-all"
            >
              <ImageIcon className="h-8 w-8 text-blue-600" />
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-base text-gray-900">Upload Image</span>
                <span className="text-xs text-gray-600">Add a reference image or screenshot</span>
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}