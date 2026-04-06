import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  X, 
  RotateCcw, 
  TrendingUp, 
  BarChart3, 
  LineChart,
  Layers,
  Plus,
  Filter,
  FileText,
  Lightbulb
} from 'lucide-react';

interface AnalysisBlueprintPanelProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
}

export function AnalysisBlueprintPanel({ isOpen, onClose, fileName }: AnalysisBlueprintPanelProps) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  // Mock data for chart thumbnails
  const barChartData = [
    { month: 'Jan', value: 4200 },
    { month: 'Feb', value: 3800 },
    { month: 'Mar', value: 5100 },
    { month: 'Apr', value: 4600 },
    { month: 'May', value: 6200 },
    { month: 'Jun', value: 5800 }
  ];

  const lineChartData = [
    { day: 1, value: 2400 },
    { day: 7, value: 3200 },
    { day: 14, value: 2800 },
    { day: 21, value: 4100 },
    { day: 28, value: 3900 }
  ];

  const heatmapData = [
    { hour: 0, value: 20 },
    { hour: 4, value: 15 },
    { hour: 8, value: 45 },
    { hour: 12, value: 85 },
    { hour: 16, value: 92 },
    { hour: 20, value: 60 }
  ];

  const keyPatterns = [
    "Revenue spiked 42% in Q3",
    "Strong correlation between marketing spend and conversions",
    "80% of churn from users < 30 days old"
  ];

  const suggestedQuestions = [
    "Segment by region?",
    "Compare Q3 vs Q4?",
    "What drove the spike?",
    "Filter by customer type?",
    "Show weekly trends?"
  ];

  const recommendedCharts = [
    {
      id: 'revenue-bar',
      title: 'Revenue by Month – Bar Chart',
      type: 'bar' as const,
      data: barChartData
    },
    {
      id: 'trend-line',
      title: 'Daily Performance – Line Chart',
      type: 'line' as const,
      data: lineChartData
    },
    {
      id: 'activity-heatmap',
      title: 'Hourly Activity – Heatmap',
      type: 'heatmap' as const,
      data: heatmapData
    }
  ];

  const nextSteps = [
    { id: 1, text: 'Add date range filter', action: 'filter' },
    { id: 2, text: 'Insert revenue trend chart', action: 'chart' },
    { id: 3, text: 'Create hypothesis note', action: 'note' }
  ];

  const handleChartClick = (chartId: string) => {
    setSelectedAction(`Chart: ${chartId}`);
  };

  const handleQuestionClick = (question: string) => {
    setSelectedAction(`Question: ${question}`);
  };

  const handleStepClick = (stepId: number) => {
    setSelectedAction(`Step ${stepId} completed`);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/20 z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-full w-96 bg-white border-l shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="font-semibold text-lg text-foreground">Analysis Blueprint</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Based on your uploaded <span className="font-medium text-blue-600">{fileName}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="h-8 px-2"
                onClick={() => setSelectedAction('Regenerating...')}
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                <span className="text-xs">Regenerate</span>
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-8 w-8 p-0"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Key Patterns Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <h3 className="font-medium text-sm">Key Patterns</h3>
            </div>
            <div className="space-y-2">
              {keyPatterns.map((pattern, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer"
                  onClick={() => setSelectedAction(`Pattern: ${pattern}`)}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                  <p className="text-sm text-foreground">{pattern}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Suggested Questions Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-4 w-4 text-purple-600" />
              <h3 className="font-medium text-sm">Suggested Questions</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <Badge 
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors px-3 py-1.5 text-xs"
                  onClick={() => handleQuestionClick(question)}
                >
                  {question}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Recommended Charts Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="h-4 w-4 text-green-600" />
              <h3 className="font-medium text-sm">Recommended Charts</h3>
            </div>
            <div className="space-y-3">
              {/* Bar Chart Preview */}
              <Card 
                className="p-3 cursor-pointer hover:shadow-md transition-all hover:border-blue-300"
                onClick={() => handleChartClick('revenue-bar')}
              >
                <p className="text-xs font-medium text-foreground mb-2">Revenue by Month – Bar Chart</p>
                <div className="h-24 bg-gradient-to-br from-slate-50 to-slate-100 rounded border flex items-end justify-around p-2 gap-1">
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: '60%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: '50%' }}></div>
                  <div className="flex-1 bg-green-500 rounded-t" style={{ height: '85%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: '65%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: '95%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: '80%' }}></div>
                </div>
              </Card>

              {/* Line Chart Preview */}
              <Card 
                className="p-3 cursor-pointer hover:shadow-md transition-all hover:border-blue-300"
                onClick={() => handleChartClick('trend-line')}
              >
                <p className="text-xs font-medium text-foreground mb-2">Daily Performance – Line Chart</p>
                <div className="h-24 bg-gradient-to-br from-slate-50 to-slate-100 rounded border p-2">
                  <svg width="100%" height="100%" viewBox="0 0 100 80" preserveAspectRatio="none">
                    <polyline
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2"
                      points="0,40 20,25 40,35 60,15 80,20 100,30"
                    />
                  </svg>
                </div>
              </Card>

              {/* Heatmap Preview */}
              <Card 
                className="p-3 cursor-pointer hover:shadow-md transition-all hover:border-blue-300"
                onClick={() => handleChartClick('activity-heatmap')}
              >
                <p className="text-xs font-medium text-foreground mb-2">Hourly Activity – Heatmap</p>
                <div className="h-24 bg-gradient-to-br from-slate-50 to-slate-100 rounded border flex items-end justify-around p-2 gap-1">
                  <div className="flex-1 bg-blue-200 rounded" style={{ height: '30%' }}></div>
                  <div className="flex-1 bg-blue-300 rounded" style={{ height: '25%' }}></div>
                  <div className="flex-1 bg-blue-400 rounded" style={{ height: '60%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded" style={{ height: '90%' }}></div>
                  <div className="flex-1 bg-blue-600 rounded" style={{ height: '100%' }}></div>
                  <div className="flex-1 bg-blue-500 rounded" style={{ height: '75%' }}></div>
                </div>
              </Card>
            </div>
          </div>

          <Separator />

          {/* Next Steps Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Layers className="h-4 w-4 text-orange-600" />
              <h3 className="font-medium text-sm">Next Steps</h3>
            </div>
            <div className="space-y-2">
              {nextSteps.map((step) => (
                <div 
                  key={step.id} 
                  className="flex items-center justify-between p-3 rounded-lg border bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-medium">
                      {step.id}
                    </div>
                    <p className="text-sm text-foreground">{step.text}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => handleStepClick(step.id)}
                  >
                    {step.action === 'filter' && <Filter className="h-3 w-3 mr-1" />}
                    {step.action === 'chart' && <BarChart3 className="h-3 w-3 mr-1" />}
                    {step.action === 'note' && <FileText className="h-3 w-3 mr-1" />}
                    <span className="capitalize">{step.action}</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Feedback Toast */}
        {selectedAction && (
          <div className="absolute bottom-4 left-4 right-4 p-4 bg-green-600 text-white rounded-lg shadow-lg flex items-center justify-between animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <p className="text-sm font-medium">Added to your notes!</p>
            </div>
            <Button 
              size="sm" 
              variant="ghost" 
              className="h-6 w-6 p-0 text-white hover:bg-white/20"
              onClick={() => setSelectedAction(null)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </>
  );
}