// DataInsight Performance Report - Updated with Share functionality
// Features: Custom shareable links with slug editing, visual feedback on edit mode
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Loader2, TrendingUp, TrendingDown, Calendar, ChevronDown, ChevronUp, GripVertical, Save, FileText, Zap, CheckCircle, ArrowLeft, Minimize2, Maximize2, ClipboardList, Upload, Eye, EyeOff, Send, Plus, Trash2, Search, RotateCcw, CalendarDays, Lightbulb, Sparkles, Target, ListTodo, BarChart3, LayoutGrid, Table as TableIcon, Pencil, LogOut, Share2, Copy, CheckSquare } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { getApiUrl, getApiHeaders } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';
import MultiLineChart from './MultiLineChart';
import KPICards from './KPICards';
import { KPITable } from './KPITable';
import { RichTextEditorEnhanced } from './RichTextEditorEnhanced';
import { DecisionEngineMeetingNotes } from './DecisionEngineMeetingNotes';
import { EventDialogAI } from './EventDialogAI';
import { EventListDialog } from './EventListDialog';
import { EventsListSimplified } from './EventsListSimplified';
import { EventCalendarView } from './EventCalendarView';
import { CampaignReviewCenter } from './CampaignReviewCenter';
import { AIInsights } from './AIInsights';
import { ChecklistComponent, ChecklistItem, ChecklistStatus } from './ChecklistComponent';
import { TaskChecklist, TaskChecklistRef } from './TaskChecklist';
import { MetricSelector } from './MetricSelector';
import { MetricSelectorDraggable } from './MetricSelectorDraggable';
import { GoalTracker } from './GoalTracker';
import { GoalListDialog } from './GoalListDialog';
import { DateRangePicker } from './DateRangePicker';
import { DateComparisonPanel } from './DateComparisonPanel';
import { AnalysisBlueprintPanel } from './AnalysisBlueprintPanel';
import { NotesSaveButton } from './NotesSaveButton';
import { MultiChartManager } from './MultiChartManager';
import { CrossChannelInsights } from './CrossChannelInsights';
import { NotificationCenter, Notification, NotificationType } from './NotificationCenter';
import { useNotification } from '../contexts/NotificationContext';
import { GlobalAnnotationToolbar } from './GlobalAnnotationToolbar';
import { useCollaboration } from '../contexts/CollaborationContext';
import { ActiveCollaborators, CollaborativeCursors, TypingIndicator } from './CollaborationIndicators';
import { ParticipantsSection, Participant } from './ParticipantsSection';
import { ParticipantAvatars } from './ParticipantAvatars';
import { InviteMembersModal } from './InviteMembersModal';
import { toast } from 'sonner@2.0.3';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { getChannelSampleData, type ChannelIcon } from '../utils/channelSampleData';

