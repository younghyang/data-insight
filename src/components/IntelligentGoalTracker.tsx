import React, { useState, useEffect, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { GoalSettingDialog } from './GoalSettingDialog';
import { Target, Plus, CheckCircle, AlertTriangle, Clock, TrendingUp, TrendingDown, Zap, Brain, Calendar, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface Goal {
  id: string;
  metricName: string;
  currentValue: number;
  goalValue: number;
  targetDate: Date;
  strategy: string;
  symbol?: string;
  isPercentage?: boolean;
  createdAt: Date;
  status: 'active' | 'achieved' | 'overdue' | 'at_risk' | 'on_track';
}

interface IntelligentGoalTrackerProps {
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
  }>;
  chartData?: Array<Record<string, any>>;
}

interface ProgressAnalysis {
  currentValue: number;
  progress: number;
  velocity: number;
  projectedCompletion: Date | null;
  confidence: 'high' | 'medium' | 'low';
  recommendation: string;
  risk: 'low' | 'medium' | 'high';
  trend: 'improving' | 'declining' | 'stable';
  debugInfo: string;
}

export function IntelligentGoalTracker({ metrics = {}, chartData = [] }: IntelligentGoalTrackerProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [showMetricSelector, setShowMetricSelector] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showAdvancedAnalysis, setShowAdvancedAnalysis] = useState(false);

  // Load goals from localStorage
  const loadGoals = () => {
    const savedGoals = localStorage.getItem('smartGoals');
    console.log('🧠 [INTELLIGENT GOALS] Loading goals from localStorage:', savedGoals);
    if (savedGoals) {
      try {
        const parsedGoals = JSON.parse(savedGoals).map((goal: any) => ({
          ...goal,
          targetDate: new Date(goal.targetDate),
          createdAt: new Date(goal.createdAt)
        }));
        console.log('🧠 [INTELLIGENT GOALS] Parsed goals:', parsedGoals);
        setGoals(parsedGoals);
      } catch (error) {
        console.error('❌ [INTELLIGENT GOALS] Error parsing saved goals:', error);
      }
    } else {
      console.log('🧠 [INTELLIGENT GOALS] No saved goals found');
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  useEffect(() => {
    if (Object.keys(metrics).length > 0) {
      loadGoals();
    }
  }, [metrics]);

  // Advanced progress calculation with AI-powered insights
  const getIntelligentProgressAnalysis = (goal: Goal): ProgressAnalysis => {
    console.log('🧠 [INTELLIGENT ANALYSIS] =================');
    console.log('🧠 [INTELLIGENT ANALYSIS] Starting analysis for goal:', goal.metricName);
    
    const metric = metrics[goal.metricName];
    if (!metric) {
      console.warn(`❌ [INTELLIGENT ANALYSIS] No metric found for goal: ${goal.metricName}`);
      return {
        currentValue: goal.currentValue,
        progress: 0,
        velocity: 0,
        projectedCompletion: null,
        confidence: 'low',
        recommendation: 'No data available for this metric',
        risk: 'high',
        trend: 'stable',
        debugInfo: 'No metric found'
      };
    }

    // Get current metric value from the latest data
    const currentMetricValue = metric.preferSum ? metric.sum : metric.avg;
    
    // Historical analysis from chart data
    const metricHistory = chartData
      .filter(point => point[goal.metricName] !== undefined && point[goal.metricName] !== null)
      .map(point => ({
        value: parseFloat(point[goal.metricName]) || 0,
        date: point.date ? new Date(point.date) : null
      }))
      .filter(point => point.date && !isNaN(point.value))
      .sort((a, b) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0));

    console.log('🧠 [INTELLIGENT ANALYSIS] Historical data points:', metricHistory.length);
    console.log('🧠 [INTELLIGENT ANALYSIS] Historical values:', metricHistory.map(h => h.value));

    // Basic progress calculation
    const baseline = goal.currentValue;
    const target = goal.goalValue;
    const current = currentMetricValue;
    
    let progress = 0;
    if (Math.abs(target - baseline) > 0.001) {
      progress = ((current - baseline) / (target - baseline)) * 100;
    } else {
      progress = current >= target ? 100 : 0;
    }
    progress = Math.max(0, progress);

    // Calculate velocity (rate of change) from historical data
    let velocity = 0;
    let trend: 'improving' | 'declining' | 'stable' = 'stable';
    
    if (metricHistory.length >= 2) {
      const recent = metricHistory.slice(-3); // Last 3 points
      if (recent.length >= 2) {
        const firstValue = recent[0].value;
        const lastValue = recent[recent.length - 1].value;
        const timeSpanDays = Math.max(1, 
          ((recent[recent.length - 1].date?.getTime() || 0) - (recent[0].date?.getTime() || 0)) 
          / (1000 * 60 * 60 * 24)
        );
        
        velocity = (lastValue - firstValue) / timeSpanDays;
        
        // Determine trend
        const targetDirection = target > baseline ? 1 : -1;
        if (Math.abs(velocity) < Math.abs(target - baseline) * 0.01) { // Less than 1% of total change per day
          trend = 'stable';
        } else if ((velocity > 0 && targetDirection > 0) || (velocity < 0 && targetDirection < 0)) {
          trend = 'improving';
        } else {
          trend = 'declining';
        }
      }
    }

    console.log('🧠 [INTELLIGENT ANALYSIS] Velocity analysis:', {
      velocity,
      trend,
      historicalPoints: metricHistory.length,
      dailyChangeRate: velocity
    });

    // Project completion date based on velocity
    let projectedCompletion: Date | null = null;
    let confidence: 'high' | 'medium' | 'low' = 'low';
    
    if (velocity !== 0 && progress < 100) {
      const remainingProgress = target - current;
      const remainingDays = Math.abs(remainingProgress / velocity);
      
      if (isFinite(remainingDays) && remainingDays > 0) {
        projectedCompletion = new Date();
        projectedCompletion.setDate(projectedCompletion.getDate() + remainingDays);
        
        // Confidence based on data consistency and velocity magnitude
        if (metricHistory.length >= 5 && Math.abs(velocity) > Math.abs(target - baseline) * 0.005) {
          confidence = 'high';
        } else if (metricHistory.length >= 3) {
          confidence = 'medium';
        }
      }
    }

    // Risk assessment
    const daysUntilTarget = Math.ceil((goal.targetDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    let risk: 'low' | 'medium' | 'high' = 'low';
    
    if (progress >= 100) {
      risk = 'low';
    } else if (projectedCompletion && projectedCompletion > goal.targetDate) {
      risk = 'high';
    } else if (velocity <= 0 && target !== current) {
      risk = 'high';
    } else if (progress < 50 && daysUntilTarget < 30) {
      risk = 'medium';
    }

    // AI-powered recommendations
    let recommendation = '';
    if (progress >= 100) {
      recommendation = `🎉 Goal achieved! Consider setting a more ambitious target or focusing on maintaining this performance.`;
    } else if (trend === 'improving' && projectedCompletion && projectedCompletion < goal.targetDate) {
      recommendation = `📈 On track! Current trajectory suggests completion ahead of schedule.`;
    } else if (trend === 'declining') {
      recommendation = `🚨 Performance declining. Analyze recent changes and implement corrective actions.`;
    } else if (risk === 'high') {
      recommendation = `⚡ Action needed! Increase efforts by ${Math.ceil((target - current) / Math.max(1, daysUntilTarget))} per day to reach target.`;
    } else if (velocity > 0) {
      recommendation = `✅ Steady progress! Maintain current pace to achieve goal on time.`;
    } else {
      recommendation = `🎯 Start making progress. Break down goal into smaller daily actions.`;
    }

    const result: ProgressAnalysis = {
      currentValue: current,
      progress,
      velocity,
      projectedCompletion,
      confidence,
      recommendation,
      risk,
      trend,
      debugInfo: `Analysis based on ${metricHistory.length} data points`
    };

    console.log('🧠 [INTELLIGENT ANALYSIS] ✅ FINAL RESULT:', result);
    console.log('🧠 [INTELLIGENT ANALYSIS] =================');
    
    return result;
  };

  // Enhanced status determination
  const getIntelligentStatus = (goal: Goal, analysis: ProgressAnalysis): Goal['status'] => {
    if (analysis.progress >= 100) return 'achieved';
    if (new Date() > goal.targetDate) return 'overdue';
    if (analysis.risk === 'high') return 'at_risk';
    if (analysis.trend === 'improving' || analysis.progress >= 70) return 'on_track';
    return 'active';
  };

  const formatValue = (value: number, symbol?: string, isPercentage?: boolean, decimalPlaces = 2) => {
    if (isNaN(value) || !isFinite(value)) return '—';
    
    if (isPercentage) {
      return `${value.toFixed(1)}%`;
    }
    if (symbol === '$') {
      return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (value >= 1000000) {
      return `${symbol || ''}${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${symbol || ''}${(value / 1000).toFixed(1)}K`;
    }
    return `${symbol || ''}${Number.isInteger(value) ? value : value.toFixed(decimalPlaces)}`;
  };

  const getDaysUntilTarget = (targetDate: Date) => {
    const now = new Date();
    const diffTime = targetDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusConfig = (status: Goal['status']) => {
    switch (status) {
      case 'achieved':
        return {
          icon: <CheckCircle className="w-3 h-3 text-green-500" />,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          progressColor: 'bg-green-500'
        };
      case 'overdue':
        return {
          icon: <AlertTriangle className="w-3 h-3 text-red-500" />,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          progressColor: 'bg-red-500'
        };
      case 'at_risk':
        return {
          icon: <AlertTriangle className="w-3 h-3 text-orange-500" />,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          progressColor: 'bg-orange-500'
        };
      case 'on_track':
        return {
          icon: <TrendingUp className="w-3 h-3 text-blue-500" />,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          progressColor: 'bg-gradient-to-r from-blue-500 to-green-500'
        };
      default:
        return {
          icon: <Clock className="w-3 h-3 text-gray-500" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          progressColor: 'bg-gradient-to-r from-blue-500 to-purple-500'
        };
    }
  };

  const getTrendIcon = (trend: ProgressAnalysis['trend']) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'declining':
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      default:
        return <BarChart3 className="w-3 h-3 text-gray-500" />;
    }
  };

  const handleCreateGoal = () => {
    setEditingGoal(null);
    const metricKeys = Object.keys(metrics);
    console.log('🧠 [CREATE GOAL] Available metrics:', metricKeys);
    if (metricKeys.length > 0) {
      if (metricKeys.length === 1) {
        setSelectedMetric(metricKeys[0]);
        setShowGoalDialog(true);
      } else {
        setShowMetricSelector(true);
      }
    } else {
      console.warn('❌ [CREATE GOAL] No metrics available');
    }
  };

  const handleMetricSelected = (metricName: string) => {
    setSelectedMetric(metricName);
    setShowMetricSelector(false);
    setShowGoalDialog(true);
  };

  const handleGoalCreated = () => {
    loadGoals();
    setEditingGoal(null);
    setShowGoalDialog(false);
  };

  const handleEditGoal = (goal: Goal) => {
    console.log('🧠 [EDIT GOAL] Editing goal:', goal);
    setEditingGoal(goal);
    setSelectedMetric(goal.metricName);
    setShowGoalDialog(true);
  };

  // Aggregate intelligence summary
  const intelligenceSummary = useMemo(() => {
    if (goals.length === 0) return null;
    
    const analyses = goals.map(goal => ({
      goal,
      analysis: getIntelligentProgressAnalysis(goal)
    }));
    
    const achieved = analyses.filter(a => a.analysis.progress >= 100).length;
    const atRisk = analyses.filter(a => a.analysis.risk === 'high').length;
    const onTrack = analyses.filter(a => a.analysis.trend === 'improving').length;
    
    return {
      total: goals.length,
      achieved,
      atRisk,
      onTrack,
      averageProgress: analyses.reduce((sum, a) => sum + a.analysis.progress, 0) / analyses.length
    };
  }, [goals, metrics, chartData]);

  return (
    <div className="space-y-4">
      {/* Enhanced Header with Intelligence Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-medium text-sm">AI-Powered SMART Goals</h3>
            {intelligenceSummary && (
              <p className="text-xs text-muted-foreground">
                {intelligenceSummary.achieved} achieved • {intelligenceSummary.onTrack} improving • {intelligenceSummary.atRisk} at risk
              </p>
            )}
          </div>
          {goals.length > 0 && (
            <Badge variant="outline" className="text-xs px-1.5 py-0.5 bg-gradient-to-r from-blue-100 to-purple-100">
              {goals.length} goals
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-1">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setShowAdvancedAnalysis(!showAdvancedAnalysis)}
            className="h-7 px-2 text-xs"
          >
            <Zap className="w-3 h-3 mr-1" />
            Analysis
          </Button>
          <Button 
            size="sm" 
            onClick={handleCreateGoal}
            className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white h-7 px-2 text-xs"
            disabled={Object.keys(metrics).length === 0}
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Goal
          </Button>
        </div>
      </div>

      {/* Intelligence Summary Panel */}
      <AnimatePresence>
        {showAdvancedAnalysis && intelligenceSummary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
              <h4 className="font-medium text-sm mb-3 flex items-center">
                <Brain className="w-4 h-4 mr-2 text-blue-600" />
                Goal Intelligence Dashboard
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-medium">{intelligenceSummary.averageProgress.toFixed(0)}%</span>
                  </div>
                  <Progress 
                    value={Math.min(100, intelligenceSummary.averageProgress)} 
                    className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-blue-500 [&>div]:to-purple-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-1 text-center">
                  <div className="p-2 bg-green-100 rounded text-green-700">
                    <div className="font-medium">{intelligenceSummary.achieved}</div>
                    <div className="text-xs">Achieved</div>
                  </div>
                  <div className="p-2 bg-blue-100 rounded text-blue-700">
                    <div className="font-medium">{intelligenceSummary.onTrack}</div>
                    <div className="text-xs">On Track</div>
                  </div>
                  <div className="p-2 bg-orange-100 rounded text-orange-700">
                    <div className="font-medium">{intelligenceSummary.atRisk}</div>
                    <div className="text-xs">At Risk</div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {Object.keys(metrics).length === 0 && (
        <div className="text-center py-4 text-muted-foreground text-xs">
          <div className="p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-dashed border-gray-300">
            <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <div className="font-medium mb-1">AI-Powered Goal Setting Ready</div>
            <div>Upload CSV data to create intelligent SMART goals with progress tracking</div>
          </div>
        </div>
      )}

      {/* Enhanced Goals List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {goals.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <div className="p-6 bg-gradient-to-r from-muted/30 to-muted/10 rounded-lg border border-dashed">
              <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <div className="text-sm font-medium mb-1">No SMART goals yet</div>
              <div className="text-xs">Create data-driven goals with AI insights</div>
            </div>
          </div>
        ) : (
          goals.map((goal) => {
            const analysis = getIntelligentProgressAnalysis(goal);
            const status = getIntelligentStatus(goal, analysis);
            const daysUntil = getDaysUntilTarget(goal.targetDate);
            const metric = metrics[goal.metricName];
            const statusConfig = getStatusConfig(status);

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card 
                  className={`p-4 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${statusConfig.bgColor} ${statusConfig.borderColor} border-2`}
                  onClick={() => handleEditGoal(goal)}
                >
                  {/* Enhanced Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-sm truncate">{goal.metricName}</h4>
                        {statusConfig.icon}
                        {getTrendIcon(analysis.trend)}
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {daysUntil > 0 ? `${daysUntil}d left` : 
                           daysUntil === 0 ? 'Due today' : 
                           `${Math.abs(daysUntil)}d overdue`}
                        </span>
                        {analysis.projectedCompletion && (
                          <Badge variant="secondary" className="text-xs px-1 py-0">
                            ETA: {analysis.projectedCompletion.toLocaleDateString()}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${statusConfig.color}`}>
                        {Math.round(analysis.progress)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {analysis.confidence} confidence
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Progress Bar with Animation */}
                  <div className="space-y-3">
                    <div className="relative">
                      <Progress 
                        value={Math.max(0, Math.min(100, analysis.progress))} 
                        className="h-3 transition-all duration-500"
                        style={{
                          background: 'rgba(0,0,0,0.1)'
                        }}
                      />
                      <div 
                        className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-500 ${statusConfig.progressColor}`}
                        style={{
                          width: `${Math.max(0, Math.min(100, analysis.progress))}%`
                        }}
                      />
                      {analysis.progress > 100 && (
                        <div className="absolute -top-1 -right-1 animate-bounce">
                          <Zap className="w-4 h-4 text-yellow-500" />
                        </div>
                      )}
                    </div>
                    
                    {/* Values and AI Recommendation */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-4">
                        <span className="font-medium">
                          {formatValue(analysis.currentValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}
                        </span>
                        <span className="text-muted-foreground">
                          → {formatValue(goal.goalValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}
                        </span>
                      </div>
                      {analysis.velocity !== 0 && (
                        <Badge variant="outline" className="text-xs px-1 py-0">
                          {analysis.velocity > 0 ? '+' : ''}{formatValue(analysis.velocity, metric?.symbol, metric?.isPercentage, 1)}/day
                        </Badge>
                      )}
                    </div>
                    
                    {/* AI Recommendation */}
                    <div className={`text-xs p-2 rounded-md ${statusConfig.bgColor} border ${statusConfig.borderColor}`}>
                      <div className="flex items-start space-x-1">
                        <Brain className="w-3 h-3 mt-0.5 text-blue-500 flex-shrink-0" />
                        <span className="text-muted-foreground">{analysis.recommendation}</span>
                      </div>
                    </div>
                    
                    {analysis.progress > 100 && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-xs text-green-600 font-medium bg-green-100 p-2 rounded-md"
                      >
                        🎉 Over-achieved by {Math.round(analysis.progress - 100)}%! Exceptional performance!
                      </motion.div>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Metric Selector Dialog - Enhanced */}
      {showMetricSelector && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMetricSelector(false);
          }}
        >
          <div className="bg-white rounded-xl p-6 w-96 max-w-[90vw] shadow-xl">
            <div className="flex items-center space-x-2 mb-4">
              <Brain className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold">Select Metric for AI Goal</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Choose a metric to create an intelligent SMART goal with AI-powered progress tracking:
            </p>
            <Select onValueChange={handleMetricSelected}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a metric..." />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(metrics).map((metricName) => {
                  const metric = metrics[metricName];
                  const currentValue = metric.preferSum ? metric.sum : metric.avg;
                  return (
                    <SelectItem key={metricName} value={metricName}>
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <div className="font-medium">{metricName}</div>
                          <div className="text-xs text-muted-foreground">
                            {metric.marketingTerm && `${metric.marketingTerm} • `}
                            Current: {formatValue(currentValue, metric.symbol, metric.isPercentage, metric.decimalPlaces)}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <div className="flex gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowMetricSelector(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Goal Setting Dialog */}
      {selectedMetric && (
        <GoalSettingDialog
          isOpen={showGoalDialog}
          onClose={() => {
            setShowGoalDialog(false);
            setEditingGoal(null);
          }}
          onGoalCreated={handleGoalCreated}
          metricName={selectedMetric}
          currentValue={editingGoal?.currentValue || (metrics[selectedMetric]?.preferSum 
            ? metrics[selectedMetric].sum 
            : metrics[selectedMetric]?.avg || 0)}
          symbol={metrics[selectedMetric]?.symbol}
          isPercentage={metrics[selectedMetric]?.isPercentage}
          editingGoal={editingGoal}
        />
      )}
    </div>
  );
}