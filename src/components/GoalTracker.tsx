import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { GoalSettingDialog } from './GoalSettingDialog';
import { GoalListDialog } from './GoalListDialog';
import { Target, Plus, CheckCircle, AlertTriangle, Clock, Maximize2, MousePointer } from 'lucide-react';
import { motion } from 'motion/react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ImageWithFallback } from './figma/ImageWithFallback';
import emptyStateImage from 'figma:asset/b6f3f8277088f96e6bfd73a21d372197ae086880.png';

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
  status: 'active' | 'achieved' | 'overdue';
  platforms?: string[]; // 🎯 NEW: Selected platforms for this goal
  manualProgress?: number; // 🎯 NEW: Manual progress override (0-100)
}

interface GoalTrackerProps {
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
  }>;
  chartData?: Array<Record<string, any>>;
  hideButtons?: boolean;
  renderHeader?: (goals: Goal[], onCreateGoal: () => void, isDisabled: boolean) => React.ReactNode;
  decisionsCount?: number;
  tasksCount?: number;
}

export function GoalTracker({ metrics = {}, chartData = [], hideButtons = false, renderHeader, decisionsCount = 0, tasksCount = 0 }: GoalTrackerProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [showMetricSelector, setShowMetricSelector] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showGoalListDialog, setShowGoalListDialog] = useState(false);

  // Load goals from localStorage
  const loadGoals = () => {
    const savedGoals = localStorage.getItem('smartGoals');
    console.log('🎯 [GOAL TRACKER] Loading goals from localStorage:', savedGoals);
    if (savedGoals) {
      try {
        const parsedGoals = JSON.parse(savedGoals).map((goal: any) => ({
          ...goal,
          targetDate: new Date(goal.targetDate),
          createdAt: new Date(goal.createdAt)
        }));
        console.log('🎯 [GOAL TRACKER] Parsed goals:', parsedGoals);
        
        // Filter out goals for metrics that don't exist (unless they're calculated metrics)
        const availableMetricKeys = Object.keys(metrics);
        const hasClicks = availableMetricKeys.some(key => 
          key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
        );
        const hasImpressions = availableMetricKeys.some(key => 
          key.toLowerCase().includes('impression') || key === 'Impressions'
        );
        
        const validGoals = parsedGoals.filter((goal: Goal) => {
          // Allow CTR if we can calculate it
          if (goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr')) {
            return hasClicks && hasImpressions;
          }
          // Allow goals for existing metrics
          return availableMetricKeys.includes(goal.metricName);
        });
        
        if (validGoals.length !== parsedGoals.length) {
          console.log('🎯 [GOAL TRACKER] Filtered out goals for non-existent metrics:', {
            original: parsedGoals.length,
            valid: validGoals.length,
            removed: parsedGoals.filter((goal: Goal) => !validGoals.includes(goal)).map((goal: Goal) => goal.metricName)
          });
          // Save the cleaned goals back to localStorage
          localStorage.setItem('smartGoals', JSON.stringify(validGoals));
        }
        
        setGoals(validGoals);
      } catch (error) {
        console.error('❌ [GOAL TRACKER] Error parsing saved goals:', error);
      }
    } else {
      console.log('🎯 [GOAL TRACKER] No saved goals found');
    }
  };

  // Load goals on mount and clean up invalid CTR goals
  useEffect(() => {
    // First, clean up any invalid CTR goals from localStorage
    const cleanupInvalidGoals = () => {
      const savedGoals = localStorage.getItem('smartGoals');
      if (savedGoals) {
        try {
          const parsedGoals = JSON.parse(savedGoals);
          // Remove any CTR goals that might cause issues
          const cleanedGoals = parsedGoals.filter((goal: any) => {
            if (goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr')) {
              console.log('🧹 [CLEANUP] Removing problematic CTR goal:', goal.metricName);
              return false; // Remove CTR goals for now
            }
            return true;
          });
          
          if (cleanedGoals.length !== parsedGoals.length) {
            console.log('🧹 [CLEANUP] Cleaned up goals, saving to localStorage');
            localStorage.setItem('smartGoals', JSON.stringify(cleanedGoals));
          }
        } catch (error) {
          console.error('❌ [CLEANUP] Error cleaning goals:', error);
        }
      }
    };
    
    cleanupInvalidGoals();
    loadGoals();
  }, []);

  // Reload goals when metrics change
  useEffect(() => {
    if (Object.keys(metrics).length > 0) {
      loadGoals();
    }
  }, [metrics]);

  // Additional effect to ensure CTR goals are only processed when we have the required metrics
  useEffect(() => {
    if (goals.length > 0 && Object.keys(metrics).length > 0) {
      const ctrGoals = goals.filter(goal => 
        goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr')
      );
      
      if (ctrGoals.length > 0) {
        const hasClicks = Object.keys(metrics).some(key => 
          key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
        );
        const hasImpressions = Object.keys(metrics).some(key => 
          key.toLowerCase().includes('impression') || key === 'Impressions'
        );
        
        console.log('🎯 [CTR VALIDATION] CTR Goals Check:', {
          ctrGoalCount: ctrGoals.length,
          hasClicks: hasClicks,
          hasImpressions: hasImpressions,
          availableMetrics: Object.keys(metrics)
        });
        
        if (!hasClicks || !hasImpressions) {
          console.warn('🎯 [CTR VALIDATION] Removing CTR goals - missing required metrics');
          const filteredGoals = goals.filter(goal => 
            !(goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr'))
          );
          if (filteredGoals.length !== goals.length) {
            setGoals(filteredGoals);
            localStorage.setItem('smartGoals', JSON.stringify(filteredGoals));
          }
        }
      }
    }
  }, [goals, metrics]);

  // Debug effect to log when goals or metrics change
  useEffect(() => {
    console.log('🎯 [GOAL TRACKER] State Update:', {
      goalCount: goals.length,
      metricsCount: Object.keys(metrics).length,
      goals: goals.map(g => ({ 
        id: g.id, 
        metric: g.metricName, 
        baseline: g.currentValue, 
        target: g.goalValue 
      })),
      availableMetrics: Object.keys(metrics),
      metricsValues: Object.entries(metrics).reduce((acc, [key, metric]) => {
        acc[key] = {
          preferSum: metric.preferSum,
          sum: metric.sum,
          avg: metric.avg,
          currentValue: metric.preferSum ? metric.sum : metric.avg
        };
        return acc;
      }, {} as Record<string, any>)
    });
  }, [goals, metrics]);

  // Enhanced progress calculation with comprehensive debugging
  const getGoalProgress = (goal: Goal) => {
    // 🎯 PRIORITY: Use manual progress if provided
    if (goal.manualProgress !== undefined && goal.manualProgress !== null) {
      console.log('🎯 [PROGRESS CALC] Using manual progress:', {
        goalId: goal.id,
        metricName: goal.metricName,
        manualProgress: goal.manualProgress
      });
      return { 
        currentValue: goal.currentValue, 
        progress: goal.manualProgress,
        debugInfo: 'Manual progress override' 
      };
    }

    console.log('🎯 [PROGRESS CALC] =================');
    console.log('🎯 [PROGRESS CALC] Starting calculation for goal:', goal.metricName);
    
    // Skip calculation if no metrics are available
    if (!metrics || Object.keys(metrics).length === 0) {
      console.log('🎯 [PROGRESS CALC] ⏳ No metrics available yet, skipping calculation');
      return { currentValue: goal.currentValue, progress: 0, debugInfo: 'No metrics loaded' };
    }
    
    // Handle calculated metrics like CTR
    let metric = metrics[goal.metricName];
    let currentMetricValue = 0;
    
    if (!metric) {
      // Check for calculated metrics
      if (goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr') || goal.metricName.toLowerCase().includes('click-through rate')) {
        // 🎯 PRIORITY 1: Use CTR metric if it exists in the data
        if (metrics['CTR']) {
          metric = metrics['CTR'];
          currentMetricValue = metric.preferSum ? metric.sum : metric.avg;
          
          console.log('✅ [PROGRESS CALC] Using CTR metric from data:', {
            currentValue: currentMetricValue,
            preferSum: metric.preferSum,
            isPercentage: metric.isPercentage
          });
        } else {
          // 🎯 FALLBACK: Calculate CTR from Clicks/Impressions if CTR column doesn't exist
          // Skip CTR calculation if no metrics are available yet
          if (Object.keys(metrics).length === 0) {
            console.log('🎯 [PROGRESS CALC] ⏳ Skipping CTR calculation - no metrics loaded yet');
            return { currentValue: goal.currentValue, progress: 0, debugInfo: 'Metrics not loaded yet' };
          }
          
          // Calculate CTR from Clicks and Impressions
          const clicksMetric = metrics['Clicks'] || metrics['clicks'] || metrics['Link clicks'] || 
                              Object.keys(metrics).find(key => key.toLowerCase().includes('click'));
          const impressionsMetric = metrics['Impressions'] || metrics['impressions'] || 
                                   Object.keys(metrics).find(key => key.toLowerCase().includes('impression'));
          
          console.log('🎯 [PROGRESS CALC] CTR Calculation Debug:', {
            availableMetrics: Object.keys(metrics),
            clicksMetric: clicksMetric,
            impressionsMetric: impressionsMetric,
            clicksMetricExists: !!metrics[clicksMetric],
            impressionsMetricExists: !!metrics[impressionsMetric],
            clicksData: clicksMetric ? metrics[clicksMetric] : 'not found',
            impressionsData: impressionsMetric ? metrics[impressionsMetric] : 'not found'
          });
          
          if (clicksMetric && impressionsMetric && metrics[clicksMetric] && metrics[impressionsMetric]) {
            // 🎯 CRITICAL: Use AVG not SUM for CTR calculation to get proper percentage
            const clicks = metrics[clicksMetric].avg || 0;
            const impressions = metrics[impressionsMetric].avg || 0;
            
            console.log('🎯 [PROGRESS CALC] CTR Values Debug:', {
              clicks: clicks,
              impressions: impressions,
              clicksRaw: metrics[clicksMetric].avg,
              impressionsRaw: metrics[impressionsMetric].avg,
              clicksType: typeof clicks,
              impressionsType: typeof impressions
            });
            
            if (impressions > 0 && clicks >= 0) {
              // 🎯 CRITICAL: Don't multiply by 100 - we store CTR as decimal (0.009 = 0.9%)
              currentMetricValue = clicks / impressions;
              console.log('🎯 [PROGRESS CALC] ✅ Calculated CTR:', {
                clicks: clicks,
                impressions: impressions,
                ctr: currentMetricValue,
                clicksMetric: clicksMetric,
                impressionsMetric: impressionsMetric
              });
              
              // Create a virtual metric for CTR
              metric = {
                sum: currentMetricValue,
                avg: currentMetricValue,
                min: currentMetricValue,
                max: currentMetricValue,
                count: 1,
                preferSum: false,
                isPercentage: true,
                dataType: 'percentage',
                symbol: '%',
                decimalPlaces: 2
              };
            } else {
              console.warn(`❌ [PROGRESS CALC] Cannot calculate CTR - impressions: ${impressions}, clicks: ${clicks}`);
              return { currentValue: goal.currentValue, progress: 0, debugInfo: `Cannot calculate CTR - impressions: ${impressions}, clicks: ${clicks}` };
            }
          } else {
            console.warn(`❌ [PROGRESS CALC] Cannot calculate CTR - missing required metrics`, {
              clicksMetric: clicksMetric,
              impressionsMetric: impressionsMetric,
              hasClicksData: !!(clicksMetric && metrics[clicksMetric]),
              hasImpressionsData: !!(impressionsMetric && metrics[impressionsMetric]),
              availableMetrics: Object.keys(metrics)
            });
            return { currentValue: goal.currentValue, progress: 0, debugInfo: 'Cannot calculate CTR - missing required metrics' };
          }
        }
      } else {
        console.warn(`❌ [PROGRESS CALC] No metric found for goal: ${goal.metricName}`);
        console.warn(`❌ [PROGRESS CALC] Available metrics:`, Object.keys(metrics));
        return { currentValue: goal.currentValue, progress: 0, debugInfo: 'No metric found' };
      }
    } else {
      // Get current metric value (from uploaded data)
      currentMetricValue = metric.preferSum ? metric.sum : metric.avg;
    }

    console.log('✅ [PROGRESS CALC] Metric found:', {
      metricName: goal.metricName,
      metric: {
        sum: metric.sum,
        avg: metric.avg,
        preferSum: metric.preferSum,
        count: metric.count,
        isPercentage: metric.isPercentage,
        symbol: metric.symbol
      }
    });
    
    // Progress calculation variables
    const baseline = goal.currentValue;  // Value when goal was created (starting point)
    const target = goal.goalValue;       // Target value to reach
    const current = currentMetricValue;  // Current value from uploaded data
    
    console.log('🎯 [PROGRESS CALC] Raw Values:', {
      metricName: goal.metricName,
      baseline: baseline,
      current: current,
      target: target,
      goalCreatedAt: goal.createdAt,
      metricPreference: metric.preferSum ? 'sum' : 'avg'
    });

    let progress = 0;
    let debugInfo = '';
    
    // Check for invalid values
    if (typeof baseline !== 'number' || typeof target !== 'number' || typeof current !== 'number') {
      console.error('❌ [PROGRESS CALC] Invalid number types:', {
        baseline: { value: baseline, type: typeof baseline },
        target: { value: target, type: typeof target },
        current: { value: current, type: typeof current }
      });
      debugInfo = 'Invalid number types';
      return { currentValue: current, progress: 0, debugInfo };
    }

    if (isNaN(baseline) || isNaN(target) || isNaN(current)) {
      console.error('❌ [PROGRESS CALC] NaN values detected:', {
        baseline: { value: baseline, isNaN: isNaN(baseline) },
        target: { value: target, isNaN: isNaN(target) },
        current: { value: current, isNaN: isNaN(current) }
      });
      debugInfo = 'NaN values detected';
      return { currentValue: current, progress: 0, debugInfo };
    }

    // Handle edge case where target equals baseline
    if (Math.abs(target - baseline) < 0.001) {
      progress = current >= target ? 100 : 0;
      debugInfo = 'Target equals baseline';
      console.log('🎯 [PROGRESS CALC] Edge case - target equals baseline:', {
        progress,
        currentReachedTarget: current >= target
      });
    } else {
      // Normal progress calculation: (current - baseline) / (target - baseline) * 100
      const totalDistance = target - baseline;
      const currentDistance = current - baseline;
      
      console.log('🎯 [PROGRESS CALC] Distance Calculation:', {
        totalDistance: totalDistance,
        currentDistance: currentDistance,
        direction: totalDistance > 0 ? 'increasing' : 'decreasing'
      });
      
      if (totalDistance !== 0) {
        progress = (currentDistance / totalDistance) * 100;
        debugInfo = `Formula: (${current} - ${baseline}) / (${target} - ${baseline}) * 100`;
      } else {
        progress = 0;
        debugInfo = 'Total distance is zero';
      }
      
      console.log('🎯 [PROGRESS CALC] Raw Progress Calculation:', {
        rawProgress: progress,
        formula: `(${current} - ${baseline}) / (${target} - ${baseline}) * 100`,
        result: progress
      });
    }
    
    // Ensure progress is at least 0 (but allow over 100% for overachievement)
    const clampedProgress = Math.max(0, progress);
    
    // Handle invalid calculations
    if (!isFinite(progress) || isNaN(progress)) {
      console.error('❌ [PROGRESS CALC] Invalid progress calculation:', {
        progress: progress,
        isFinite: isFinite(progress),
        isNaN: isNaN(progress)
      });
      debugInfo = 'Invalid calculation result';
      return { currentValue: current, progress: 0, debugInfo };
    }
    
    console.log('🎯 [PROGRESS CALC] ✅ FINAL RESULT:', {
      metricName: goal.metricName,
      baseline: baseline,
      current: current,
      target: target,
      rawProgress: progress,
      clampedProgress: clampedProgress,
      displayProgress: `${clampedProgress.toFixed(1)}%`,
      debugInfo: debugInfo,
      isAchieved: clampedProgress >= 100,
      direction: target > baseline ? 'increase' : 'decrease'
    });
    console.log('🎯 [PROGRESS CALC] =================');
    
    return { 
      currentValue: current, 
      progress: clampedProgress,
      debugInfo: debugInfo 
    };
  };

  // Update goal status based on current date and progress
  const updateGoalStatus = (goal: Goal, progress: number): Goal['status'] => {
    // 🎯 FIX: If goal was manually marked as achieved, preserve that status
    // This prevents automatic recalculation from overriding manual completion
    if (goal.status === 'achieved') {
      return 'achieved';
    }
    
    // Auto-calculate status for non-manually-completed goals
    if (progress >= 100) return 'achieved';
    if (new Date() > goal.targetDate) return 'overdue';
    return 'active';
  };

  const formatValue = (value: number, symbol?: string, isPercentage?: boolean, decimalPlaces = 2) => {
    if (isNaN(value) || !isFinite(value)) return '—';
    
    // 🎯 ELITE MARKETING INTELLIGENCE - Use same logic as KPI Cards for consistency
    // Handle percentage formatting with intelligent decimal vs percentage detection
    if (isPercentage || symbol === '%') {
      // 🎯 CRITICAL FIX: If value is in decimal format (0.05), multiply by 100 to get 5.00%
      const displayValue = value <= 1 ? value * 100 : value;
      return `${displayValue.toFixed(2)}%`;
    }
    
    if (symbol === '$') {
      return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    
    // For non-percentage symbols
    const displaySymbol = symbol || '';
    
    if (value >= 1000000) {
      return `${displaySymbol}${(value / 1000000).toFixed(2)}M`;
    }
    if (value >= 1000) {
      return `${displaySymbol}${(value / 1000).toFixed(2)}K`;
    }
    return `${displaySymbol}${value.toFixed(decimalPlaces)}`;
  };

  const getDaysUntilTarget = (targetDate: Date) => {
    const now = new Date();
    const diffTime = targetDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Get color for days remaining based on urgency
  const getDaysColor = (daysUntil: number) => {
    if (daysUntil < 0) {
      // Overdue - bright red, very bold
      return 'text-red-600 font-bold';
    } else if (daysUntil === 0) {
      // Due today - bright amber, very bold
      return 'text-amber-500 font-bold';
    } else if (daysUntil <= 2) {
      // 1-2 days - orange-red, bold
      return 'text-orange-600 font-bold';
    } else if (daysUntil <= 5) {
      // 3-5 days - orange, bold
      return 'text-orange-500 font-semibold';
    } else if (daysUntil <= 7) {
      // 6-7 days - yellow, medium bold
      return 'text-yellow-500 font-semibold';
    } else if (daysUntil <= 10) {
      // 8-10 days - yellow-green, medium
      return 'text-yellow-600 font-medium';
    } else if (daysUntil <= 14) {
      // 11-14 days - lime green, medium
      return 'text-lime-600 font-medium';
    } else if (daysUntil <= 21) {
      // 15-21 days - green, normal
      return 'text-green-600 font-medium';
    } else if (daysUntil <= 30) {
      // 22-30 days - teal/emerald, normal
      return 'text-emerald-600';
    } else {
      // 31+ days - calm blue, normal
      return 'text-blue-600';
    }
  };

  const getStatusIcon = (status: Goal['status']) => {
    switch (status) {
      case 'achieved':
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      case 'overdue':
        return <AlertTriangle className="w-3 h-3 text-red-500" />;
      default:
        return <Clock className="w-3 h-3 text-blue-500" />;
    }
  };

  const handleCreateGoal = () => {
    setEditingGoal(null);
    const metricKeys = Object.keys(metrics);
    
    // Add calculated metrics if possible
    const availableMetrics = [...metricKeys];
    
    // Check if we can calculate CTR
    const hasClicks = metricKeys.some(key => 
      key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
    );
    const hasImpressions = metricKeys.some(key => 
      key.toLowerCase().includes('impression') || key === 'Impressions'
    );
    
    if (hasClicks && hasImpressions && !availableMetrics.includes('CTR')) {
      availableMetrics.push('CTR');
    }
    
    // 🎯 CRITICAL: Filter out metrics that already have goals (prevent duplicates)
    const existingGoalMetrics = goals.map(g => g.metricName);
    const metricsWithoutGoals = availableMetrics.filter(metric => !existingGoalMetrics.includes(metric));
    
    console.log('🎯 [CREATE GOAL] Available metrics (including calculated):', availableMetrics);
    console.log('🎯 [CREATE GOAL] Existing goal metrics:', existingGoalMetrics);
    console.log('🎯 [CREATE GOAL] Metrics without goals:', metricsWithoutGoals);
    
    if (metricsWithoutGoals.length > 0) {
      if (metricsWithoutGoals.length === 1) {
        setSelectedMetric(metricsWithoutGoals[0]);
        setShowGoalDialog(true);
      } else {
        setShowMetricSelector(true);
      }
    } else if (availableMetrics.length > 0) {
      // All metrics already have goals
      alert('All available metrics already have goals! Edit an existing goal or delete one to create a new goal.');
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
    console.log('🎯 [EDIT GOAL] Editing goal:', goal);
    setEditingGoal(goal);
    setSelectedMetric(goal.metricName);
    setShowGoalDialog(true);
  };

  // Calculate goal statistics (after all helper functions are defined)
  const goalsInProgress = React.useMemo(() => {
    return goals.filter(goal => {
      const progressResult = getGoalProgress(goal);
      const status = updateGoalStatus(goal, progressResult.progress);
      return status === 'active';
    }).length;
  }, [goals, metrics, chartData]);

  const goalsCompleted = React.useMemo(() => {
    return goals.filter(goal => {
      const progressResult = getGoalProgress(goal);
      const status = updateGoalStatus(goal, progressResult.progress);
      return status === 'achieved';
    }).length;
  }, [goals, metrics, chartData]);

  return (
    <div className="space-y-3">
      {/* Render header if provided */}
      {renderHeader && renderHeader(goals, handleCreateGoal, Object.keys(metrics).length === 0)}
      
      {/* Action Buttons */}
      {!hideButtons && !renderHeader && (
        <div className="flex items-center justify-end gap-2 mb-4">
          <GoalListDialog
            trigger={
              <Button className="bg-purple-600 hover:bg-purple-700 text-white transition-all" size="sm">
                <Maximize2 className="w-4 h-4 mr-2" />
                View All
                {goals.length > 0 && (
                  <Badge className="ml-2 bg-purple-800 text-white hover:bg-purple-900">
                    {goals.length}
                  </Badge>
                )}
              </Button>
            }
            metrics={metrics}
            chartData={chartData}
          />
          <Button 
            size="sm" 
            onClick={handleCreateGoal}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-md hover:shadow-lg transition-all"
            disabled={Object.keys(metrics).length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Goal
          </Button>
        </div>
      )}
      
      {/* Goals List wrapped in white card if renderHeader is provided */}
      {renderHeader ? (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          {/* Mini Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="p-4 border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-white hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">Goals In Progress</p>
                    <p className="text-3xl font-bold text-blue-600">{goalsInProgress}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Target className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-4 border-2 border-green-100 bg-gradient-to-br from-green-50 to-white hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">Completed</p>
                    <p className="text-3xl font-bold text-green-600">{goalsCompleted}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-4 border-2 border-purple-100 bg-gradient-to-br from-purple-50 to-white hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">Decisions Made</p>
                    <p className="text-3xl font-bold text-purple-600">{decisionsCount}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="p-4 border-2 border-amber-100 bg-gradient-to-br from-amber-50 to-white hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">Tasks Completed</p>
                    <p className="text-3xl font-bold text-amber-600">{tasksCount}</p>
                  </div>
                  <div className="p-3 bg-amber-100 rounded-full">
                    <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          <div className="space-y-2">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center py-12"
              >
                <ImageWithFallback
                  src={emptyStateImage} 
                  alt="Start Your Journey"
                  className="w-24 h-24 mx-auto mb-6"
                />
                <h3 className="text-3xl font-light tracking-tight mb-3">Start Your Journey</h3>
                <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                  Create your first SMART goal to begin tracking marketing performance with precision and clarity
                </p>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    onClick={handleCreateGoal}
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-12 h-14 text-base font-medium rounded-xl"
                    disabled={Object.keys(metrics).length === 0}
                  >
                    <Plus className="w-5 h-5 mr-3" />
                    Create Your First Goal
                  </Button>
                </motion.div>
                {Object.keys(metrics).length === 0 && (
                  <p className="text-sm text-muted-foreground mt-6">
                    Upload CSV data to unlock goal creation
                  </p>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {goals.filter(goal => {
                  // Filter out CTR goals if we can't calculate them
                  if ((goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr'))) {
                    const hasClicks = Object.keys(metrics).some(key => 
                      key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
                    );
                    const hasImpressions = Object.keys(metrics).some(key => 
                      key.toLowerCase().includes('impression') || key === 'Impressions'
                    );
                    return hasClicks && hasImpressions;
                  }
                  // Filter out goals for metrics that don't exist
                  return metrics[goal.metricName] !== undefined;
                }).map((goal) => {
                  // Skip rendering goals if metrics aren't loaded yet
                  if (!metrics || Object.keys(metrics).length === 0) {
                    return null;
                  }
                  
                  const progressResult = getGoalProgress(goal);
                  const { currentValue, progress } = progressResult;
                  const updatedStatus = updateGoalStatus(goal, progress);
                  const daysUntil = getDaysUntilTarget(goal.targetDate);
                  const metric = metrics[goal.metricName];

                  // Don't render CTR goals if we can't calculate CTR
                  if ((goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr')) && !metric) {
                    return null;
                  }

                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card 
                        className="p-8 border-2 hover:shadow-md hover:border-primary/40 transition-all duration-200 cursor-pointer bg-gradient-to-br from-white to-muted/20"
                        onClick={() => handleEditGoal(goal)}
                      >
                        {/* Header with Icon and Days */}
                        <div className="flex items-center justify-between mb-6">
                          <div className={`p-3 rounded-lg ${
                            updatedStatus === 'achieved' 
                              ? 'bg-green-500/10' 
                              : updatedStatus === 'overdue'
                              ? 'bg-red-500/10'
                              : 'bg-primary/10'
                          }`}>
                            {updatedStatus === 'achieved' ? (
                              <CheckCircle className="h-6 w-6 text-green-500" />
                            ) : updatedStatus === 'overdue' ? (
                              <AlertTriangle className="h-6 w-6 text-red-500" />
                            ) : (
                              <Target className="h-6 w-6 text-primary" />
                            )}
                          </div>
                          {updatedStatus !== 'achieved' && (
                            <div className="flex items-center space-x-2">
                              <Clock className="h-5 w-5 text-muted-foreground" />
                              <span className={`text-lg ${getDaysColor(daysUntil)}`}>
                                {daysUntil > 0 ? `${daysUntil}d` 
                                : daysUntil === 0 ? 'Due today' 
                                : `${Math.abs(daysUntil)}d overdue`}
                              </span>
                            </div>
                          )}
                          {updatedStatus === 'achieved' && (
                            <span className="text-lg text-green-500 font-bold">
                              ✓ Completed
                            </span>
                          )}
                        </div>
                        
                        {/* Metric Value and Label */}
                        <div className="mb-6">
                          <div className="text-4xl font-bold mb-2">
                            {formatValue(goal.goalValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}
                          </div>
                          <div className="text-lg text-foreground font-semibold mb-2">{goal.metricName}</div>
                          <div className="text-base text-muted-foreground">
                            {updatedStatus === 'achieved' ? '' : 
                             updatedStatus === 'overdue' ? '⚠️ Overdue' : 
                             `${progress.toFixed(0)}% complete`}
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-2">
                          <div className="h-3 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                updatedStatus === 'achieved' 
                                  ? 'bg-green-500' 
                                  : updatedStatus === 'overdue'
                                  ? 'bg-red-500'
                                  : 'bg-gradient-to-r from-primary to-secondary'
                              }`}
                              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                            ></div>
                          </div>
                          <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
                            <span>Current: {formatValue(currentValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}</span>
                            <span>Target: {formatValue(goal.goalValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}</span>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {goals.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center py-12"
            >
              <ImageWithFallback
                src={emptyStateImage} 
                alt="Start Your Journey"
                className="w-24 h-24 mx-auto mb-6"
              />
              <h3 className="text-3xl font-light tracking-tight mb-3">Start Your Journey</h3>
              <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                Create your first SMART goal to begin tracking marketing performance with precision and clarity
              </p>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={handleCreateGoal}
                  size="lg"
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-lg hover:shadow-xl transition-all duration-300 px-12 h-14 text-base font-medium rounded-xl"
                  disabled={Object.keys(metrics).length === 0}
                >
                  <Plus className="w-5 h-5 mr-3" />
                  Create Your First Goal
                </Button>
              </motion.div>
              {Object.keys(metrics).length === 0 && (
                <p className="text-sm text-muted-foreground mt-6">
                  Upload CSV data to unlock goal creation
                </p>
              )}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {goals.filter(goal => {
                // Filter out CTR goals if we can't calculate them
                if ((goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr'))) {
                  const hasClicks = Object.keys(metrics).some(key => 
                    key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
                  );
                  const hasImpressions = Object.keys(metrics).some(key => 
                    key.toLowerCase().includes('impression') || key === 'Impressions'
                  );
                  return hasClicks && hasImpressions;
                }
                // Filter out goals for metrics that don't exist
                return metrics[goal.metricName] !== undefined;
              }).map((goal) => {
                // Skip rendering goals if metrics aren't loaded yet
                if (!metrics || Object.keys(metrics).length === 0) {
                  return null;
                }
                
                const progressResult = getGoalProgress(goal);
                const { currentValue, progress } = progressResult;
                const updatedStatus = updateGoalStatus(goal, progress);
                const daysUntil = getDaysUntilTarget(goal.targetDate);
                const metric = metrics[goal.metricName];

                // Don't render CTR goals if we can't calculate CTR
                if ((goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr')) && !metric) {
                  return null;
                }

                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card 
                      className="p-8 border-2 hover:shadow-md hover:border-primary/40 transition-all duration-200 cursor-pointer bg-gradient-to-br from-white to-muted/20"
                      onClick={() => handleEditGoal(goal)}
                    >
                      {/* Header with Icon and Days */}
                      <div className="flex items-center justify-between mb-6">
                        <div className={`p-3 rounded-lg ${
                          updatedStatus === 'achieved' 
                            ? 'bg-green-500/10' 
                            : updatedStatus === 'overdue'
                            ? 'bg-red-500/10'
                            : 'bg-primary/10'
                        }`}>
                          {updatedStatus === 'achieved' ? (
                            <CheckCircle className="h-6 w-6 text-green-500" />
                          ) : updatedStatus === 'overdue' ? (
                            <AlertTriangle className="h-6 w-6 text-red-500" />
                          ) : (
                            <Target className="h-6 w-6 text-primary" />
                          )}
                        </div>
                        {updatedStatus !== 'achieved' && (
                          <div className="flex items-center space-x-2">
                            <Clock className="h-5 w-5 text-muted-foreground" />
                            <span className={`text-lg ${getDaysColor(daysUntil)}`}>
                              {daysUntil > 0 ? `${daysUntil}d` 
                              : daysUntil === 0 ? 'Due today' 
                              : `${Math.abs(daysUntil)}d overdue`}
                            </span>
                          </div>
                        )}
                        {updatedStatus === 'achieved' && (
                          <span className="text-lg text-green-500 font-bold">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      
                      {/* Metric Value and Label */}
                      <div className="mb-6">
                        <div className="text-4xl font-bold mb-2">
                          {formatValue(goal.goalValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}
                        </div>
                        <div className="text-lg text-foreground font-semibold mb-2">{goal.metricName}</div>
                        <div className="text-base text-muted-foreground">
                          {updatedStatus === 'achieved' ? '' : 
                           updatedStatus === 'overdue' ? '⚠️ Overdue' : 
                           `${progress.toFixed(0)}% complete`}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${
                              updatedStatus === 'achieved' 
                                ? 'bg-green-500' 
                                : updatedStatus === 'overdue'
                                ? 'bg-red-500'
                                : 'bg-gradient-to-r from-primary to-secondary'
                            }`}
                            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                          ></div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
                          <span>Current: {formatValue(currentValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}</span>
                          <span>Target: {formatValue(goal.goalValue, metric?.symbol, metric?.isPercentage, metric?.decimalPlaces)}</span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Metric Selector Dialog */}
      {showMetricSelector && (() => {
        // 🎯 CRITICAL: Only show metrics that don't already have goals
        const existingGoalMetrics = goals.map(g => g.metricName);
        const availableMetricsForSelection = Object.keys(metrics).filter(metric => 
          !existingGoalMetrics.includes(metric)
        );
        
        // Add CTR if we can calculate it and it doesn't have a goal yet
        const hasClicks = Object.keys(metrics).some(key => 
          key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
        );
        const hasImpressions = Object.keys(metrics).some(key => 
          key.toLowerCase().includes('impression') || key === 'Impressions'
        );
        
        // 🎯 CRITICAL FIX: Only add CTR if it's not already in the list (prevent duplicates)
        if (hasClicks && hasImpressions && 
            !existingGoalMetrics.includes('CTR') && 
            !availableMetricsForSelection.includes('CTR')) {
          availableMetricsForSelection.push('CTR');
        }
        
        return (
          <div 
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowMetricSelector(false);
            }}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl p-8 w-[600px] max-w-[90vw] shadow-2xl"
            >
              {/* Header */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                  Select Metric for Your Goal
                </h2>
                <p className="text-sm text-slate-500">
                  What do you want to improve?
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {availableMetricsForSelection.map((metricName) => {
                  let displayValue = '';
                  let isAvailable = true;
                  
                  if (metricName === 'CTR') {
                    // 🎯 PRIORITY 1: Use CTR metric if it exists in the data
                    if (metrics['CTR']) {
                      const metric = metrics['CTR'];
                      const currentValue = metric.preferSum ? metric.sum : metric.avg;
                      displayValue = formatValue(currentValue, metric.symbol, metric.isPercentage, metric.decimalPlaces);
                    } else {
                      // 🎯 FALLBACK: Calculate CTR from Clicks/Impressions if CTR column doesn't exist
                      const clicksMetric = Object.keys(metrics).find(key => 
                        key.toLowerCase().includes('click') || key === 'Clicks' || key === 'Link clicks'
                      );
                      const impressionsMetric = Object.keys(metrics).find(key => 
                        key.toLowerCase().includes('impression') || key === 'Impressions'
                      );
                      
                      let ctrValue = 0;
                      if (clicksMetric && impressionsMetric && metrics[clicksMetric] && metrics[impressionsMetric]) {
                        const clicks = metrics[clicksMetric].avg || 0;
                        const impressions = metrics[impressionsMetric].avg || 0;
                        
                        if (impressions > 0) {
                          ctrValue = clicks / impressions;
                        }
                      }
                      displayValue = formatValue(ctrValue, '%', true, 2);
                    }
                  } else {
                    const metric = metrics[metricName];
                    if (metric) {
                      const currentValue = metric.preferSum ? metric.sum : metric.avg;
                      displayValue = formatValue(currentValue, metric.symbol, metric.isPercentage, metric.decimalPlaces);
                    } else {
                      isAvailable = false;
                      displayValue = 'N/A';
                    }
                  }
                  
                  return (
                    <motion.button
                      key={metricName}
                      onClick={() => {
                        if (isAvailable) {
                          handleMetricSelected(metricName);
                        }
                      }}
                      disabled={!isAvailable}
                      whileHover={isAvailable ? { scale: 1.02, y: -2 } : {}}
                      whileTap={isAvailable ? { scale: 0.98 } : {}}
                      className={`
                        relative p-4 rounded-xl text-left transition-all duration-200
                        ${isAvailable 
                          ? 'bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border-2 border-slate-200 cursor-pointer group' 
                          : 'bg-slate-50/50 border-2 border-slate-100 cursor-not-allowed opacity-50'
                        }
                      `}
                    >
                      {/* Selection glow effect on hover */}
                      {isAvailable && (
                        <div className="absolute inset-0 rounded-xl bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors duration-200" />
                      )}
                      
                      <div className="relative">
                        <div className="text-xs font-medium text-slate-600 mb-1 uppercase tracking-wide">
                          {metricName}
                        </div>
                        <div className="text-lg font-semibold text-slate-900">
                          {displayValue}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center">
                <Button 
                  variant="outline" 
                  onClick={() => setShowMetricSelector(false)}
                  className="px-6"
                >
                  Back
                </Button>
                <Button 
                  onClick={() => setShowMetricSelector(false)}
                  className="px-6 bg-[#3B82F6] hover:bg-[#2563EB]"
                  disabled
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* Goal Setting Dialog */}
      {showGoalDialog && (
        <GoalSettingDialog
          isOpen={showGoalDialog}
          onClose={() => setShowGoalDialog(false)}
          metricName={selectedMetric}
          metrics={metrics}
          chartData={chartData}
          onGoalCreated={handleGoalCreated}
          editingGoal={editingGoal}
        />
      )}
    </div>
  );
}