interface PerformanceReportProps {
  analysisId: string;
  fileName: string;
  onStartOver: () => void;
  user?: SupabaseUser | null; // Optional current user from Google OAuth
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

interface AnalysisData {
  raw: {
    fileName: string;
    headers: string[];
    rows: Record<string, string>[];
    uploadedAt: string;
  };
  analysis: {
    summary: {
      totalRows: number;
      totalColumns: number;
      numericColumns: number;
      completeness: number;
    };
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
    trends: any[];
    insights: Array<{
      type: string;
      title: string;
      description: string;
      impact: string;
    }>;
    chartData: Array<Record<string, any>>;
  };
}

export function PerformanceReport({ analysisId, fileName, onStartOver, user }: PerformanceReportProps) {
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [notes, setNotes] = useState('');
  const [events, setEvents] = useState<EventData[]>([]);
  const [aiInsights, setAiInsights] = useState('');
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [kpiMetrics, setKpiMetrics] = useState<string[]>([]);
  const [decisionsCount, setDecisionsCount] = useState(0);
  
  // 🎯 CRITICAL: Create a safe setter that ALWAYS deduplicates KPI metrics
  const setKpiMetricsSafe = useCallback((metrics: string[] | ((prev: string[]) => string[])) => {
    setKpiMetrics(prev => {
      // Handle function updates
      const newMetrics = typeof metrics === 'function' ? metrics(prev) : metrics;
      
      // Deduplicate using Set
      const uniqueMetrics = Array.from(new Set(newMetrics));
      
      // Log if duplicates were found
      if (uniqueMetrics.length !== newMetrics.length) {
        console.error('🚨 DUPLICATE KPI METRICS DETECTED AND REMOVED!');
        console.error('  - Original metrics:', newMetrics);
        console.error('  - Deduplicated metrics:', uniqueMetrics);
        console.trace('Stack trace for duplicate detection:');
      }
      
      return uniqueMetrics;
    });
  }, []);
  
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  
  // 🎯 Calculate completed tasks count (including subtasks)
  const completedTasksCount = React.useMemo(() => {
    const countCompleted = (items: ChecklistItem[]): number => {
      return items.reduce((count, item) => {
        let itemCount = item.completed ? 1 : 0;
        if (item.subtasks && item.subtasks.length > 0) {
          itemCount += countCompleted(item.subtasks);
        }
        return count + itemCount;
      }, 0);
    };
    return countCompleted(checklistItems);
  }, [checklistItems]);
  
  const [blueprintPanelOpen, setBlueprintPanelOpen] = useState(false);
  const taskChecklistRef = useRef<TaskChecklistRef>(null);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().split('T')[0]);
  const [correlationVisible, setCorrelationVisible] = useState(false);
  const [checklistMinimized, setChecklistMinimized] = useState(false);
  const [checklistWidth, setChecklistWidth] = useState(33.33); // Width percentage (default 1/3)
  const [isDragging, setIsDragging] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [localTitle, setLocalTitle] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  
  // 🎯 Convert participants to DecisionEngineMeetingNotes format (with initials and colors)
  const meetingParticipants = React.useMemo(() => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500', 'bg-red-500'];
    const result: Array<{ id: string; name: string; initials: string; color: string }> = [];
    
    // Add current user first if authenticated
    if (user) {
      const userName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
      const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      result.push({
        id: user.id,
        name: userName,
        initials: initials,
        color: 'bg-orange-500' // Current user gets orange (matching profile icon)
      });
    }
    
    // Add other participants
    participants.forEach((participant, index) => {
      // Skip if already added (current user)
      if (user && (participant.id === user.id || participant.email === user.email)) {
        return;
      }
      
      const initials = participant.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      // Offset by 1 if user is present to avoid color clash
      const colorIndex = user ? (index + 1) % colors.length : index % colors.length;
      result.push({
        id: participant.id,
        name: participant.name,
        initials: initials,
        color: colors[colorIndex]
      });
    });
    
    return result;
  }, [user, participants]);
  
  // 🔔 Notification system - use shared context
  const { notifications, addNotification, markAsRead, clearAll, remove } = useNotification();
  
  // 🤝 Real-time collaboration
  const { collaborators, isConnected, broadcastCursor, broadcastTyping, broadcastUpdate, onRemoteUpdate } = useCollaboration();
  const prevCollaboratorsRef = useRef<typeof collaborators>([]);
  
  // 📨 Invite members modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  
  // 🔗 Share dropdown state
  const [shareDropdownOpen, setShareDropdownOpen] = useState(false);
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const [reportSlug, setReportSlug] = useState(analysisId);
  const [editedSlug, setEditedSlug] = useState(analysisId);
  const shareDropdownRef = useRef<HTMLDivElement>(null);
  
  // 👤 Profile dropdown state
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  
  // 🎯 NEW: Track which chart is selected for KPI cards
  const [selectedChartId, setSelectedChartId] = useState<string>('primary-chart');
  const [selectedChartData, setSelectedChartData] = useState<{
    data: any[];
    metrics: Record<string, any>;
  } | null>(null);
  
  // 🎯 NEW: KPI display mode (cards, bars, or table)
  const [kpiDisplayMode, setKpiDisplayMode] = useState<'grid' | 'bar' | 'table'>('grid');
  
  // 🎯 NEW: Track all charts for cross-channel insights
  const [allCharts, setAllCharts] = useState<any[]>([]);
  
  // 🎯 NEW: Loading state for KPI cards when date filters change
  const [kpiLoading, setKpiLoading] = useState(false);
  
  // 🎯 NEW: Smooth transition state for chart switching
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // 🎯 NEW: Global date filter for all charts
  const [globalDateRange, setGlobalDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  
  // 🎯 NEW: Track if global filter was just changed (to distinguish from individual chart filters)
  const globalFilterChangedRef = React.useRef(false);
  
  // 🎯 NEW: Global annotation mode for all charts
  const [globalAnnotationMode, setGlobalAnnotationMode] = useState(false);
  const [globalAnnotationTool, setGlobalAnnotationTool] = useState<'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null>(null);
  const [globalAnnotationColor, setGlobalAnnotationColor] = useState('#EF4444');
  const [annotationRefreshKey, setAnnotationRefreshKey] = useState(0); // 🎯 NEW: Force re-render of annotations
  
  // 🎯 SAFETY: Auto-clear loading state if it gets stuck (max 2 seconds)
  useEffect(() => {
    if (kpiLoading) {
      const timeout = setTimeout(() => {
        console.warn('⚠️ KPI loading state timeout - force clearing');
        setKpiLoading(false);
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [kpiLoading]);
  
  // 🎯 NEW: Function to clear all individual chart date ranges when global filter is applied
  const clearIndividualChartFilters = () => {
    console.log('🧹 Clearing all individual chart date ranges to apply global filter');
    setAllCharts(prevCharts => 
      prevCharts.map(chart => ({
        ...chart,
        dateRange: { from: undefined, to: undefined }
      }))
    );
  };
  
  // 🎯 REMOVED: Global date range filtering - each chart now handles its own date filtering
  // const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  
  // 🔧 Fix ROAS Metadata Function
  // 🎯 NEW: Comparison range state for period-over-period analysis
  const [comparisonRange, setComparisonRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });

  // 🎯 NEW: Data grouping state (daily, weekly, monthly)
  const [dataGrouping, setDataGrouping] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // 🎯 NEW: Comparison period state (WoW, MoM, QoQ)
  const [comparisonPeriod, setComparisonPeriod] = useState<'WoW' | 'MoM' | 'QoQ' | 'All'>('All');

  // 🎯 MEMOIZED: Complete chart configurations for sample mode (prevents infinite loop)
  const sampleChartConfigs = React.useMemo(() => {
    if (analysisId !== 'sample') return { primary: null, additional: [] };
    
    // Get sample data for all channels
    const googleAdsData = getChannelSampleData('google-ads');
    const instagramData = getChannelSampleData('instagram');
    const metaData = getChannelSampleData('meta');
    const youtubeData = getChannelSampleData('youtube');
    
    // Get available metrics from the first channel
    const allMetrics = Object.keys(googleAdsData.metrics);
    
    // USE THE SAME METRICS FOR ALL CHANNELS - the data itself is drastically different
    const sharedMetrics = allMetrics.slice(0, 4);  // Same 4 metrics for all channels
    
    return {
      primary: {
        data: googleAdsData.chartData,
        metrics: sharedMetrics
      },
      additional: [
        {
          id: 'chart-instagram',
          fileName: 'Instagram',
          data: instagramData.chartData,
          availableMetrics: allMetrics,
          selectedMetrics: sharedMetrics,  // SAME metrics as primary
          metricMetadata: instagramData.metrics,
          isMinimized: false,
          analysisId: analysisId,
          dateRange: { from: undefined, to: undefined },
          selectedIcon: 'instagram',
          isAnnotationMode: false
        },
        {
          id: 'chart-meta',
          fileName: 'Meta',
          data: metaData.chartData,
          availableMetrics: allMetrics,
          selectedMetrics: sharedMetrics,  // SAME metrics as primary
          metricMetadata: metaData.metrics,
          isMinimized: false,
          analysisId: analysisId,
          dateRange: { from: undefined, to: undefined },
          selectedIcon: 'meta',
          isAnnotationMode: false
        },
        {
          id: 'chart-youtube',
          fileName: 'YouTube',
          data: youtubeData.chartData,
          availableMetrics: allMetrics,
          selectedMetrics: sharedMetrics,  // SAME metrics as primary
          metricMetadata: youtubeData.metrics,
          isMinimized: false,
          analysisId: analysisId,
          dateRange: { from: undefined, to: undefined },
          selectedIcon: 'youtube',
          isAnnotationMode: false
        }
      ]
    };
  }, [analysisId, fileName]);

  // 🎯 ELITE INTELLIGENCE: Filter metrics for charts using superior marketing dictionary
  const isDateColumn = (columnName: string): boolean => {
    const name = columnName.toLowerCase();
    return name.includes('date') || name.includes('time') || name.includes('day') || 
           name.includes('month') || name.includes('year') || name.includes('timestamp') ||
           name.includes('created') || name.includes('updated');
  };

  const isChartSuitable = (columnName: string): boolean => {
    // Import the chart suitability detection at the component level
    const name = columnName.toLowerCase();
    
    // 🚫 EXCLUDE: ID fields, names, labels, and textual identifiers
    const excludePatterns = [
      /\bid\b/i,                   // Any field containing "id" as standalone word (case insensitive)
      /id$/i,                      // Any field ending with "id" (case insensitive) - catches keywordid, campaignid, etc.
      /\bID\b/,                    // Any field containing uppercase "ID"
      /ID$/,                       // Any field ending with uppercase "ID"
      /\bname\b/,                  // Any field containing "name"
      /\btitle\b/,                 // Any field containing "title"
      /\blabel\b/,                 // Any field containing "label"
      /\bcategory\b/,              // Any field containing "category"
      /\btype\b/,                  // Any field containing "type"
      /\bstatus\b/,                // Any field containing "status"
      /\bdevice\b/,                // Any field containing "device"
      /\bplatform\b/,              // Any field containing "platform"
      /\bgeo\b/,                   // Any field containing "geo"
      /\blocation\b/,              // Any field containing "location"
      /\bregion\b/,                // Any field containing "region"
      /\bcountry\b/,               // Any field containing "country"
      /\bstate\b/,                 // Any field containing "state"
      /\bcity\b/,                  // Any field containing "city"
      /\bage\b/,                   // Any field containing "age"
      /\bgender\b/,                // Any field containing "gender"
      /\bkeyword\b/,               // Any field containing "keyword"
      /\bquery\b/,                 // Any field containing "query"
      /\bplacement\b/,             // Any field containing "placement"
      /\bcampaign.*id/i,           // Campaign ID variations (case insensitive)
      /\badgroup.*id/i,            // Ad Group ID variations (case insensitive)
      /\bad.*group.*id/i,          // Ad Group ID variations (case insensitive)
      /\bad.*id/i,                 // Ad ID variations (case insensitive)
      /\bcreative.*id/i,           // Creative ID variations (case insensitive)
      /^identifier/,               // Fields starting with "identifier"
      /^id$/i                      // Exact "id" field (case insensitive)
    ];
    
    // Check if column matches any exclude pattern
    const shouldExclude = excludePatterns.some(pattern => pattern.test(columnName));
    
    if (shouldExclude) {
      console.log(`🚫 CHART EXCLUSION: "${columnName}" excluded (ID/Label field)`);
      return false;
    }
    
    // ✅ INCLUDE: Numeric marketing metrics suitable for charting
    return true;
  };

  // 🎯 NEW: Filter metrics suitable for KPI cards (exclude ID fields)
  const isKPISuitable = (columnName: string): boolean => {
    const name = columnName.toLowerCase();
    
    // 🚫 EXCLUDE: ID fields and other non-metric identifiers
    const excludePatterns = [
      /\bid\b/i,                   // Any field containing "id" as standalone word (case insensitive)
      /id$/i,                      // Any field ending with "id" (case insensitive) - catches keywordid, campaignid, etc.
      /\bID\b/,                    // Any field containing uppercase "ID"
      /ID$/,                       // Any field ending with uppercase "ID"
      /\bname\b/,                  // Any field containing "name"
      /\btitle\b/,                 // Any field containing "title"
      /\blabel\b/,                 // Any field containing "label"
      /\bcategory\b/,              // Any field containing "category"
      /\btype\b/,                  // Any field containing "type"
      /\bstatus\b/,                // Any field containing "status"
      /\bdevice\b/,                // Any field containing "device"
      /\bplatform\b/,              // Any field containing "platform"
      /\bgeo\b/,                   // Any field containing "geo"
      /\blocation\b/,              // Any field containing "location"
      /\bregion\b/,                // Any field containing "region"
      /\bcountry\b/,               // Any field containing "country"
      /\bstate\b/,                 // Any field containing "state"
      /\bcity\b/,                  // Any field containing "city"
      /\bage\b/,                   // Any field containing "age"
      /\bgender\b/,                // Any field containing "gender"
      /\bkeyword\b/,               // Any field containing "keyword"
      /\bquery\b/,                 // Any field containing "query"
      /\bplacement\b/,             // Any field containing "placement"
      /\bcampaign.*id/i,           // Campaign ID variations (case insensitive)
      /\badgroup.*id/i,            // Ad Group ID variations (case insensitive)
      /\bad.*group.*id/i,          // Ad Group ID variations (case insensitive)
      /\bad.*id/i,                 // Ad ID variations (case insensitive)
      /\bcreative.*id/i,           // Creative ID variations (case insensitive)
      /^identifier/,               // Fields starting with "identifier"
      /^id$/i                      // Exact "id" field (case insensitive)
    ];
    
    // Check if column matches any exclude pattern
    const shouldExclude = excludePatterns.some(pattern => pattern.test(columnName));
    
    if (shouldExclude) {
      console.log(`🚫 KPI EXCLUSION: "${columnName}" excluded (ID/Label field)`);
      return false;
    }
    
    console.log(`✅ KPI INCLUSION: "${columnName}" included (marketing metric)`);
    return true;
  };

  // 🎯 Helper: Parse date string without timezone conversion
  const parseDateWithoutTimezone = (dateStr: string | Date): Date => {
    if (dateStr instanceof Date) {
      return dateStr;
    }
    
    const str = String(dateStr);
    
    // Handle ISO format dates (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
      const [year, month, day] = str.split('T')[0].split('-');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0); // Use noon to avoid edge cases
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

  // 🎯 Helper: Calculate first week (Monday to Sunday) from chart data
  const calculateFirstWeek = (chartData: any[]): { from: Date; to: Date } | null => {
    if (!chartData || chartData.length === 0) {
      return null;
    }

    // Find the earliest date in the data
    let earliestDate: Date | null = null;
    chartData.forEach(item => {
      if (item.date) {
        const date = parseDateWithoutTimezone(item.date);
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

  // 🎯 REMOVED: Global dataStartDate - no longer needed without global date picker
  /* const dataStartDate = React.useMemo(() => {
    if (!data?.analysis.chartData || data.analysis.chartData.length === 0) {
      return undefined;
    }

    let earliestDate: Date | undefined = undefined;
    
    data.analysis.chartData.forEach(item => {
      if (item.date) {
        const date = parseDateWithoutTimezone(item.date);
        if (!earliestDate || date < earliestDate) {
          earliestDate = date;
        }
      }
    });

    console.log('📅 Data start date for calendar:', earliestDate);
    return earliestDate;
  }, [data?.analysis.chartData]); */

  // 🎯 REMOVED: Global date filtering - each chart now handles its own date filtering
  // This prevents date range selection in one chart from affecting other charts
  const filteredChartData = React.useMemo(() => {
    return data?.analysis.chartData || [];
  }, [data?.analysis.chartData]);

  // 🎯 NEW: Comparison period data filtering
  const comparisonChartData = React.useMemo(() => {
    if (!data?.analysis.chartData || !comparisonRange.from || !comparisonRange.to) {
      console.log('📊 No comparison data:', { 
        hasData: !!data?.analysis.chartData, 
        hasFrom: !!comparisonRange.from, 
        hasTo: !!comparisonRange.to 
      });
      return [];
    }

    const filtered = data.analysis.chartData.filter(item => {
      if (!item.date) return false;
      
      const itemDate = parseDateWithoutTimezone(item.date);
      const isAfterStart = itemDate >= comparisonRange.from!;
      const isBeforeEnd = itemDate <= comparisonRange.to!;
      
      return isAfterStart && isBeforeEnd;
    });
    
    console.log('📊 Comparison data filtered:', filtered.length, 'points from', comparisonRange.from, 'to', comparisonRange.to);
    return filtered;
  }, [data?.analysis.chartData, comparisonRange]);

  // 🎯 NEW: Data grouping logic (daily, weekly, monthly)
  const groupedChartData = React.useMemo(() => {
    if (!filteredChartData || filteredChartData.length === 0) {
      return [];
    }

    // If daily, format dates as MM/DD
    if (dataGrouping === 'daily') {
      return filteredChartData.map(item => {
        if (!item.date) return item;
        const date = parseDateWithoutTimezone(item.date);
        const displayDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
        return {
          ...item,
          name: displayDate
        };
      });
    }

    // Removed console.log for performance optimization

    // Sort data by date first to ensure proper grouping
    const sortedData = [...filteredChartData].sort((a, b) => {
      if (!a.date || !b.date) return 0;
      return parseDateWithoutTimezone(a.date).getTime() - parseDateWithoutTimezone(b.date).getTime();
    });

    // Group by week or month using actual dates
    const grouped = new Map<string, any>();

    sortedData.forEach(item => {
      if (!item.date) return;

      const date = parseDateWithoutTimezone(item.date);
      let groupKey: string;
      
      if (dataGrouping === 'weekly') {
        // Create a week key based on the year and week number
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const weekNumber = Math.ceil((((date.getTime() - startOfYear.getTime()) / 86400000) + startOfYear.getDay() + 1) / 7);
        groupKey = `${date.getFullYear()}-W${weekNumber}`;
      } else {
        // Monthly - use year and month
        groupKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      }

      if (!grouped.has(groupKey)) {
        // Use the FIRST actual date in this group as the display date (MM/DD format)
        const displayDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
        grouped.set(groupKey, {
          date: item.date, // Keep original date for reference
          name: displayDate, // Use MM/DD format
          groupKey: groupKey,
          firstDate: date, // Track the first date
          counts: {} as Record<string, number>
        });
      }

      const groupData = grouped.get(groupKey)!;

      // Aggregate all numeric metrics
      Object.keys(item).forEach(key => {
        if (key !== 'date' && key !== 'name' && typeof item[key] === 'number') {
          if (!groupData[key]) {
            groupData[key] = 0;
            groupData.counts[key] = 0;
          }
          groupData[key] += item[key];
          groupData.counts[key]++;
        }
      });
    });

    // Convert map to array and calculate averages for rate metrics
    const result = Array.from(grouped.values())
      .sort((a, b) => a.firstDate.getTime() - b.firstDate.getTime()) // Sort by first date
      .map(item => {
        const resultItem: any = { date: item.date, name: item.name };
        
        Object.keys(item).forEach(key => {
          if (key !== 'date' && key !== 'name' && key !== 'counts' && key !== 'groupKey' && key !== 'firstDate') {
            const metricName = key.toLowerCase();
            // Use average for rates and percentages, sum for counts and totals
            if (metricName.includes('rate') || metricName.includes('percent') || metricName.includes('ctr') || 
                metricName.includes('cpc') || metricName.includes('cpm') || metricName.includes('cpa')) {
              resultItem[key] = item[key] / (item.counts[key] || 1);
            } else {
              resultItem[key] = item[key]; // Sum for counts, revenue, cost, etc.
            }
          }
        });

        return resultItem;
      });

    // Removed console.log for performance optimization

    return result;
  }, [filteredChartData, dataGrouping]);

  // 🎯 NEW: Grouped comparison data (same logic as primary but for comparison period)
  const groupedComparisonData = React.useMemo(() => {
    if (!comparisonChartData || comparisonChartData.length === 0) {
      console.log('📊 No grouped comparison data');
      return [];
    }
    console.log('📊 Grouping comparison data:', comparisonChartData.length, 'points');

    // If daily, return as-is
    if (dataGrouping === 'daily') {
      return comparisonChartData;
    }

    // Sort data by date first
    const sortedData = [...comparisonChartData].sort((a, b) => {
      const dateA = parseDateWithoutTimezone(a.date || a.name);
      const dateB = parseDateWithoutTimezone(b.date || a.name);
      return dateA.getTime() - dateB.getTime();
    });

    // Group by week or month
    const grouped: Record<string, any> = {};

    sortedData.forEach(item => {
      const itemDate = parseDateWithoutTimezone(item.date || item.name);
      let groupKey: string;

      if (dataGrouping === 'weekly') {
        const startOfWeek = new Date(itemDate);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day;
        startOfWeek.setDate(diff);
        groupKey = `${startOfWeek.getFullYear()}-W${Math.ceil((startOfWeek.getTime() - new Date(startOfWeek.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000))}`;
      } else {
        groupKey = `${itemDate.getFullYear()}-${(itemDate.getMonth() + 1).toString().padStart(2, '0')}`;
      }

      if (!grouped[groupKey]) {
        const displayDate = `${(itemDate.getMonth() + 1).toString().padStart(2, '0')}/${itemDate.getDate().toString().padStart(2, '0')}`;
        grouped[groupKey] = { 
          date: itemDate.toISOString().split('T')[0], 
          name: displayDate,
          groupKey,
          counts: {},
          firstDate: itemDate
        };
      }

      Object.keys(item).forEach(key => {
        if (key !== 'date' && key !== 'name') {
          const value = parseFloat(item[key]);
          if (!isNaN(value)) {
            if (!grouped[groupKey][key]) {
              grouped[groupKey][key] = 0;
              grouped[groupKey].counts[key] = 0;
            }
            grouped[groupKey][key] += value;
            grouped[groupKey].counts[key] += 1;
          }
        }
      });
    });

    const result = Object.values(grouped)
      .sort((a: any, b: any) => a.firstDate.getTime() - b.firstDate.getTime())
      .map((item: any) => {
        const resultItem: any = { date: item.date, name: item.name };
        
        Object.keys(item).forEach(key => {
          if (key !== 'date' && key !== 'name' && key !== 'counts' && key !== 'groupKey' && key !== 'firstDate') {
            const metricName = key.toLowerCase();
            if (metricName.includes('rate') || metricName.includes('percent') || metricName.includes('ctr') || 
                metricName.includes('cpc') || metricName.includes('cpm') || metricName.includes('cpa')) {
              resultItem[key] = item[key] / (item.counts[key] || 1);
            } else {
              resultItem[key] = item[key];
            }
          }
        });

        return resultItem;
      });

    return result;
  }, [comparisonChartData, dataGrouping]);

  // 🎯 REMOVED: Global date range change handler - no longer needed with per-chart filtering
  /* const handleDateRangeChange = useCallback((
    range: { from: Date | undefined; to: Date | undefined },
    comparisonData?: { 
      primary: { from: Date | undefined; to: Date | undefined }; 
      comparison?: { from: Date | undefined; to: Date | undefined } 
    }
  ) => {
    console.log('📅 Date range changed:', {
      from: range.from,
      to: range.to,
      comparisonData
    });
    
    setDateRange(range);
    
    // Store comparison range if provided
    if (comparisonData?.comparison) {
      setComparisonRange(comparisonData.comparison);
      console.log('📊 Comparison range set:', comparisonData.comparison);
    } else {
      setComparisonRange({ from: undefined, to: undefined });
    }
  }, []); */


  // Calculate available metrics only when data exists
  // 🎯 USE metricOrder FROM BACKEND TO PRESERVE ORIGINAL CSV COLUMN ORDER
  const metricKeys = React.useMemo(() => {
    if (!data) return [];
    
    // If backend provided metricOrder, use it (preserves CSV column order)
    if (data.analysis.metricOrder && Array.isArray(data.analysis.metricOrder)) {
      console.log('📊 Using backend metricOrder to preserve CSV column order:', data.analysis.metricOrder);
      return data.analysis.metricOrder.filter((key: string) => !isDateColumn(key));
    }
    
    // Fallback to Object.keys if metricOrder not available
    console.log('⚠️ metricOrder not available, using Object.keys (order may vary)');
    return Object.keys(data.analysis.metrics).filter(key => !isDateColumn(key));
  }, [data?.analysis.metrics, data?.analysis.metricOrder]);
  const availableMetrics = React.useMemo(() => 
    metricKeys.filter(key => isChartSuitable(key)), 
    [metricKeys]
  );

  // Memoize metric metadata to prevent unnecessary chart re-renders
  const metricMetadata = React.useMemo(() => 
    data?.analysis.metrics || {}, 
    [data?.analysis.metrics]
  );

  // Memoize filtered upcoming events
  const upcomingEvents = React.useMemo(() => {
    return events.filter(event => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(event.startDate);
      startDate.setHours(0, 0, 0, 0);
      return startDate.getTime() >= today.getTime();
    });
  }, [events]);

  // Memoize chart data dates
  const chartDataDates = React.useMemo(() => 
    data?.analysis.chartData?.map(d => d.date) || [], 
    [data?.analysis.chartData]
  );

  // Memoize event handlers
  const handleEventEditClick = useCallback((event: EventData) => {
    setSelectedEvent(event);
  }, []);

  // Sign out handler
  const handleSignOut = async () => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        toast.error('Failed to sign out');
        return;
      }
      
      // Clear any local storage data
      localStorage.clear();
      sessionStorage.clear();
      
      toast.success('Signed out successfully');
      
      // Redirect to landing page
      window.location.href = '/';
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  // Share dropdown handlers
  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/report/${reportSlug}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('Link copied to clipboard!', {
        description: 'Share this link with collaborators'
      });
      setShareDropdownOpen(false);
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const handleSaveSlug = async () => {
    if (!editedSlug.trim()) {
      toast.error('Please enter a valid slug');
      return;
    }

    try {
      // Save the slug mapping to the server
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-slug`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          analysisId,
          slug: editedSlug.trim()
        })
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Failed to save slug');
        console.error('Error saving slug:', error);
        return;
      }

      setReportSlug(editedSlug.trim());
      setIsEditingSlug(false);
      toast.success('Link updated successfully');
    } catch (error) {
      console.error('Error saving slug:', error);
      toast.error('Failed to update link. Please try again.');
    }
  };

  // Load existing slug on mount
  useEffect(() => {
    const loadExistingSlug = async () => {
      try {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/get-slug-from-analysis/${analysisId}`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.slug) {
            setReportSlug(data.slug);
            setEditedSlug(data.slug);
            console.log('✅ Loaded existing slug:', data.slug);
          }
        }
      } catch (error) {
        console.log('No existing slug found, using default:', analysisId);
      }
    };

    loadExistingSlug();
  }, [analysisId, projectId, publicAnonKey]);

  // Click outside handler for share dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareDropdownRef.current && !shareDropdownRef.current.contains(event.target as Node)) {
        setShareDropdownOpen(false);
        setIsEditingSlug(false);
        setEditedSlug(reportSlug);
      }
    };

    if (shareDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [shareDropdownOpen, reportSlug]);

  // Click outside handler for profile dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [profileDropdownOpen]);

  // 🎯 OPTIMIZED: Handler for chart selection with smooth transitions
  const handleChartSelect = useCallback((chartId: string, chartData: any[], chartMetrics: Record<string, any>, availableMetrics?: string[]) => {
    const startTime = performance.now();
    
    console.log('\n📊 Chart selection started:', chartId);
    
    // 🎯 Start smooth transition
    setIsTransitioning(true);
    
    // 🎯 CRITICAL FIX: Use availableMetrics parameter (CSV column order) if provided
    let csvOrderedMetrics: string[];
    
    if (availableMetrics) {
      csvOrderedMetrics = availableMetrics.filter(metric => 
        isKPISuitable(metric) && chartMetrics[metric] !== undefined
      );
    } else {
      const selectedChart = allCharts.find(chart => chart.id === chartId);
      csvOrderedMetrics = selectedChart
        ? selectedChart.availableMetrics.filter(metric => 
            isKPISuitable(metric) && chartMetrics[metric] !== undefined
          )
        : Object.keys(chartMetrics).filter(metric => isKPISuitable(metric));
    }
    
    // 🎯 Update state naturally (no flushSync - let React batch optimally)
    setSelectedChartId(chartId);
    setSelectedChartData({
      data: chartData,
      metrics: chartMetrics
    });
    
    const defaultMetrics = csvOrderedMetrics.slice(0, 4);
    setKpiMetricsSafe(defaultMetrics);
    
    // End transition after a smooth delay
    setTimeout(() => {
      setIsTransitioning(false);
      const totalTime = performance.now() - startTime;
      console.log(`✅ Chart switch completed in ${totalTime.toFixed(2)}ms`);
    }, 150);
  }, [allCharts]);

  // 🎯 NEW: Update KPI summary when global date filter changes
  useEffect(() => {
    console.log('🔍 Global filter useEffect triggered. Flag value:', globalFilterChangedRef.current);
    
    // Only trigger if the global filter was explicitly changed by the user
    if (!globalFilterChangedRef.current) {
      console.log('⏭️ Skipping KPI update - global filter was not explicitly changed by user');
      return;
    }
    
    // Reset the flag after processing
    globalFilterChangedRef.current = false;
    
    // Only trigger if we have data and the global date range has been set
    if (!data?.analysis.chartData || !data?.analysis.metrics) {
      console.log('⏭️ Skipping KPI update - no data available');
      return;
    }

    console.log('🌍 Global date filter changed by user, recalculating KPI...', globalDateRange);

    // 🎯 Clear all individual chart date ranges so global filter takes effect
    clearIndividualChartFilters();

    // Apply global date filter to the first chart's data
    let filteredData = data.analysis.chartData;
    
    if (globalDateRange.from || globalDateRange.to) {
      filteredData = data.analysis.chartData.filter(item => {
        const itemDate = parseDateWithoutTimezone(item.date);
        const fromMatch = !globalDateRange.from || itemDate >= globalDateRange.from;
        const toMatch = !globalDateRange.to || itemDate <= globalDateRange.to;
        return fromMatch && toMatch;
      });
      console.log(`📊 Filtered data from ${data.analysis.chartData.length} to ${filteredData.length} rows based on global date filter`);
    }

    // Recalculate metrics based on filtered data
    const recalculatedMetrics: Record<string, any> = {};
    
    if (filteredData.length > 0) {
      // 🎯 CRITICAL FIX: Use metricKeys (CSV column order) instead of Object.keys(filteredData[0])
      const numericKeys = metricKeys.filter(key => {
        const lowerKey = key.toLowerCase();
        return !lowerKey.includes('date') && 
               !lowerKey.includes('day') && 
               !lowerKey.includes('month') &&
               !lowerKey.includes('id') &&
               filteredData[0] && typeof filteredData[0][key] === 'number';
      });
      
      console.log('📊 Global filter: Using metricKeys for CSV column order:', numericKeys.slice(0, 4));
      
      numericKeys.forEach(key => {
        const values = filteredData.map(row => row[key]).filter(v => typeof v === 'number' && !isNaN(v));
        
        if (values.length > 0) {
          const sum = values.reduce((acc, val) => acc + val, 0);
          const avg = sum / values.length;
          const min = Math.min(...values);
          const max = Math.max(...values);
          
          // Preserve ALL metadata from original metric, then update calculated values
          const originalMetadata = data.analysis.metrics[key] || {};
          recalculatedMetrics[key] = {
            ...originalMetadata,
            sum,
            avg,
            min,
            max,
            count: values.length
          };
        }
      });
    }

    const metricsToUse = Object.keys(recalculatedMetrics).length > 0 
      ? recalculatedMetrics 
      : data.analysis.metrics;

    console.log(`📊 Global filter applied - updating KPI with ${filteredData.length} filtered data points`);
    console.log('📊 Global filter: Passing metricKeys in CSV order:', metricKeys.slice(0, 6));
    
    // 🎯 CRITICAL FIX: Pass metricKeys as 4th parameter to preserve CSV column order
    // Update KPI display with filtered data
    handleChartSelect('primary-chart', filteredData, metricsToUse, metricKeys);
  }, [globalDateRange, data?.analysis.chartData, data?.analysis.metrics, metricKeys, handleChartSelect]);

  useEffect(() => {
    if (analysisId === 'sample') {
      loadSampleData();
    } else {
      loadAnalysisData();
    }
    
    // Clear notes, events, and checklist when switching analyses
    setNotes('');
    setEvents([]);
    setChecklistItems([]);
    setAiInsights('');
  }, [analysisId]);

  // 🎯 REMOVED: Old initialization logic that used unfiltered groupedChartData
  // MultiChartManager now handles initializing selectedChartData with properly filtered data
  
  // ��� SAFETY: Ensure loading is cleared when data becomes available
  useEffect(() => {
    if (data && selectedChartData && kpiMetrics.length > 0) {
      // Data is ready, make sure we're not stuck loading
      setKpiLoading(false);
    }
  }, [data, selectedChartData, kpiMetrics]);

  // 🎯 CRITICAL: Memoize KPI metrics to avoid inline function recreation on every render
  const kpiMetricsForCards = React.useMemo(() => {
    if (!selectedChartData) {
      // Fallback to full analysis metrics
      return Object.fromEntries(
        kpiMetrics.map(key => [key, data?.analysis.metrics[key] || {
          sum: 0,
          avg: 0,
          min: 0,
          max: 0,
          count: 0
        }])
      );
    }

    // Build metrics object from selected chart
    const filteredMetrics = Object.fromEntries(
      kpiMetrics
        .filter(key => selectedChartData.metrics[key]) // Only include metrics that exist in selected chart
        .map(key => [key, selectedChartData.metrics[key]])
    );
    
    // If no matching metrics found, create placeholder metrics to show "Data N/A"
    if (Object.keys(filteredMetrics).length === 0) {
      return Object.fromEntries(
        kpiMetrics.map(key => [key, {
          sum: 0,
          avg: 0,
          min: 0,
          max: 0,
          count: 0
        }])
      );
    }
    
    console.log('📊 PerformanceReport: KPI metrics memoized:', Object.keys(filteredMetrics).map(key => ({
      metric: key,
      count: filteredMetrics[key]?.count,
      sum: filteredMetrics[key]?.sum?.toFixed(2)
    })));
    
    return filteredMetrics;
  }, [selectedChartData, kpiMetrics, data]);

  useEffect(() => {
    if (analysisId !== 'sample') {
      loadNotes();
      loadEvents();
      loadChecklist();
      loadParticipants();
    } else {
      // Load sample participants for demo (matching image: Alex, Sarah, Maya)
      setParticipants([
        {
          id: 'user-1',
          name: 'Alex Johnson',
          email: 'alex@example.com',
          photoUrl: undefined
        },
        {
          id: 'user-2',
          name: 'Sarah Chen',
          email: 'sarah@example.com',
          photoUrl: undefined
        },
        {
          id: 'user-3',
          name: 'Maya Patel',
          email: 'maya@example.com',
          photoUrl: undefined
        }
      ]);
    }
  }, [analysisId, user]); // Re-load when user changes

  // 🤝 Track collaborator join/leave events
  useEffect(() => {
    if (!isConnected || analysisId === 'sample') return;

    const prevIds = prevCollaboratorsRef.current.map(c => c.id);
    const currentIds = collaborators.map(c => c.id);

    // Find who joined
    const joined = collaborators.filter(c => !prevIds.includes(c.id));
    joined.forEach(collab => {
      if (collab.id !== user?.id) { // Don't show notification for ourselves
        toast.success(`${collab.name.split(' ')[0]} joined the workspace`, {
          duration: 3000,
          icon: '👋'
        });
      }
    });

    // Find who left
    const left = prevCollaboratorsRef.current.filter(c => !currentIds.includes(c.id));
    left.forEach(collab => {
      if (collab.id !== user?.id) {
        toast.info(`${collab.name.split(' ')[0]} left the workspace`, {
          duration: 3000
        });
      }
    });

    prevCollaboratorsRef.current = collaborators;
  }, [collaborators, isConnected, analysisId, user?.id]);

  // 🤝 Track cursor movement for collaboration
  useEffect(() => {
    if (!isConnected || analysisId === 'sample') return;

    const handleMouseMove = (e: MouseEvent) => {
      // Throttle cursor updates to every 100ms
      broadcastCursor(e.clientX, e.clientY, 'dashboard');
    };

    // Throttle the mouse move handler
    let timeoutId: NodeJS.Timeout;
    const throttledMouseMove = (e: MouseEvent) => {
      if (timeoutId) return;
      timeoutId = setTimeout(() => {
        handleMouseMove(e);
        clearTimeout(timeoutId);
        timeoutId = null as any;
      }, 100);
    };

    window.addEventListener('mousemove', throttledMouseMove);
    return () => {
      window.removeEventListener('mousemove', throttledMouseMove);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isConnected, analysisId, broadcastCursor]);

  // 🤝 Listen for remote collaboration updates
  useEffect(() => {
    if (!isConnected || analysisId === 'sample') return;

    const cleanup = onRemoteUpdate((type, data, userId) => {
      console.log('📡 [Collaboration] Received remote update:', { type, data, userId });

      switch (type) {
        case 'notes':
          // Update notes from remote user
          setNotes(data.notes);
          toast.info(`${data.userName || 'A collaborator'} updated the notes`);
          break;
        
        case 'checklist':
          // Update checklist from remote user
          setChecklistItems(data.items);
          toast.info(`${data.userName || 'A collaborator'} updated the checklist`);
          break;
        
        case 'event':
          // Reload events from remote user
          if (analysisId !== 'sample') {
            loadEvents();
          }
          toast.info(`${data.userName || 'A collaborator'} ${data.action} an event`);
          break;
        
        case 'participants':
          // Update participants from remote user
          setParticipants(data.participants);
          break;
      }
    });

    return cleanup;
  }, [isConnected, analysisId, onRemoteUpdate]);

  const loadSampleData = () => {
    const sampleData: AnalysisData = {
      raw: {
        fileName: "Sample Marketing Data.csv",
        headers: ["Campaign", "Impressions", "Clicks", "Cost", "Conversions", "Revenue"],
        rows: [
          { Campaign: "Search Ads", Impressions: "10000", Clicks: "250", Cost: "150.00", Conversions: "12", Revenue: "1200.00" },
          { Campaign: "Display Ads", Impressions: "8500", Clicks: "180", Cost: "120.00", Conversions: "8", Revenue: "950.00" },
          { Campaign: "Social Media", Impressions: "15000", Clicks: "400", Cost: "200.00", Conversions: "25", Revenue: "2500.00" },
          { Campaign: "Email Campaign", Impressions: "5000", Clicks: "300", Cost: "80.00", Conversions: "18", Revenue: "1800.00" },
          { Campaign: "Video Ads", Impressions: "12000", Clicks: "320", Cost: "180.00", Conversions: "22", Revenue: "2200.00" }
        ],
        uploadedAt: new Date().toISOString()
      },
      analysis: {
        summary: {
          totalRows: 5,
          totalColumns: 6,
          numericColumns: 5,
          completeness: 100
        },
        metrics: {
          Impressions: { 
            sum: 50500, avg: 10100, min: 5000, max: 15000, count: 5, 
            preferSum: true, isPercentage: false,
            dataType: 'integer', symbol: '', decimalPlaces: 0, marketingTerm: 'impressions', category: 'count'
          },
          Clicks: { 
            sum: 1450, avg: 290, min: 180, max: 400, count: 5, 
            preferSum: true, isPercentage: false,
            dataType: 'integer', symbol: '', decimalPlaces: 0, marketingTerm: 'clicks', category: 'count'
          },
          Cost: { 
            sum: 730, avg: 146, min: 80, max: 200, count: 5, 
            preferSum: true, isPercentage: false,
            dataType: 'currency', symbol: '$', decimalPlaces: 2, marketingTerm: 'spend', category: 'cost'
          },
          Conversions: { 
            sum: 85, avg: 17, min: 8, max: 25, count: 5, 
            preferSum: true, isPercentage: false,
            dataType: 'integer', symbol: '', decimalPlaces: 0, marketingTerm: 'conversions', category: 'count'
          },
          Revenue: { 
            sum: 8650, avg: 1730, min: 950, max: 2500, count: 5, 
            preferSum: true, isPercentage: false,
            dataType: 'currency', symbol: '$', decimalPlaces: 2, marketingTerm: 'revenue', category: 'revenue'
          }
        },
        trends: [],
        insights: [
          {
            type: 'trend',
            title: 'Revenue Performance Analysis',
            description: 'Average revenue: $1,730. Strong performance with Social Media campaigns leading at $2,500',
            impact: 'high'
          },
          {
            type: 'optimization',
            title: 'Cost Efficiency Opportunity',
            description: 'Email campaigns show highest conversion rate at 6% with lowest cost per acquisition',
            impact: 'medium'
          }
        ],
        chartData: [
          { date: "2024-01-01", name: "Jan 1", Revenue: 1200, Cost: 150, Conversions: 12, Impressions: 10000, Clicks: 250 },
          { date: "2024-01-02", name: "Jan 2", Revenue: 950, Cost: 120, Conversions: 8, Impressions: 8500, Clicks: 180 },
          { date: "2024-01-03", name: "Jan 3", Revenue: 2500, Cost: 200, Conversions: 25, Impressions: 15000, Clicks: 400 },
          { date: "2024-01-04", name: "Jan 4", Revenue: 1800, Cost: 80, Conversions: 18, Impressions: 5000, Clicks: 300 },
          { date: "2024-01-05", name: "Jan 5", Revenue: 2200, Cost: 180, Conversions: 22, Impressions: 12000, Clicks: 320 },
          { date: "2024-01-06", name: "Jan 6", Revenue: 1950, Cost: 165, Conversions: 15, Impressions: 9500, Clicks: 280 },
          { date: "2024-01-07", name: "Jan 7", Revenue: 2100, Cost: 175, Conversions: 20, Impressions: 11000, Clicks: 310 }
        ]
      }
    };
    
    // Sample events - aligned with chart data dates for testing
    const sampleEvents: EventData[] = [
      {
        id: '1',
        title: 'Campaign launched',
        description: 'New social media campaign went live',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-01'),
        labels: ['social', 'launch'],
        type: 'campaign'
      },
      {
        id: '2',
        title: 'Budget increased 14%',
        description: 'Increased budget allocation for high-performing segments',
        startDate: new Date('2024-01-03'),
        endDate: new Date('2024-01-03'),
        labels: ['budget', 'optimization'],
        type: 'budget'
      },
      {
        id: '3',
        title: 'Creative A/B test started',
        description: 'Testing new ad creative variations for better engagement',
        startDate: new Date('2024-01-05'),
        endDate: new Date('2024-01-05'),
        labels: ['creative', 'testing'],
        type: 'creative'
      }
    ];

    // Sample checklist items
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 8);
    
    const sampleChecklistItems: ChecklistItem[] = [
      {
        id: '1',
        title: 'Run feature tests',
        status: 'completed',
        completed: true,
        createdAt: new Date('2024-01-01'),
        completedAt: yesterday
      },
      {
        id: '2',
        title: 'Send internal announcement',
        status: 'completed',
        completed: true,
        createdAt: new Date('2024-01-01'),
        completedAt: yesterday
      },
      {
        id: '3',
        title: 'Prepare branch',
        status: 'in-progress',
        completed: false,
        createdAt: new Date('2024-01-02')
      },
      {
        id: '4',
        title: 'Merge feature → master',
        status: 'todo',
        completed: false,
        createdAt: new Date('2024-01-03')
      },
      {
        id: '5',
        title: 'Deploy to production',
        status: 'todo',
        completed: false,
        createdAt: new Date('2024-01-04')
      }
    ];
    
    setData(sampleData);
    setEvents(sampleEvents);
    
    // Process recurring tasks for sample data
    const processedSampleTasks = processRecurringTasks(sampleChecklistItems);
    setChecklistItems(processedSampleTasks);
    
    setSelectedMetrics(['Revenue', 'Cost', 'Conversions', 'Impressions']); // First 4 metrics
    setKpiMetricsSafe(['Revenue', 'Cost', 'Conversions', 'Impressions']); // Start with 4 KPI metrics
    
    // 🎯 NEW: Calculate and set the first week as default global date range for sample data
    const firstWeek = calculateFirstWeek(sampleData.analysis.chartData);
    if (firstWeek) {
      setGlobalDateRange(firstWeek);
      console.log('📅 Sample data: Global date filter set to first week:', firstWeek);
    } else {
      setGlobalDateRange({ from: undefined, to: undefined });
      console.log('📅 Sample data: No date range calculated, defaulting to All Time');
    }
    
    // 🎯 CRITICAL FIX: Initialize selectedChartData immediately for sample data
    console.log('🚀 Initializing KPI summary with sample data');
    setSelectedChartId('primary-chart');
    setSelectedChartData({
      data: sampleData.analysis.chartData,
      metrics: sampleData.analysis.metrics
    });
    
    // Ensure loading state is cleared
    setKpiLoading(false);
    
    setLoading(false);
  };

  const loadAnalysisData = async () => {
    try {
      const response = await fetch(getApiUrl(`analysis/${analysisId}`), {
        headers: getApiHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to load analysis');
      }

      const result = await response.json();
      
      // Enhanced data validation and logging for debugging
      console.log('📊 Analysis Data Loaded:', {
        fileName: result.raw?.fileName,
        totalRows: result.raw?.rows?.length,
        totalColumns: result.raw?.headers?.length,
        headers: result.raw?.headers,
        chartDataPoints: result.analysis?.chartData?.length,
        numericMetrics: Object.keys(result.analysis?.metrics || {}),
        firstDataPoint: result.analysis?.chartData?.[0],
        metricSample: Object.entries(result.analysis?.metrics || {}).slice(0, 3)
      });
      
      // Debug specific "amount spent" detection
      const amountSpentMetrics = Object.entries(result.analysis?.metrics || {}).filter(([key]) => 
        key.toLowerCase().includes('amount') || key.toLowerCase().includes('spend')
      );
      if (amountSpentMetrics.length > 0) {
        console.log('💰 SPEND METRICS DETECTED:', amountSpentMetrics.map(([key, metric]) => ({
          column: key,
          dataType: metric.dataType,
          symbol: metric.symbol,
          decimalPlaces: metric.decimalPlaces,
          marketingTerm: metric.marketingTerm,
          category: metric.category
        })));
      }
      
      // Validate critical data integrity
      if (!result.analysis?.chartData || result.analysis.chartData.length === 0) {
        console.warn('⚠️ No chart data generated from uploaded CSV!');
        addNotification('error', 'No chart data could be generated from your CSV. Please check your data format.');
      }
      
      if (!result.analysis?.metrics || Object.keys(result.analysis.metrics).length === 0) {
        console.warn('⚠️ No numeric metrics detected!');
        addNotification('error', 'No numeric columns detected in your CSV. Please ensure your data contains numeric values.');
      }
      
      setData(result);
      
      // 🎯 USE metricOrder TO PRESERVE CSV COLUMN ORDER: Set initial selected metrics (first 4 in CSV order)
      const numericColumns = result.analysis.metricOrder && Array.isArray(result.analysis.metricOrder)
        ? result.analysis.metricOrder  // Use backend's ordered list (preserves CSV column order)
        : Object.keys(result.analysis.metrics);  // Fallback to Object.keys
      
      console.log('📊 Numeric columns in CSV order:', numericColumns);
      
      const kpiSuitableColumns = numericColumns.filter((col: string) => isKPISuitable(col));
      
      console.log('📊 KPI-suitable columns (filtered):', kpiSuitableColumns);
      
      // Set first 4 metrics for Performance Metrics (line chart) in CSV column order
      const initialMetrics = kpiSuitableColumns.slice(0, Math.min(4, kpiSuitableColumns.length));
      setSelectedMetrics(initialMetrics);
      setKpiMetricsSafe(initialMetrics); // KPI metrics exclude ID fields - start with first 4 from CSV
      
      console.log('✅ Initial Performance Metrics selected (first 4 from CSV):', initialMetrics);
      console.log('✅ Initial KPI metrics selected (first 4 from CSV, no IDs):', initialMetrics);
      
      // 🎯 NEW: Calculate and set the first week as default global date range
      const firstWeek = calculateFirstWeek(result.analysis.chartData);
      if (firstWeek) {
        setGlobalDateRange(firstWeek);
        console.log('📅 Global date filter set to first week:', firstWeek);
      } else {
        // Fallback to undefined (All Time)
        setGlobalDateRange({ from: undefined, to: undefined });
        console.log('📅 No date range calculated, defaulting to All Time');
      }
      
      // 🎯 CRITICAL FIX: Initialize selectedChartData immediately with full dataset
      // This prevents KPI cards from showing empty/loading state while waiting for MultiChartManager
      console.log('🚀 Initializing KPI summary with full dataset');
      setSelectedChartId('primary-chart');
      setSelectedChartData({
        data: result.analysis.chartData,
        metrics: result.analysis.metrics
      });
      
      // Ensure loading state is cleared
      setKpiLoading(false);
    } catch (error) {
      console.error('Load error:', error);
      addNotification('error', 'Failed to load analysis data');
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async () => {
    try {
      const response = await fetch(getApiUrl(`notes/${analysisId}`), {
        headers: getApiHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        setNotes(result.notes || '');
      }
    } catch (error) {
      console.error('Load notes error:', error);
    }
  };

  const loadEvents = async () => {
    try {
      const response = await fetch(getApiUrl(`events/${analysisId}`), {
        headers: getApiHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        const eventData = (result.events || []).map((event: any) => ({
          ...event,
          startDate: new Date(event.startDate),
          endDate: new Date(event.endDate)
        }));
        setEvents(eventData);
      }
    } catch (error) {
      console.error('Load events error:', error);
    }
  };

  // 🔄 RECURRING TASKS: Process recurring tasks and create new instances when needed
  const processRecurringTasks = useCallback((items: ChecklistItem[]): ChecklistItem[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Get start of current week (Sunday)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const newTasks: ChecklistItem[] = [];
    
    items.forEach(item => {
      // Only process completed tasks with recurrence settings
      if (!item.completed || !item.recurrence || item.recurrence === 'none') {
        return;
      }
      
      const completedDate = item.completedAt ? new Date(item.completedAt) : null;
      if (!completedDate) return;
      
      const completedDay = new Date(completedDate.getFullYear(), completedDate.getMonth(), completedDate.getDate());
      let shouldRecur = false;
      
      switch (item.recurrence) {
        case 'daily':
          // Create new task if completed on a previous day
          shouldRecur = completedDay < today;
          break;
          
        case 'weekly':
          // Create new task if completed in a previous week (week starts on Sunday)
          const completedWeekStart = new Date(completedDay);
          completedWeekStart.setDate(completedDay.getDate() - completedDay.getDay());
          shouldRecur = completedWeekStart < startOfWeek;
          break;
          
        case 'bi-weekly':
          // Create new task if completed more than 14 days ago
          const daysSinceCompletion = Math.floor((today.getTime() - completedDay.getTime()) / (1000 * 60 * 60 * 24));
          shouldRecur = daysSinceCompletion >= 14;
          break;
          
        case 'monthly':
          // Create new task if completed in a previous month
          shouldRecur = completedDay.getMonth() !== today.getMonth() || completedDay.getFullYear() !== today.getFullYear();
          break;
          
        case 'annually':
          // Create new task if completed in a previous year
          shouldRecur = completedDay.getFullYear() < today.getFullYear();
          break;
      }
      
      if (shouldRecur) {
        // Check if we already have an uncompleted version of this recurring task
        const hasUncompletedVersion = items.some(otherItem => 
          otherItem.title === item.title &&
          otherItem.recurrence === item.recurrence &&
          !otherItem.completed
        );
        
        // Only create a new task if there isn't already an uncompleted version
        if (!hasUncompletedVersion) {
          newTasks.push({
            id: `${item.id}-${Date.now()}`,
            title: item.title,
            status: 'todo' as ChecklistStatus,
            completed: false,
            createdAt: new Date(),
            completedAt: undefined,
            dueDate: item.dueDate,
            assignedTo: item.assignedTo,
            recurrence: item.recurrence
          });
          
          console.log(`🔄 RECURRING TASK CREATED: "${item.title}" (${item.recurrence})`);
        }
      }
    });
    
    // Combine existing items with new recurring tasks
    return [...items, ...newTasks];
  }, []);

  const loadChecklist = async () => {
    try {
      const response = await fetch(getApiUrl(`checklist/${analysisId}`), {
        headers: getApiHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        const checklistData = (result.checklist || []).map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt),
          completedAt: item.completedAt ? new Date(item.completedAt) : undefined
        }));
        
        // Process recurring tasks to create new instances if needed
        const processedData = processRecurringTasks(checklistData);
        setChecklistItems(processedData);
        
        // If new recurring tasks were created, save them
        if (processedData.length > checklistData.length) {
          try {
            await fetch(
              `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-checklist`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${publicAnonKey}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  analysisId,
                  checklist: processedData.map(item => ({
                    ...item,
                    createdAt: item.createdAt.toISOString(),
                    completedAt: item.completedAt ? item.completedAt.toISOString() : undefined
                  }))
                })
              }
            );
            console.log(`✅ Saved ${processedData.length - checklistData.length} new recurring task(s)`);
          } catch (saveError) {
            console.error('Failed to save recurring tasks:', saveError);
          }
        }
      }
    } catch (error) {
      console.error('Load checklist error:', error);
    }
  };

  const loadParticipants = async () => {
    try {
      const response = await fetch(getApiUrl(`participants/${analysisId}`), {
        headers: getApiHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        let loadedParticipants = result.participants || [];
        
        // 🎯 AUTO-ADD: If user is signed in, ensure they're in the participants list
        if (user) {
          const currentUserParticipant: Participant = {
            id: user.id,
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
            email: user.email || '',
            photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture
          };
          
          // Check if current user is already in participants
          const userExists = loadedParticipants.some((p: Participant) => p.id === user.id || p.email === user.email);
          
          if (!userExists) {
            console.log('✅ Auto-adding signed-in user to participants:', currentUserParticipant);
            
            // Add user to the beginning of the list
            loadedParticipants = [currentUserParticipant, ...loadedParticipants];
            
            // Save updated participants to backend
            try {
              await fetch(getApiUrl(`participants/${analysisId}`), {
                method: 'POST',
                headers: {
                  ...getApiHeaders(),
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  participants: loadedParticipants
                })
              });
              console.log('✅ Saved user to participants backend');
            } catch (saveError) {
              console.error('Failed to save user to participants:', saveError);
              // Continue anyway - at least show in UI
            }
          }
        }
        
        // Only use sample participants for the sample report
        // For real files, only show actual collaborators
        if (loadedParticipants.length === 0 && analysisId === 'sample') {
          setParticipants([
            {
              id: 'user-1',
              name: 'Alex Johnson',
              email: 'alex@example.com',
              photoUrl: undefined
            },
            {
              id: 'user-2',
              name: 'Sarah Chen',
              email: 'sarah@example.com',
              photoUrl: undefined
            },
            {
              id: 'user-3',
              name: 'Maya Patel',
              email: 'maya@example.com',
              photoUrl: undefined
            }
          ]);
        } else {
          setParticipants(loadedParticipants);
        }
      }
    } catch (error) {
      console.error('Load participants error:', error);
      
      // If user is signed in, show them even if loading fails
      if (user) {
        setParticipants([
          {
            id: user.id,
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
            email: user.email || '',
            photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture
          }
        ]);
      } else {
        // Otherwise add sample participants as default if error
        setParticipants([
          {
            id: 'user-1',
            name: 'Alex Johnson',
            email: 'alex@example.com',
            photoUrl: undefined
          },
          {
            id: 'user-2',
            name: 'Sarah Chen',
            email: 'sarah@example.com',
            photoUrl: undefined
          },
          {
            id: 'user-3',
            name: 'Maya Patel',
            email: 'maya@example.com',
            photoUrl: undefined
          }
        ]);
      }
    }
  };

  const handleSaveNotes = async () => {
    try {
      const response = await fetch(getApiUrl('save-notes'), {
        method: 'POST',
        headers: getApiHeaders(true),
        body: JSON.stringify({
          analysisId,
          notes
        })
      });

      if (response.ok) {
        // Notes saved - visual feedback is sufficient
      } else {
        throw new Error('Failed to save notes');
      }
    } catch (error) {
      console.error('Save notes error:', error);
      // ⚠️ Critical error - user needs to know notes weren't saved
      addNotification('error', 'Failed to save notes');
    }
  };

  const handleEventCreate = async (eventData: EventData) => {
    console.log('🎯 [EVENT CREATE] New event created:', eventData);
    const newEvents = [...events, eventData];
    console.log('🎯 [EVENT CREATE] All events after create:', newEvents.map(e => ({
      title: e.title,
      startDate: e.startDate.toDateString(),
      endDate: e.endDate.toDateString()
    })));
    setEvents(newEvents);

    if (analysisId !== 'sample') {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-events`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              analysisId,
              events: newEvents.map(e => ({
                ...e,
                startDate: e.startDate.toISOString(),
                endDate: e.endDate.toISOString()
              }))
            })
          }
        );

        if (!response.ok) {
          throw new Error('Failed to save event');
        }
      } catch (error) {
        console.error('Save event error:', error);
        // ⚠️ Critical error - event not saved
        addNotification('error', 'Failed to save event');
      }
    }
  };

  const handleEventDelete = async (eventId: string) => {
    const newEvents = events.filter(e => e.id !== eventId);
    setEvents(newEvents);

    if (analysisId !== 'sample') {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-events`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              analysisId,
              events: newEvents.map(e => ({
                ...e,
                startDate: e.startDate.toISOString(),
                endDate: e.endDate.toISOString()
              }))
            })
          }
        );

        if (!response.ok) {
          throw new Error('Failed to save events');
        }
        // Event deleted - visual feedback is sufficient
      } catch (error) {
        console.error('Delete event error:', error);
        // ⚠️ Critical error - event not deleted
        addNotification('error', 'Failed to delete event');
        // Revert the state if the API call failed
        setEvents(events);
      }
    } else {
      // Event deleted - visual feedback is sufficient
    }
  };

  const handleEventUpdate = async (updatedEvent: EventData) => {
    const newEvents = events.map(e => e.id === updatedEvent.id ? updatedEvent : e);
    setEvents(newEvents);

    if (analysisId !== 'sample') {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-events`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              analysisId,
              events: newEvents.map(e => ({
                ...e,
                startDate: e.startDate.toISOString(),
                endDate: e.endDate.toISOString()
              }))
            })
          }
        );

        if (!response.ok) {
          throw new Error('Failed to update event');
        }
        // Event updated - visual feedback is sufficient
      } catch (error) {
        console.error('Update event error:', error);
        // ⚠️ Critical error - event not updated
        addNotification('error', 'Failed to update event');
        // Revert the state if the API call failed
        setEvents(events);
      }
    } else {
      // Event updated - visual feedback is sufficient
    }
  };

  const handleGenerateInsights = async () => {
    if (analysisId === 'sample') {
      setAiInsights(`## Executive Marketing Performance Analysis

### Key Insights:
Social Media campaigns are your top performer, generating $2,500 in revenue with a strong conversion rate of 6.25%
Email campaigns show exceptional efficiency, delivering the highest ROI with only $80 spend for $1,800 revenue  
Cost-per-conversion varies significantly, ranging from $4.44 (Email) to $25 (Display Ads)
Impression quality differs by channel with Social Media achieving the highest engagement rate at 2.67%
Revenue distribution shows healthy diversification across channels with 29% from Social Media
Average cost per click is optimized in Email ($0.27) compared to Display Ads ($0.67)

### Recommendations:
Scale Social Media budget by 40% as this channel shows consistent performance and room for growth
Optimize Display Ad targeting since current CPC of $0.67 suggests room for improvement in audience precision
Expand Email campaign frequency given the high conversion rate indicates strong audience receptivity
Implement cross-channel attribution to better understand customer journey touchpoints
Consider reallocating 15% of Display Ad budget to Email campaigns for improved overall ROI
Test video content formats in Social Media campaigns to capitalize on engagement momentum

### Risks to Monitor:
Display Ad performance decline showing lowest conversion rate at 0.94% requires immediate attention
Budget concentration risk with over-reliance on Social Media for revenue generation
Email campaign scalability limitations may emerge as frequency increases
Seasonal performance variations not yet captured in current data set
Competition intensity in Social Media space could impact future cost efficiency

### Performance Score: 8.5/10
Strong overall performance with clear optimization opportunities identified. Revenue trends are positive with sustainable growth indicators across primary channels.`);
      return;
    }

    setGeneratingInsights(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/generate-insights`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            analysisId
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate insights');
      }

      const result = await response.json();
      setAiInsights(result.insights);
      // 🤖 AI insights generated - this is important, user requested this action
      addNotification('success', 'AI insights generated successfully!');
    } catch (error) {
      console.error('Generate insights error:', error);
      // ⚠️ Critical error - AI generation failed
      addNotification('error', error instanceof Error ? error.message : 'Failed to generate insights');
    } finally {
      setGeneratingInsights(false);
    }
  };

  // 🎯 Drag handler for resizing checklist
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    const container = document.querySelector('.notes-checklist-container');
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    const mouseX = e.clientX - containerRect.left;
    const containerWidth = containerRect.width;
    
    // Calculate the checklist width percentage (inverted since it's on the right)
    let newChecklistWidth = ((containerWidth - mouseX) / containerWidth) * 100;
    
    // Constrain between 20% and 60%
    newChecklistWidth = Math.max(20, Math.min(60, newChecklistWidth));
    
    setChecklistWidth(newChecklistWidth);
  }, [isDragging]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add/remove event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  const handleChecklistChange = useCallback(async (newItems: any[]) => {
    console.log('handleChecklistChange received:', newItems);
    
    // Recursive function to convert items including subtasks
    const convertItem = (item: any): ChecklistItem => ({
      id: item.id,
      title: item.text,
      status: item.status === 'In Progress' ? 'in-progress' as ChecklistStatus : 
              item.status === 'In Review' ? 'in-review' as ChecklistStatus :
              item.status === 'Blocked' ? 'blocked' as ChecklistStatus :
              item.completed ? 'completed' as ChecklistStatus : 'todo' as ChecklistStatus,
      completed: item.completed,
      createdAt: new Date(),
      completedAt: item.completed ? new Date() : undefined,
      recurrence: item.frequency ? item.frequency : 'none',
      subtasks: item.subtasks ? item.subtasks.map(convertItem) : undefined
    });
    
    // Convert simple checklist items to the expected ChecklistItem format
    const checklistItems = newItems.map(convertItem);
    
    console.log('Converted to checklistItems:', checklistItems);
    setChecklistItems(checklistItems);

    if (analysisId !== 'sample') {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-checklist`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              analysisId,
              checklist: checklistItems.map(item => ({
                ...item,
                createdAt: item.createdAt.toISOString(),
                completedAt: item.completedAt ? item.completedAt.toISOString() : undefined
              }))
            })
          }
        );

        if (!response.ok) {
          throw new Error('Failed to save checklist');
        }
        
        // Broadcast to collaborators after successful save
        broadcastUpdate('checklist', { items: checklistItems });
      } catch (error) {
        console.error('Save checklist error:', error);
        // ⚠️ Critical error - checklist not saved
        addNotification('error', 'Failed to save checklist');
      }
    }
  }, [analysisId, broadcastUpdate]);




  // Memoize notes onChange handler to prevent unnecessary re-renders
  const handleNotesChange = useCallback((newNotes: string) => {
    setNotes(newNotes);
    // Broadcast typing indicator
    broadcastTyping(true, 'meeting-notes');
    // Broadcast to collaborators (debounced to avoid too many updates)
    broadcastUpdate('notes', { notes: newNotes });
  }, [broadcastUpdate, broadcastTyping]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <h2>Loading analysis...</h2>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2>Analysis not found</h2>
          <Button onClick={onStartOver}>Start Over</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Real-time Collaboration - Cursors */}
      <CollaborativeCursors />
      
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-blue-100 px-3 sm:px-4 md:px-6 lg:px-8 py-3 sticky top-0 z-40">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between gap-4">
          {/* Logo + DataInsight Name - Clickable to return to main page */}
          <button 
            onClick={onStartOver}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity group flex-shrink-0"
            aria-label="Return to home"
          >
            <div className="relative">
              <BarChart3 className="h-7 w-7 md:h-8 md:w-8 text-primary" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 md:w-3 md:h-3 bg-lime-400 rounded-full animate-pulse"></div>
            </div>
            <span className="text-lg md:text-xl font-semibold text-[#3B82F6] group-hover:text-[#2563EB] transition-colors">
              DataInsight
            </span>
            {/* Demo Badge - Show only in sample mode */}
            {analysisId === 'sample' && (
              <Badge variant="outline" className="ml-2 bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-200 text-cyan-700 font-medium">
                <Eye className="h-3 w-3 mr-1" />
                Demo
              </Badge>
            )}
          </button>

          <div className="flex items-center gap-2">
            {/* User Profile Dropdown - Only show when authenticated */}
            {user && (
              <div className="relative" ref={profileDropdownRef}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="h-9 w-9 p-0 flex items-center justify-center relative"
                  title="Profile"
                >
                  {/* Avatar with initials */}
                  <div className="relative">
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                      <span className="text-sm font-bold text-white">
                        {user?.user_metadata?.full_name?.[0]?.toUpperCase() || 
                         user?.user_metadata?.name?.[0]?.toUpperCase() || 
                         user?.email?.[0]?.toUpperCase() || 
                         'U'}
                      </span>
                    </div>
                    {/* Online indicator */}
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-white"></div>
                  </div>
                </Button>

                {/* Profile Dropdown */}
                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50"
                    >
                      {/* User Info */}
                      <div className="p-4 border-b border-slate-100 bg-slate-50">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-white">
                              {user?.user_metadata?.full_name?.[0]?.toUpperCase() || 
                               user?.user_metadata?.name?.[0]?.toUpperCase() || 
                               user?.email?.[0]?.toUpperCase() || 
                               'U'}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            handleSignOut();
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-red-50 text-red-600 transition-colors group"
                        >
                          <LogOut className="h-4 w-4" />
                          <span className="text-sm font-medium">Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 🎯 Global Annotation Toolbar - Shown when annotation mode is active */}
      <AnimatePresence>
        {globalAnnotationMode && (
          <GlobalAnnotationToolbar
            currentTool={globalAnnotationTool}
            selectedColor={globalAnnotationColor}
            onToolChange={setGlobalAnnotationTool}
            onColorChange={setGlobalAnnotationColor}
            availableCharts={allCharts}
            onClearChart={(chartId) => {
              console.log('🧹 Clearing chart annotations:', {
                requestedChartId: chartId,
                availableCharts: allCharts.map(c => ({ id: c.id, analysisId: c.analysisId, fileName: c.fileName }))
              });
              
              // Find the chart by either id or analysisId
              const chart = allCharts.find(c => c.id === chartId || c.analysisId === chartId);
              
              if (chart) {
                // 🎯 CRITICAL FIX: Use chart's unique ID for annotations, not the shared analysisId
                const storageKey = `chart-annotations-${chart.id}`;
                console.log('✅ Found chart, removing localStorage key:', storageKey);
                localStorage.removeItem(storageKey);
                
                // Force re-render to clear canvas
                setAnnotationRefreshKey(prev => prev + 1);
                toast.success(`Annotations cleared for ${chart.fileName || chart.analysisId || 'chart'}`);
              } else {
                console.error('❌ Chart not found for ID:', chartId);
                toast.error('Could not find chart to clear');
              }
            }}
            onClearAll={() => {
              // Clear annotations from all charts
              allCharts.forEach(chart => {
                // 🎯 CRITICAL FIX: Use chart's unique ID for annotations, not the shared analysisId
                localStorage.removeItem(`chart-annotations-${chart.id}`);
              });
              // Force re-render of all chart components to clear canvases
              setAnnotationRefreshKey(prev => prev + 1);
              toast.success('All annotations cleared');
            }}
            onClose={() => setGlobalAnnotationMode(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Content Wrapper with Responsive Container */}
      <div className="w-full">
        {/* Main Content */}
        <div className="max-w-[1920px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6">
          {/* Performance Report Header */}
          <div className="mb-4 md:mb-6">
            <div className="flex items-center justify-between mb-3 md:mb-4 gap-3 flex-wrap">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  onBlur={() => {
                    setMeetingTitle(localTitle);
                    setIsEditingTitle(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setMeetingTitle(localTitle);
                      setIsEditingTitle(false);
                    }
                    if (e.key === 'Escape') {
                      setLocalTitle(meetingTitle || 'Performance Report');
                      setIsEditingTitle(false);
                    }
                  }}
                  className="text-xl md:text-2xl font-semibold bg-transparent border-b-2 border-[#06b6d4] focus:outline-none focus:border-[#06b6d4] px-2 py-1 w-full max-w-md"
                  autoFocus
                />
              ) : (
                <div 
                  className="flex items-center gap-2 cursor-pointer group"
                  onClick={() => {
                    setLocalTitle(meetingTitle || 'Performance Report');
                    setIsEditingTitle(true);
                  }}
                  title="Click to edit title"
                >
                  <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold group-hover:text-[#06b6d4] transition-colors">
                    {meetingTitle || 'Performance Report'}
                  </h1>
                  <Pencil className="h-4 w-4 md:h-5 md:w-5 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:text-[#06b6d4] transition-all" />
                </div>
              )}
              <div className="flex items-center gap-2">
                {/* Active Collaborators Indicator */}
                <ActiveCollaborators onInviteClick={() => setInviteModalOpen(true)} />
                
                {/* Share Link Button - Only show for real dashboards, not sample */}
                {analysisId !== 'sample' && (
                  <div className="relative" ref={shareDropdownRef}>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShareDropdownOpen(!shareDropdownOpen)}
                      className="h-9 w-9 p-0 flex items-center justify-center"
                      title="Share link"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>

                    {/* Share Dropdown */}
                    <AnimatePresence>
                      {shareDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50"
                        >
                          {/* Quick Actions */}
                          <div className="p-3 border-b border-slate-100">
                            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                              Quick Actions
                            </h4>
                            <div className="space-y-1.5">
                              <button
                                onClick={handleCopyLink}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                                  !isEditingSlug
                                    ? 'bg-[#3B82F6] hover:bg-[#2563EB] text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                              >
                                <Copy className="h-4 w-4" />
                                <span className="text-sm font-medium">Copy link</span>
                              </button>
                              <button
                                onClick={() => setIsEditingSlug(!isEditingSlug)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                                  isEditingSlug 
                                    ? 'bg-[#3B82F6] text-white' 
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                              >
                                <Pencil className="h-4 w-4" />
                                <span className="text-sm font-medium">Edit link</span>
                              </button>
                            </div>
                          </div>

                          {/* Editable Link Section */}
                          <AnimatePresence mode="wait">
                            {isEditingSlug && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="p-3 bg-slate-50 border-b border-slate-100">
                                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                                    Customize Link
                                  </label>
                                  
                                  {/* URL Display with Editable Slug */}
                                  <div className="flex flex-col sm:flex-row items-stretch bg-white border border-slate-200 rounded-md overflow-hidden">
                                    <div className="flex items-center px-3 py-2 bg-slate-100 border-b sm:border-b-0 sm:border-r border-slate-200 shrink-0">
                                      <span className="text-sm text-slate-600 font-mono whitespace-nowrap">
                                        {window.location.host}/report/
                                      </span>
                                    </div>
                                    <input
                                      type="text"
                                      value={editedSlug}
                                      onChange={(e) => setEditedSlug(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveSlug();
                                        if (e.key === 'Escape') {
                                          setIsEditingSlug(false);
                                          setEditedSlug(reportSlug);
                                        }
                                      }}
                                      className="flex-1 w-full min-w-[200px] px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-inset"
                                      placeholder="my-custom-report-name"
                                      autoFocus
                                    />
                                  </div>
                                  
                                  {/* Helper text */}
                                  <p className="mt-2 text-xs text-slate-500">
                                    Use letters, numbers, hyphens, and underscores only
                                  </p>
                                  
                                  <div className="flex items-center gap-2 mt-3">
                                    <button
                                      onClick={handleSaveSlug}
                                      className="flex-1 px-4 py-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-md text-sm font-medium transition-colors"
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={() => {
                                        setIsEditingSlug(false);
                                        setEditedSlug(reportSlug);
                                      }}
                                      className="px-4 py-2 hover:bg-slate-200 text-slate-600 rounded-md text-sm font-medium transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Current Link Preview (when not editing) */}
                          {!isEditingSlug && (
                            <div className="p-3 bg-slate-50">
                              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                                Current Link
                              </label>
                              <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-md">
                                <span className="text-sm font-mono text-slate-600 truncate">
                                  {window.location.host}/report/{reportSlug}
                                </span>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                
                <NotificationCenter
                  notifications={notifications}
                  onMarkAsRead={markAsRead}
                  onClearAll={clearAll}
                  onRemove={remove}
                />
                <Button variant="outline" size="sm" onClick={onStartOver} className="h-9 whitespace-nowrap">
                  <RotateCcw className="h-4 w-4 md:mr-2" />
                  <span className="hidden md:inline">New Analysis</span>
                  <span className="md:hidden">New</span>
                </Button>
              </div>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className={`mb-4 md:mb-6 p-3 md:p-4 lg:p-6 rounded-lg transition-all duration-300 border-3 border-[#27CCF5] shadow-xl ring-2 ring-[#27CCF5]/60 bg-gradient-to-br from-cyan-50/30 to-blue-50/30 ${isTransitioning ? 'opacity-60' : 'opacity-100'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 md:mb-4 gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg md:text-xl font-semibold">KPI Summary</h2>
                <AnimatePresence mode="wait">
                  {isTransitioning && (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0, x: -10 }}
                      animate={{ scale: 1, opacity: 1, x: 0 }}
                      exit={{ scale: 0.8, opacity: 0, x: -10 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full border border-blue-200/50 shadow-sm"
                    >
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span className="text-xs font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Switching...
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                {/* View Toggle Buttons */}
                <div className="flex items-center gap-0.5 sm:gap-1 bg-muted rounded-lg p-1">
                  <Button
                    variant={kpiDisplayMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setKpiDisplayMode('grid')}
                    className="flex items-center gap-1 h-8 px-2 sm:px-3"
                    title="Cards view"
                  >
                    <LayoutGrid className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden md:inline">Cards</span>
                  </Button>
                  <Button
                    variant={kpiDisplayMode === 'bar' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setKpiDisplayMode('bar')}
                    className="flex items-center gap-1 h-8 px-2 sm:px-3"
                    title="Bars view"
                  >
                    <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden md:inline">Bars</span>
                  </Button>
                  <Button
                    variant={kpiDisplayMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setKpiDisplayMode('table')}
                    className="flex items-center gap-1 h-8 px-2 sm:px-3"
                    title="Table view"
                  >
                    <TableIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden md:inline">Table</span>
                  </Button>
                </div>
                
                <MetricSelectorDraggable
                availableMetrics={(() => {
                  // Find the selected chart from allCharts to get its availableMetrics in CSV order
                  const selectedChart = allCharts.find(chart => chart.id === selectedChartId);
                  
                  // Use the chart's availableMetrics (which preserves CSV column order)
                  // Fallback to metricKeys if chart not found (shouldn't happen)
                  const metrics = selectedChart
                    ? selectedChart.availableMetrics.filter(metric => isKPISuitable(metric))
                    : metricKeys.filter(metric => isKPISuitable(metric));
                  
                  console.log('🎯 KPI Selector - Available metrics:', {
                    selectedChartId,
                    selectedChart: selectedChart?.fileName,
                    availableMetricsCount: selectedChart?.availableMetrics.length,
                    kpiSuitableCount: metrics.length,
                    firstFourMetrics: metrics.slice(0, 4)
                  });
                  return metrics;
                })()}
                selectedMetrics={kpiMetrics}
                onSelectionChange={setKpiMetricsSafe}
                placeholder="Select metrics"
                maxDisplayCount={4}
                hideBadges={true}
              />
              </div>
            </div>
            
            {kpiMetrics.length > 0 ? (
              <motion.div
                animate={{ 
                  opacity: kpiLoading ? 0.5 : 1,
                  scale: kpiLoading ? 0.99 : 1
                }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                <KPICards 
                  key={`kpi-cards-${selectedChartId}-${selectedChartData?.data.length || 0}`}
                  metrics={kpiMetricsForCards}
                  chartData={selectedChartData ? selectedChartData.data : groupedChartData}
                  isSampleData={analysisId === 'sample'}
                  displayMode={kpiDisplayMode}
                  orderedMetricNames={kpiMetrics}
                />
              </motion.div>
            ) : (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                <div className="text-sm">No KPI metrics selected</div>
                <div className="text-xs mt-1">Choose metrics from the dropdown above to display KPI table</div>
              </div>
            )}
          </div>

          {/* Performance Chart with Multi-line Support */}
          <div className="mb-4 md:mb-6">
            {/* 🎯 NEW: Date Range Picker for filtering uploaded CSV data */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-4 gap-3">
              <div>
                <h2 className="text-lg md:text-xl font-semibold">Performance Metrics</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Click on any chart to update the KPI cards above
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
                {/* 🎯 NEW: Global Annotate Button - MOVED TO LEFT */}
                <Button
                  variant={globalAnnotationMode ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    const newMode = !globalAnnotationMode;
                    console.log('🎨 Global annotate button clicked:', newMode);
                    setGlobalAnnotationMode(newMode);
                    // 🎯 FIX: Auto-select draw tool when enabling annotation mode
                    if (newMode) {
                      setGlobalAnnotationTool('draw');
                    } else {
                      setGlobalAnnotationTool(null);
                    }
                  }}
                  className={`h-8 w-8 p-0 shrink-0 ${globalAnnotationMode ?
                    "bg-[#3B82F6] text-white hover:bg-[#2563EB] border-[#3B82F6]" :
                    "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                  title={globalAnnotationMode ? "Close annotation toolbar" : "Open annotation toolbar"}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                
                <span className="text-sm font-medium text-gray-700 hidden lg:inline shrink-0">Global Filter:</span>
                <DateRangePicker
                  dateRange={globalDateRange}
                  onDateRangeChange={(range) => {
                    console.log('🌍 Global date filter changed by user:', range);
                    globalFilterChangedRef.current = true; // Mark that global filter was explicitly changed
                    setGlobalDateRange(range);
                  }}
                  dataStartDate={data?.analysis.chartData?.[0]?.date ? new Date(data.analysis.chartData[0].date) : undefined}
                  className="w-full sm:w-[200px] lg:w-[240px]"
                />
                {(globalDateRange.from || globalDateRange.to) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      console.log('🔄 Clearing global date filter');
                      globalFilterChangedRef.current = true; // Mark that global filter was explicitly changed
                      setGlobalDateRange({ from: undefined, to: undefined });
                    }}
                    className="h-8 px-2 text-gray-500 hover:text-gray-700 shrink-0"
                    title="Clear filter"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const areAllMinimized = (window as any).__areAllChartsMinimized?.() || false;
                    console.log(areAllMinimized ? '📈 Expand All button clicked' : '📉 Minimize All button clicked');
                    // Call the toggle function exposed by MultiChartManager
                    if ((window as any).__toggleAllCharts) {
                      (window as any).__toggleAllCharts();
                    }
                  }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 hover:from-blue-100 hover:to-purple-100 text-blue-700 font-medium h-8 w-8 p-0 shrink-0"
                  title={allCharts.every(c => c.isMinimized) ? "Expand All Charts" : "Minimize All Charts"}
                >
                  {allCharts.every(c => c.isMinimized) ? (
                    <Maximize2 className="h-4 w-4" />
                  ) : (
                    <Minimize2 className="h-4 w-4" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    console.log('🔘 Correlation button clicked, current state:', correlationVisible);
                    setCorrelationVisible(!correlationVisible);
                  }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 hover:from-blue-100 hover:to-purple-100 text-blue-700 font-medium"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Correlation Analysis
                </Button>
              </div>
            </div>
            
            <MultiChartManager
              initialChart={{
                id: 'primary-chart',
                fileName: analysisId === 'sample' ? 'Google Ads' : fileName,
                data: sampleChartConfigs.primary?.data || groupedChartData,
                availableMetrics: metricKeys,
                selectedMetrics: sampleChartConfigs.primary?.metrics || selectedMetrics,
                metricMetadata: metricMetadata,
                isMinimized: false,
                analysisId: analysisId,
                dateRange: { from: undefined, to: undefined },
                selectedIcon: 'google-ads',
                isAnnotationMode: false
              }}
              events={events}
              hoveredEventId={hoveredEventId}
              onEventHover={setHoveredEventId}
              correlationVisible={correlationVisible}
              onCorrelationVisibilityChange={setCorrelationVisible}
              onPrimaryMetricToggle={setSelectedMetrics}
              onChartSelect={handleChartSelect}
              selectedChartId={selectedChartId}
              onChartsChange={setAllCharts}
              globalDateRange={globalDateRange}
              onMinimizeAll={() => {}}
              initialAdditionalCharts={sampleChartConfigs.additional}
              globalAnnotationMode={globalAnnotationMode}
              globalAnnotationTool={globalAnnotationTool}
              globalAnnotationColor={globalAnnotationColor}
              refreshKey={annotationRefreshKey}
            />
            
            {/* 🎯 HIDDEN: Cross-Channel Insights */}
            {false && (
              <div className="mt-4 md:mt-6">
                <CrossChannelInsights charts={allCharts} />
              </div>
            )}
            
            {/* 🚫 REMOVED: Date Comparison Panel - comparison logic moved to DateRangePicker */}
          </div>

          {/* 🎯 NEW: Toggle Section for Goal Tracker, Weekly Tasks, Event Log, Meeting Notes */}
          <Card className="p-3 md:p-4 lg:p-6 mb-4 md:mb-6 bg-white border border-slate-200">
            <Tabs defaultValue="goal-tracker" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4 md:mb-6 bg-slate-100 p-1 rounded-lg">
                <TabsTrigger 
                  value="goal-tracker" 
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white transition-all font-normal text-slate-600 hover:text-slate-900 text-xs md:text-sm px-2 py-2"
                >
                  <Target className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Goal Tracker</span>
                  <span className="sm:hidden">Goals</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="meeting-notes" 
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white transition-all font-normal text-slate-600 hover:text-slate-900 text-xs md:text-sm px-2 py-2"
                >
                  <FileText className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Meeting Notes</span>
                  <span className="sm:hidden">Notes</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="task-checklist" 
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white transition-all font-normal text-slate-600 hover:text-slate-900 text-xs md:text-sm px-2 py-2"
                >
                  <ListTodo className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Task Checklist</span>
                  <span className="sm:hidden">Tasks</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="event-log" 
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white transition-all font-normal text-slate-600 hover:text-slate-900 text-xs md:text-sm px-2 py-2"
                >
                  <CalendarDays className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Event Log</span>
                  <span className="sm:hidden">Events</span>
                </TabsTrigger>
              </TabsList>

              {/* Goal Tracker Tab */}
              <TabsContent value="goal-tracker" className="mt-0">
                <div className="bg-slate-50/30 rounded-lg p-3 md:p-4 lg:p-6 border border-slate-200 min-h-[500px] md:min-h-[600px]">
                  <GoalTracker 
                    metrics={data?.analysis.metrics || {}}
                    chartData={data?.analysis.chartData || []}
                    decisionsCount={decisionsCount}
                    tasksCount={completedTasksCount}
                    renderHeader={(goals, onCreateGoal, isDisabled) => (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 md:mb-6 gap-3">
                        <div>
                          <h3 className="text-lg md:text-xl font-semibold text-slate-900 flex items-center gap-2">
                            <Target className="h-5 w-5 text-[#0f172a]" />
                            Goal Tracker
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">Track progress toward your marketing targets</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <GoalListDialog
                            trigger={
                              <Button className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all font-medium" size="sm">
                                <Maximize2 className="h-4 w-4 mr-2" />
                                View All
                                {goals.length > 0 && (
                                  <Badge className="ml-2 bg-[#0f172a] text-white hover:bg-slate-800">
                                    {goals.length}
                                  </Badge>
                                )}
                              </Button>
                            }
                            metrics={data?.analysis.metrics || {}}
                            chartData={data?.analysis.chartData || []}
                          />
                          <Button 
                            size="sm" 
                            onClick={onCreateGoal}
                            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white transition-all font-medium"
                            disabled={isDisabled}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Goal
                          </Button>
                        </div>
                      </div>
                    )}
                  />
                </div>
              </TabsContent>

              {/* Event Log Tab */}
              <TabsContent value="event-log" className="mt-0">
                <div className="bg-slate-50/30 rounded-lg p-3 md:p-4 lg:p-6 border border-slate-200 min-h-[500px] md:min-h-[600px]">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 md:mb-6 gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-[#0f172a]" />
                        Event Timeline
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">Track marketing campaigns, product launches, and key milestones</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <EventListDialog
                        trigger={
                          <Button className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all font-medium" size="sm">
                            <Maximize2 className="h-4 w-4 mr-2" />
                            View All
                          </Button>
                        }
                        events={events}
                        onEventCreate={handleEventCreate}
                        onEventDelete={handleEventDelete}
                        onEventUpdate={handleEventUpdate}
                        chartDataDates={data.analysis.chartData.map(d => d.date)}
                      />
                      <EventDialogAI
                        trigger={
                          <Button className="bg-[#3B82F6] hover:bg-[#2563EB] text-white transition-all font-medium" size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Event
                          </Button>
                        }
                        onEventCreate={handleEventCreate}
                        onEventUpdate={handleEventUpdate}
                        analysisId={analysisId}
                      />
                    </div>
                  </div>
                  
                  {/* Google Calendar-style Event View */}
                  <EventCalendarView
                    events={events}
                    onEventClick={handleEventEditClick}
                    onEventDelete={handleEventDelete}
                  />
                  
                  {/* Campaign Review Center - Kanban Board */}
                  <CampaignReviewCenter />
                </div>
              </TabsContent>

              {/* Meeting Notes Tab - DECISION ENGINE */}
              <TabsContent value="meeting-notes" className="mt-0">
                <div className="rounded-lg min-h-[700px] md:min-h-[800px]">
                  <DecisionEngineMeetingNotes
                    value={notes}
                    onChange={handleNotesChange}
                    placeholder="Start typing your notes..."
                    meetingTitle={meetingTitle || "Untitled Meeting"}
                    onTitleChange={setMeetingTitle}
                    participants={meetingParticipants}
                    onTaskAdd={(taskText) => {
                      // Add task to Task Checklist
                      const newTask: ChecklistItem = {
                        id: Date.now().toString(),
                        title: taskText,
                        status: 'todo',
                        completed: false,
                        createdAt: new Date(),
                        recurrence: 'none',
                        subtasks: []
                      };
                      setChecklistItems([...checklistItems, newTask]);
                    }}
                    onTaskDelete={(taskText) => {
                      // Remove task from Task Checklist by matching text
                      setChecklistItems(prev => 
                        prev.filter(item => item.title.trim() !== taskText.trim())
                      );
                    }}
                    onSubtaskAdd={(parentTaskText, subtaskText) => {
                      // Add subtask to the parent task in Task Checklist
                      setChecklistItems(prev => {
                        const addSubtaskToTask = (items: ChecklistItem[]): ChecklistItem[] => {
                          return items.map(item => {
                            if (item.title.trim() === parentTaskText.trim()) {
                              const newSubtask: ChecklistItem = {
                                id: `${Date.now()}-${Math.random()}`,
                                title: subtaskText,
                                status: 'todo',
                                completed: false,
                                createdAt: new Date(),
                                recurrence: 'none',
                                subtasks: []
                              };
                              return {
                                ...item,
                                subtasks: [...(item.subtasks || []), newSubtask]
                              };
                            }
                            if (item.subtasks && item.subtasks.length > 0) {
                              return {
                                ...item,
                                subtasks: addSubtaskToTask(item.subtasks)
                              };
                            }
                            return item;
                          });
                        };
                        return addSubtaskToTask(prev);
                      });
                    }}
                    onDecisionAdd={() => {
                      // Increment decision count when a decision is added
                      setDecisionsCount(prev => prev + 1);
                    }}
                  />
                </div>
              </TabsContent>

              {/* Task Checklist Tab */}
              <TabsContent value="task-checklist" className="mt-0">
                <div className="bg-slate-50/30 rounded-lg p-3 md:p-4 lg:p-6 border border-slate-200 min-h-[500px] md:min-h-[700px]">
                  <TaskChecklist
                    ref={taskChecklistRef}
                    items={checklistItems.map(item => {
                      const convertToTaskItem = (checkItem: ChecklistItem): any => ({
                        id: checkItem.id,
                        text: checkItem.title,
                        completed: checkItem.completed,
                        status: checkItem.status === 'in-progress' ? 'In Progress' : checkItem.status === 'in-review' ? 'In Review' : checkItem.status === 'blocked' ? 'Blocked' : undefined,
                        frequency: checkItem.recurrence === 'none' ? undefined : checkItem.recurrence,
                        subtasks: checkItem.subtasks ? checkItem.subtasks.map(convertToTaskItem) : undefined
                      });
                      return convertToTaskItem(item);
                    })}
                    onItemsChange={handleChecklistChange}
                    onMinimize={undefined}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Event Edit Dialog */}
      {selectedEvent && (
        <EventDialogAI
          trigger={<div style={{ display: 'none' }} />}
          onEventCreate={() => {}}
          onEventUpdate={(event) => {
            handleEventUpdate(event);
            setSelectedEvent(null);
          }}
          onClose={() => setSelectedEvent(null)}
          editingEvent={selectedEvent}
          analysisId={analysisId}
        />
      )}

      {/* Analysis Blueprint Panel */}
      <AnalysisBlueprintPanel 
        isOpen={blueprintPanelOpen}
        onClose={() => setBlueprintPanelOpen(false)}
        fileName={data?.raw?.fileName || fileName}
      />

      {/* Invite Members Modal */}
      <InviteMembersModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/dashboard?id=${analysisId}&file=${encodeURIComponent(fileName)}`}
      />
    </div>
  );
}