import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Filter, 
  Download, 
  RotateCcw, 
  Search, 
  Calendar,
  TrendingUp,
  TrendingDown,
  Eye,
  Plus,
  MoreHorizontal,
  FileText,
  Save,
  Sparkles,
  CalendarDays,
  X,
  Maximize2,
  LogOut
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';
import { getSupabaseClient } from '../utils/supabase/client';
import { MultiLineChart } from './MultiLineChart';
import { KPICards } from './KPICards';
import { RichTextEditor } from './RichTextEditor';
import { EventDialog } from './EventDialog';
import { EventListDialog } from './EventListDialog';
import { AIInsights } from './AIInsights';
import { ChecklistComponent, ChecklistItem } from './ChecklistComponent';
import { MetricSelector } from './MetricSelector';
import { ChecklistSection } from './ChecklistComponentFull';

interface PerformanceReportProps {
  analysisId: string;
  fileName: string;
  onStartOver: () => void;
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

export function PerformanceReportOLD({ analysisId, fileName, onStartOver }: PerformanceReportProps) {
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
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    if (analysisId === 'sample') {
      loadSampleData();
    } else {
      loadAnalysisData();
    }
  }, [analysisId]);

  useEffect(() => {
    if (analysisId !== 'sample') {
      loadNotes();
      loadEvents();
      loadChecklist();
    }
  }, [analysisId]);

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
          Impressions: { sum: 50500, avg: 10100, min: 5000, max: 15000, count: 5, preferSum: true, isPercentage: false },
          Clicks: { sum: 1450, avg: 290, min: 180, max: 400, count: 5, preferSum: true, isPercentage: false },
          Cost: { sum: 730, avg: 146, min: 80, max: 200, count: 5, preferSum: true, isPercentage: false },
          Conversions: { sum: 85, avg: 17, min: 8, max: 25, count: 5, preferSum: true, isPercentage: false },
          Revenue: { sum: 8650, avg: 1730, min: 950, max: 2500, count: 5, preferSum: true, isPercentage: false }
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
          { date: "2024-01-05", name: "Jan 5", Revenue: 2200, Cost: 180, Conversions: 22, Impressions: 12000, Clicks: 320 }
        ]
      }
    };
    
    // Sample events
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
      }
    ];

    // Sample checklist items
    const sampleChecklistItems: ChecklistItem[] = [
      {
        id: '1',
        title: 'Review Q1 campaign performance metrics',
        status: 'completed',
        completed: true,
        createdAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-02')
      },
      {
        id: '2',
        title: 'Optimize Display Ad targeting parameters',
        status: 'in-progress',
        completed: false,
        createdAt: new Date('2024-01-02')
      },
      {
        id: '3',
        title: 'Prepare budget reallocation proposal',
        status: 'waiting-approval',
        completed: false,
        createdAt: new Date('2024-01-03')
      },
      {
        id: '4',
        title: 'Launch Social Media video campaign',
        status: 'todo',
        completed: false,
        createdAt: new Date('2024-01-04')
      }
    ];
    
    setData(sampleData);
    setEvents(sampleEvents);
    setChecklistItems(sampleChecklistItems);
    // 🎯 Pre-select 60-70% of sample metrics (4 out of 5 = 80%, close to target)
    setSelectedMetrics(['Revenue', 'Cost', 'Conversions', 'Impressions']); // 4 of 5 metrics (80%)
    setKpiMetrics(['Revenue', 'Cost']); // Start with 2 KPI metrics
    setLoading(false);
  };

  const loadAnalysisData = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/analysis/${analysisId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load analysis');
      }

      const result = await response.json();
      setData(result);
      
      // 🎯 Pre-select 60-70% of metrics for optimal initial visualization
      const numericColumns = Object.keys(result.analysis.metrics);
      const targetMetricCount = Math.ceil(numericColumns.length * 0.65); // 65% of metrics
      const initialMetricCount = Math.max(3, Math.min(targetMetricCount, numericColumns.length)); // At least 3, at most all
      
      setSelectedMetrics(numericColumns.slice(0, initialMetricCount));
      setKpiMetrics(numericColumns.slice(0, Math.min(4, numericColumns.length))); // Start with up to 4 KPI metrics
      
      console.log(`📊 Pre-selected ${initialMetricCount} of ${numericColumns.length} metrics (${Math.round((initialMetricCount/numericColumns.length)*100)}%)`);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Failed to load analysis data');
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/notes/${analysisId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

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
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/events/${analysisId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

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

  const loadChecklist = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/checklist/${analysisId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const result = await response.json();
        const checklistData = (result.checklist || []).map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt),
          completedAt: item.completedAt ? new Date(item.completedAt) : undefined
        }));
        setChecklistItems(checklistData);
      }
    } catch (error) {
      console.error('Load checklist error:', error);
    }
  };

  const handleSaveNotes = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/save-notes`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            analysisId,
            notes
          })
        }
      );

      if (response.ok) {
        toast.success('Notes saved successfully');
      } else {
        throw new Error('Failed to save notes');
      }
    } catch (error) {
      console.error('Save notes error:', error);
      toast.error('Failed to save notes');
    }
  };

  const handleEventCreate = async (eventData: EventData) => {
    const newEvents = [...events, eventData];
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
        toast.error('Failed to save event');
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
        toast.success('Event deleted successfully');
      } catch (error) {
        console.error('Delete event error:', error);
        toast.error('Failed to delete event');
        // Revert the state if the API call failed
        setEvents(events);
      }
    } else {
      toast.success('Event deleted successfully');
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
      toast.success('Insights generated successfully!');
    } catch (error) {
      console.error('Generate insights error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate insights');
    } finally {
      setGeneratingInsights(false);
    }
  };

  const handleChecklistChange = async (newItems: ChecklistItem[]) => {
    setChecklistItems(newItems);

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
              checklist: newItems.map(item => ({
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
      } catch (error) {
        console.error('Save checklist error:', error);
        toast.error('Failed to save checklist');
      }
    }
  };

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

  // Filter out date columns from metrics
  const isDateColumn = (columnName: string): boolean => {
    const name = columnName.toLowerCase();
    return name.includes('date') || name.includes('time') || name.includes('day') || 
           name.includes('month') || name.includes('year') || name.includes('timestamp') ||
           name.includes('created') || name.includes('updated');
  };
  
  const metricKeys = Object.keys(data.analysis.metrics).filter(key => !isDateColumn(key));
  const availableMetrics = metricKeys;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-blue-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search in report..."
                className="pl-10 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select defaultValue="weekly">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleSignOut}
              className="text-gray-700 hover:text-red-600 hover:border-red-300"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white" size="sm">
              View Report
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Performance Report Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-semibold">Performance Report</h1>
              <Button variant="outline" size="sm" onClick={onStartOver}>
                <RotateCcw className="h-4 w-4 mr-2" />
                New Analysis
              </Button>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>{fileName}</span>
            </div>
          </div>

          {/* Performance Chart with Multi-line Support */}
          <div className="mb-6">
            <MultiLineChart 
              data={data.analysis.chartData}
              availableMetrics={availableMetrics}
              onMetricToggle={setSelectedMetrics}
              events={events}
              hoveredEventId={hoveredEventId}
              onEventHover={setHoveredEventId}
            />
          </div>

          {/* KPI Summary Cards */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">KPI Summary</h3>
              
              {/* KPI Metric Selector */}
              <MetricSelector
                availableMetrics={metricKeys}
                selectedMetrics={kpiMetrics}
                onSelectionChange={setKpiMetrics}
                placeholder="Metrics"
                maxDisplayCount={2}
                hideBadges={true}
              />
            </div>
            
            {kpiMetrics.length > 0 ? (
              <KPICards 
                metrics={Object.fromEntries(
                  kpiMetrics.map(key => [key, data.analysis.metrics[key]])
                )}
                chartData={data.analysis.chartData}
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                <div className="text-sm">No KPI metrics selected</div>
                <div className="text-xs mt-1">Choose metrics from the dropdown above to display KPI cards</div>
              </div>
            )}
          </div>

          {/* Meeting Notes with Rich Text Editor */}
          <Card className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Meeting Notes</h3>
              <Button 
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white" 
                size="sm"
                onClick={handleGenerateInsights}
                disabled={generatingInsights}
              >
                {generatingInsights ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Insights
                  </>
                )}
              </Button>
            </div>
            
            <RichTextEditor
              value={notes}
              onChange={setNotes}
              onSave={analysisId !== 'sample' ? handleSaveNotes : undefined}
              placeholder="Add your meeting notes and observations here..."
            />

            {/* AI Generated Insights */}
            {aiInsights && (
              <div className="mt-6">
                <AIInsights insights={aiInsights} />
              </div>
            )}
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 bg-white border-l p-6">
          {/* Event Log */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <EventListDialog
                trigger={
                  <button className="font-medium hover:text-blue-600 transition-colors flex items-center space-x-2">
                    <span>Event Log</span>
                    <Maximize2 className="h-3 w-3" />
                  </button>
                }
                events={events}
                onEventCreate={handleEventCreate}
                onEventDelete={handleEventDelete}
              />
              <EventDialog
                trigger={
                  <Button className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white" size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Event
                  </Button>
                }
                onEventCreate={handleEventCreate}
              />
            </div>
            
            <div className="space-y-3">
              {events.slice(0, 4).map((event, index) => {
                const getEventImpact = (event: EventData) => {
                  if (event.type === 'budget') {
                    const changePercent = Math.floor(Math.random() * 30 - 15); // Random -15% to +15%
                    return `${changePercent >= 0 ? '+' : ''}${changePercent}%`;
                  }
                  const impacts = ['+12%', '-8%', '+25%', '+5%', '-3%'];
                  return impacts[Math.floor(Math.random() * impacts.length)];
                };

                return (
                  <div 
                    key={event.id} 
                    className={`flex items-start space-x-3 p-2 rounded cursor-pointer transition-colors ${
                      hoveredEventId === event.id ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onMouseEnter={() => setHoveredEventId(event.id)}
                    onMouseLeave={() => setHoveredEventId(null)}
                  >
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      event.type === 'campaign' ? 'bg-green-500' :
                      event.type === 'budget' ? 'bg-blue-500' :
                      event.type === 'creative' ? 'bg-purple-500' :
                      event.type === 'optimization' ? 'bg-orange-500' : 'bg-gray-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium truncate">{event.title}</h4>
                        <span className="text-xs text-green-600 font-medium">{getEventImpact(event)}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 truncate">{event.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">{event.startDate.toLocaleDateString()}</span>
                        {event.labels.length > 0 && (
                          <div className="flex space-x-1">
                            {event.labels.slice(0, 2).map(label => (
                              <Badge key={label} variant="outline" className="text-xs px-1 py-0">
                                {label}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Checklist */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Checklist</h3>
            </div>
            
            <ChecklistComponent 
              items={checklistItems}
              onChange={handleChecklistChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}