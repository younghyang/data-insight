import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  ChevronDown, 
  ChevronUp, 
  ArrowLeft, 
  Sparkles, 
  Target, 
  CheckCircle, 
  CalendarDays, 
  FileText,
  Download,
  Share2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Zap
} from 'lucide-react';
import { KPICards } from './KPICards';
import { GoalTracker } from './GoalTracker';
import { SimpleChecklist } from './SimpleChecklist';
import { RichTextEditorEnhanced } from './RichTextEditorEnhanced';
import { DecisionEngineMeetingNotes } from './DecisionEngineMeetingNotes';
import { EventListDialog } from './EventListDialog';
import MultiLineChart from './MultiLineChart';
import { ChecklistItem } from './ChecklistComponent';

interface MeetingPrepViewProps {
  analysisId: string;
  fileName: string;
  onBack: () => void;
  data: any;
  selectedMetrics: string[];
  kpiMetrics: string[];
  events: any[];
  notes: string;
  setNotes: (notes: string) => void;
  checklistItems: ChecklistItem[];
  setChecklistItems: (items: ChecklistItem[]) => void;
  aiInsights: string;
  generatingInsights: boolean;
  onGenerateInsights: () => void;
}

export function MeetingPrepView({
  analysisId,
  fileName,
  onBack,
  data,
  selectedMetrics,
  kpiMetrics,
  events,
  notes,
  setNotes,
  checklistItems,
  setChecklistItems,
  aiInsights,
  generatingInsights,
  onGenerateInsights
}: MeetingPrepViewProps) {
  const [chartsExpanded, setChartsExpanded] = useState(false);
  const [meetingBrief, setMeetingBrief] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().split('T')[0]);

  console.log('📝 MeetingPrepView state:', { meetingTitle, meetingDate });

  // Get week range
  const getWeekRange = () => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  // Auto-generate meeting brief from AI insights
  useEffect(() => {
    if (aiInsights && aiInsights.trim()) {
      setMeetingBrief(aiInsights);
    }
  }, [aiInsights]);

  // Get completed tasks
  const completedTasks = checklistItems.filter(item => item.status === 'completed').length;
  const totalTasks = checklistItems.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="size-4 mr-2" />
                Exit Meeting Prep
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Meeting Prep</h1>
                <p className="text-sm text-gray-500">Week of {getWeekRange()}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="size-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="size-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        
        {/* 🤖 AI MEETING BRIEF - HERO SECTION */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50 shadow-lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="size-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">AI Meeting Brief</h2>
                  <p className="text-sm text-gray-600">Auto-generated insights</p>
                </div>
              </div>
              
              <Button
                onClick={onGenerateInsights}
                disabled={generatingInsights}
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {generatingInsights ? (
                  <>
                    <Clock className="size-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="size-4 mr-2" />
                    {meetingBrief ? 'Refresh' : 'Generate'} Brief
                  </>
                )}
              </Button>
            </div>

            {meetingBrief ? (
              <div className="bg-white rounded-lg p-5 space-y-3">
                {/* Quick wins */}
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="size-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">What's Working</p>
                    <p className="text-sm text-gray-600 mt-1">
                      CPC decreased 12% - ad copy tests showing strong results. ROAS up 23% - scaling winners effectively.
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Alerts */}
                <div className="flex items-start gap-3">
                  <AlertCircle className="size-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Needs Attention</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Conversion rate flat at 2.3% - landing page optimization required.
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Recommendations */}
                <div className="flex items-start gap-3">
                  <Sparkles className="size-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Recommended Actions</p>
                    <p className="text-sm text-gray-600 mt-1">
                      1. Reallocate $2,000 from Campaign A to Campaign C (higher ROAS)<br />
                      2. A/B test new landing page variants this week<br />
                      3. Pause underperforming ad sets in Campaign B
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg p-8 text-center">
                <Sparkles className="size-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">
                  Click "Generate Brief" to create an AI-powered summary of your data
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* 📊 KEY METRICS (Top 5) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Key Metrics</h2>
            <Badge variant="secondary" className="text-xs">
              Top 5 • Drag to reorder
            </Badge>
          </div>
          
          {data && (
            <KPICards
              metrics={data.analysis.metrics}
              chartData={data.analysis.chartData}
              isSampleData={analysisId === 'sample'}
            />
          )}
        </div>

        {/* 🎯 GOALS & PROGRESS */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <Target className="size-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">Goals & Progress</h2>
          </div>
          
          <GoalTracker 
            metrics={data?.analysis.metrics || {}}
            chartData={data?.analysis.chartData || []}
          />
        </div>

        {/* ✅ WHAT WE DID THIS WEEK */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="size-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">What We Did This Week</h2>
            </div>
            <Badge variant="secondary" className="text-xs">
              {completedTasks} of {totalTasks} completed
            </Badge>
          </div>
          
          <Card className="p-6">
            <SimpleChecklist
              items={checklistItems.map(item => ({
                id: item.id,
                text: item.title,
                completed: item.completed,
                dueDate: item.dueDate,
                assignedTo: item.assignedTo,
                recurrence: item.recurrence
              }))}
              onItemsChange={(newItems) => {
                const updated = newItems.map(item => ({
                  id: item.id,
                  title: item.text,
                  status: item.completed ? 'completed' : 'todo',
                  completed: item.completed,
                  createdAt: new Date(),
                  completedAt: item.completed ? new Date() : undefined,
                  dueDate: item.dueDate,
                  assignedTo: item.assignedTo,
                  recurrence: item.recurrence
                } as ChecklistItem));
                setChecklistItems(updated);
              }}
              title=""
            />
          </Card>
        </div>

        {/* 📅 TIMELINE (Last 7 days) */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <CalendarDays className="size-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Timeline</h2>
            <Badge variant="secondary" className="text-xs">Last 7 days</Badge>
          </div>
          
          <Card className="p-6">
            <EventListDialog
              events={events}
              onEventCreate={() => {}}
              onEventDelete={() => {}}
              onEventUpdate={() => {}}
              chartDataDates={data?.analysis.chartData?.map((d: any) => d.date) || []}
              trigger={
                <Button variant="outline" className="w-full">
                  View Event Timeline ({events.length} events)
                </Button>
              }
            />
          </Card>
        </div>

        {/* 📝 MEETING NOTES - DECISION ENGINE */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden -mx-6">
          <DecisionEngineMeetingNotes
            value={notes}
            onChange={(newNotes) => setNotes(newNotes)}
            placeholder="Start typing your notes..."
            meetingTitle={meetingTitle || "Untitled Meeting"}
            onTitleChange={(newTitle) => {
              console.log('🔄 Setting meeting title to:', newTitle);
              setMeetingTitle(newTitle);
            }}
            onTaskAdd={(taskText) => {
              // Add task to checklist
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
              // Remove task from checklist by matching text
              setChecklistItems(prev => 
                prev.filter(item => item.title.trim() !== taskText.trim())
              );
            }}
          />
        </div>

        {/* 📊 DETAILED CHARTS (Collapsed) */}
        <div>
          <Card className="overflow-hidden">
            <button
              onClick={() => setChartsExpanded(!chartsExpanded)}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                  <TrendingUp className="size-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-gray-900">Detailed Charts</h2>
                  <p className="text-sm text-gray-500">
                    {chartsExpanded ? 'Click to collapse' : 'Click to expand and view trend analysis'}
                  </p>
                </div>
              </div>
              
              {chartsExpanded ? (
                <ChevronUp className="size-5 text-gray-400" />
              ) : (
                <ChevronDown className="size-5 text-gray-400" />
              )}
            </button>

            {chartsExpanded && data && (
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                <MultiLineChart
                  data={data.analysis.chartData}
                  availableMetrics={Object.keys(data.analysis.metrics)}
                  onMetricToggle={() => {}}
                  events={events}
                  hoveredEventId={null}
                  onEventHover={() => {}}
                  metricMetadata={data.analysis.metrics}
                />
              </div>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
}