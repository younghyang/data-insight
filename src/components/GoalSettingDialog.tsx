import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { CalendarIcon, Target, TrendingUp, Brain, CheckCircle, Rocket, Zap, Plus } from 'lucide-react';
// Simple date formatter to replace date-fns
const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};
import { motion } from 'motion/react';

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
  manualProgress?: number; // 🎯 NEW: Manual progress override (raw value, not percentage)
}

interface GoalSettingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  metricName: string;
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
  onGoalCreated?: () => void;
  editingGoal?: Goal | null;
}

export function GoalSettingDialog({ 
  isOpen, 
  onClose, 
  metricName,
  metrics = {},
  chartData = [],
  onGoalCreated,
  editingGoal = null
}: GoalSettingDialogProps) {
  const [goalValue, setGoalValue] = useState('');
  const [targetDate, setTargetDate] = useState<Date>();
  const [strategy, setStrategy] = useState('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedIncreasePercent, setSelectedIncreasePercent] = useState<number | null>(null);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]); // 🎯 NEW: Platform selection
  const [manualProgress, setManualProgress] = useState<string>(''); // 🎯 NEW: Manual progress input
  const [markAsComplete, setMarkAsComplete] = useState(false); // 🎯 NEW: Mark as complete checkbox
  
  // Manual SMART criteria toggle state
  const [manualCriteria, setManualCriteria] = useState({
    isSpecific: false,
    isMeasurable: false,
    isAttainable: false,
    isRelevant: false,
    isTimeBound: false
  });

  // Editable SMART criteria descriptions
  const [smartDescriptions, setSmartDescriptions] = useState({
    specificTrue: 'Contains action verbs & concrete plans',
    specificFalse: 'Add specific strategies & actions',
    measurableTrue: 'Valid business metric detected',
    measurableFalse: 'Needs valid numeric goal',
    attainableTrue: 'Realistic improvement target',
    attainableFalse: 'Goal may be too ambitious',
    relevantTrue: 'Business-critical metric identified',
    relevantFalse: 'Connect to business outcomes',
    timeBoundTrue: 'Appropriate timeframe set',
    timeBoundFalse: 'Set realistic target date'
  });

  // Calculate current value, symbol, and isPercentage from metrics
  const getCurrentMetricData = () => {
    if (!metrics || Object.keys(metrics).length === 0) {
      return { currentValue: 0, symbol: '', isPercentage: false };
    }

    let metric = metrics[metricName];
    
    // Handle calculated metrics like CTR
    if (!metric && (metricName === 'CTR' || metricName.toLowerCase().includes('ctr'))) {
      // 🎯 PRIORITY 1: Use CTR metric if it exists in the data
      if (metrics['CTR']) {
        metric = metrics['CTR'];
        const currentValue = metric.preferSum ? metric.sum : metric.avg;
        return { currentValue, symbol: metric.symbol || '%', isPercentage: metric.isPercentage || true };
      }
      
      // 🎯 FALLBACK: Calculate CTR from Clicks and Impressions if CTR column doesn't exist
      const clicksMetric = metrics['Clicks'] || metrics['clicks'] || metrics['Link clicks'] || 
                          Object.keys(metrics).find(key => key.toLowerCase().includes('click'));
      const impressionsMetric = metrics['Impressions'] || metrics['impressions'] || 
                               Object.keys(metrics).find(key => key.toLowerCase().includes('impression'));
      
      if (clicksMetric && impressionsMetric && metrics[clicksMetric] && metrics[impressionsMetric]) {
        // 🎯 CRITICAL: Use AVG not SUM for CTR calculation to get proper percentage
        const clicks = metrics[clicksMetric].avg || 0;
        const impressions = metrics[impressionsMetric].avg || 0;
        
        if (impressions > 0) {
          // 🎯 CRITICAL: Don't multiply by 100 - formatValue will do it for us
          const ctrValue = clicks / impressions;
          return { currentValue: ctrValue, symbol: '%', isPercentage: true };
        }
      }
      return { currentValue: 0, symbol: '%', isPercentage: true };
    }
    
    if (!metric) {
      return { currentValue: 0, symbol: '', isPercentage: false };
    }
    
    const currentValue = metric.preferSum ? metric.sum : metric.avg;
    return {
      currentValue: typeof currentValue === 'number' ? currentValue : 0,
      symbol: metric.symbol || '',
      isPercentage: metric.isPercentage || false
    };
  };

  const { currentValue, symbol, isPercentage } = getCurrentMetricData();

  // Populate form when editing
  React.useEffect(() => {
    if (editingGoal) {
      setGoalValue(editingGoal.goalValue.toString());
      setTargetDate(editingGoal.targetDate);
      setStrategy(editingGoal.strategy);
      setSelectedPlatforms(editingGoal.platforms || []);
      setManualProgress(editingGoal.manualProgress ? editingGoal.manualProgress.toString() : '');
      setMarkAsComplete(editingGoal.status === 'achieved'); // 🎯 FIX: Initialize mark as complete from goal status
    } else {
      // Clear form when not editing
      setGoalValue('');
      setTargetDate(undefined);
      setStrategy('');
      setSelectedPlatforms([]);
      setManualProgress('');
      setMarkAsComplete(false); // 🎯 FIX: Reset mark as complete when creating new goal
    }
  }, [editingGoal, isOpen]);

  // 📊 Calculate improvement percentage with elite intelligence
  const improvementPercent = (() => {
    if (!goalValue || isNaN(Number(goalValue))) return '0';
    
    const goalNum = Number(goalValue);
    
    // Handle zero or very small current values
    if (currentValue === 0) {
      return goalNum > 0 ? '∞' : '0';
    }
    
    // 🎯 CRITICAL FIX: Different calculation logic for percentage metrics vs. absolute metrics
    const isPercentageMetric = isPercentage || symbol === '%' || 
                               metricName.toLowerCase().includes('rate') ||
                               metricName.toLowerCase().includes('ctr') ||
                               metricName.toLowerCase().includes('cvr') ||
                               metricName.toLowerCase().includes('conversion rate');
    
    if (isPercentageMetric) {
      // 🔧 CRITICAL FIX: Normalize current value if stored as decimal (e.g., 0.05 -> 5)
      // When displaying, we show: currentValue <= 1 ? currentValue * 100 : currentValue
      // So for calculation, we need to convert back to percentage form
      const normalizedCurrent = currentValue <= 1 ? currentValue * 100 : currentValue;
      
      // 🎯 PRECISION FIX: Round to 2 decimal places to match display
      // This prevents showing "-0.003%" when current is 5.00% and target is 5
      const roundedCurrent = Math.round(normalizedCurrent * 100) / 100;
      
      // For percentage metrics (CTR, CVR, etc.), show % change
      // Example: 5% → 6% = +1% increase
      const percentageChange = goalNum - roundedCurrent;
      
      // If the change is effectively zero (within rounding error), show 0%
      if (Math.abs(percentageChange) < 0.01) {
        return percentageChange === 0 ? '0.00%' : `${percentageChange.toFixed(2)}%`;
      }
      
      // Show as percentage with % symbol
      return percentageChange > 0 ? `${percentageChange.toFixed(2)}%` : `${percentageChange.toFixed(2)}%`;
    } else {
      // For absolute metrics (clicks, impressions, revenue), show RELATIVE percentage change
      // Example: 1000 clicks → 1500 clicks = +50% increase
      
      // For very small current values (less than 0.01), show absolute difference instead
      if (Math.abs(currentValue) < 0.01) {
        const absoluteDiff = Math.abs(goalNum - currentValue);
        return absoluteDiff > 0 ? `+${absoluteDiff.toFixed(2)}` : '0';
      }
      
      // Standard percentage calculation for absolute metrics
      const percentChange = ((goalNum - currentValue) / Math.abs(currentValue)) * 100;
      
      // Cap extremely large percentages for display purposes
      if (Math.abs(percentChange) > 9999) {
        return percentChange > 0 ? '9999+%' : '-9999+%';
      }
      
      return percentChange > 0 ? `+${percentChange.toFixed(1)}%` : `${percentChange.toFixed(1)}%`;
    }
  })();

  // 🎯 ELITE SMART RECOGNITION SYSTEM - Highly Intelligent Analysis
  const analyzeSmartCriteria = () => {
    const goalNum = Number(goalValue);
    const strategyText = strategy.replace(/<[^>]*>/g, '').trim(); // Strip HTML tags
    
    // 🧠 S - SPECIFIC: More superficial - just check if strategy has ANY text with action words
    const isSpecific = (() => {
      if (!strategyText) return false;
      
      // Simplified: Just needs some text with common action/marketing words
      const actionWords = ['increase', 'decrease', 'improve', 'optimize', 'target', 'focus', 'launch', 'test', 'campaign', 'budget', 'ad', 'creative', 'by', 'through', 'using', 'with'];
      const hasActionWord = actionWords.some(word => strategyText.toLowerCase().includes(word));
      const hasMinimumText = strategyText.length >= 15; // Just 15 characters
      
      return hasActionWord || hasMinimumText; // Either has action words OR has some text
    })();

    // 🎯 M - MEASURABLE: Auto-check when goal value is entered
    const isMeasurable = (() => {
      // Simply: if you entered a goal number, it's measurable!
      return goalValue && !isNaN(goalNum) && goalNum > 0;
    })();

    // 🚀 A - ATTAINABLE: More lenient - auto-check for reasonable improvements
    const isAttainable = (() => {
      if (!goalValue || isNaN(goalNum) || goalNum <= 0) return false;
      
      // 🎯 Use the same logic for percentage metrics vs absolute metrics
      const isPercentageMetric = isPercentage || symbol === '%' || 
                                 metricName.toLowerCase().includes('rate') ||
                                 metricName.toLowerCase().includes('ctr') ||
                                 metricName.toLowerCase().includes('cvr');
      
      if (isPercentageMetric) {
        // 🔧 Normalize current value if stored as decimal (same as display logic)
        const normalizedCurrent = currentValue <= 1 ? currentValue * 100 : currentValue;
        
        // For percentage metrics, use PERCENTAGE change (target - current)
        const percentageChange = Math.abs(goalNum - normalizedCurrent);
        
        // More lenient: up to 20 percentage points is attainable
        return percentageChange <= 20;
      } else {
        // For absolute metrics, very lenient
        if (currentValue === 0) return true; // Starting from zero is always attainable
        
        const improvementPercent = ((goalNum - currentValue) / Math.abs(currentValue)) * 100;
        
        // Very lenient: up to 1000% is considered "attainable" for superficial check
        return Math.abs(improvementPercent) <= 1000;
      }
    })();

    // 🎪 R - RELEVANT: Auto-check for marketing metrics
    const isRelevant = (() => {
      // Simply: if it's a metric we're tracking, it's relevant!
      return goalValue && goalNum > 0;
    })();

    // ⏰ T - TIME-BOUND: Auto-check when any future date is selected
    const isTimeBound = (() => {
      if (!targetDate) return false;
      
      const now = new Date();
      const target = new Date(targetDate);
      const daysUntilTarget = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      // Simply: just needs to be in the future
      return daysUntilTarget > 0;
    })();

    return { isSpecific, isMeasurable, isAttainable, isRelevant, isTimeBound };
  };

  const smartAnalysis = analyzeSmartCriteria();
  const { isSpecific, isMeasurable, isAttainable, isRelevant, isTimeBound } = smartAnalysis;
  
  // Calculate days remaining for Time-bound
  const daysRemaining = targetDate ? Math.ceil((new Date(targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
  
  // Dynamic descriptions based on current state
  const getDynamicDescriptions = () => {
    return {
      measurableTrue: metricName,
      measurableFalse: 'Enter target value',
      attainableTrue: improvementPercent !== '0' ? (
        improvementPercent.startsWith('+') || improvementPercent.startsWith('-') 
          ? improvementPercent 
          : `+${improvementPercent}`
      ) : 'Set target',
      attainableFalse: 'Enter realistic target',
      timeBoundTrue: daysRemaining && daysRemaining > 0 ? `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}` : 'Date set',
      timeBoundFalse: 'Select target date'
    };
  };
  
  const dynamicDescriptions = getDynamicDescriptions();
  
  // Combine AI analysis with manual overrides
  const finalCriteria = {
    isSpecific: manualCriteria.isSpecific || isSpecific,
    isMeasurable: manualCriteria.isMeasurable || isMeasurable,
    isAttainable: manualCriteria.isAttainable || isAttainable,
    isRelevant: manualCriteria.isRelevant || isRelevant,
    isTimeBound: manualCriteria.isTimeBound || isTimeBound
  };
  
  const smartScore = Object.values(finalCriteria).filter(Boolean).length;

  // Handle manual criteria toggle
  const toggleCriteria = (criteriaKey: keyof typeof manualCriteria) => {
    setManualCriteria(prev => ({
      ...prev,
      [criteriaKey]: !prev[criteriaKey]
    }));
  };

  const handleCreateGoal = () => {
    // Allow saving with minimal requirements - just need a goal value
    if (goalValue && !isNaN(Number(goalValue))) {
      const existingGoals = JSON.parse(localStorage.getItem('smartGoals') || '[]');
      
      if (editingGoal) {
        // Update existing goal
        const updatedGoal = {
          ...editingGoal,
          goalValue: Number(goalValue),
          targetDate: targetDate || editingGoal.targetDate,
          strategy: strategy || editingGoal.strategy,
          platforms: selectedPlatforms,
          manualProgress: manualProgress ? Number(manualProgress) : undefined,
          status: markAsComplete ? 'achieved' : editingGoal.status // 🎯 NEW: Update status based on checkbox
        };

        const updatedGoals = existingGoals.map((goal: Goal) => 
          goal.id === editingGoal.id ? updatedGoal : goal
        );
        localStorage.setItem('smartGoals', JSON.stringify(updatedGoals));

        console.log('🎯 SMART Goal Updated:', {
          ...updatedGoal,
          metricName: updatedGoal.metricName,
          currentValue: updatedGoal.currentValue,
          goalValue: updatedGoal.goalValue
        });
      } else {
        // Create new goal
        const newGoal = {
          id: Math.random().toString(36).substr(2, 9),
          metricName,
          currentValue,
          goalValue: Number(goalValue),
          targetDate: targetDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          strategy: strategy || '',
          symbol,
          isPercentage,
          createdAt: new Date(),
          status: markAsComplete ? 'achieved' : 'active', // 🎯 NEW: Set status based on checkbox
          platforms: selectedPlatforms,
          manualProgress: manualProgress ? Number(manualProgress) : undefined
        };

        const updatedGoals = [...existingGoals, newGoal];
        localStorage.setItem('smartGoals', JSON.stringify(updatedGoals));

        console.log('🎯 SMART Goal Created:', {
          ...newGoal,
          metricName: newGoal.metricName,
          currentValue: newGoal.currentValue,
          goalValue: newGoal.goalValue
        });
      }
      
      // Notify parent component
      if (onGoalCreated) {
        onGoalCreated();
      }
      
      // Reset form
      setGoalValue('');
      setTargetDate(undefined);
      setStrategy('');
      setSelectedPlatforms([]);
      setManualProgress('');
      
      onClose();
    }
  };

  const getMotivationalMessage = () => {
    if (smartScore === 5) return "🚀 Your goal looks great and ready to launch!";
    
    // List what's missing
    const missing = [];
    if (!finalCriteria.isSpecific) missing.push('Specific');
    if (!finalCriteria.isMeasurable) missing.push('Measurable');
    if (!finalCriteria.isAttainable) missing.push('Attainable');
    if (!finalCriteria.isRelevant) missing.push('Relevant');
    if (!finalCriteria.isTimeBound) missing.push('Time-bound');
    
    if (missing.length === 0) return "🚀 Your goal looks great and ready to launch!";
    
    if (missing.length === 5) {
      return "✨ Let's create an amazing goal together!";
    }
    
    if (missing.length === 1) {
      return `📋 Complete: ${missing[0]}`;
    }
    
    return `📋 Complete: ${missing.join(', ')}`;
  };

  const getEncouragementText = () => {
    const improvementStr = improvementPercent;
    
    // Handle special cases
    if (improvementStr === '∞') {
      return "Starting from zero - great foundation to build on! 🚀";
    }
    
    // Handle absolute difference for very small values
    if (improvementStr.includes('+') && !improvementStr.includes('%')) {
      return `That's a ${improvementStr} improvement! Every step counts! 📈`;
    }
    
    if (improvementStr.includes('9999+')) {
      return "That's a massive improvement target! Dream big! 🌟";
    }
    
    // Handle percentage changes (both percentage point changes for CTR and relative changes for volume metrics)
    const improvement = parseFloat(improvementStr.replace('%', ''));
    if (isNaN(improvement)) {
      return "Every improvement counts! 📈";
    }
    
    // Check if this is a percentage metric (CTR, CVR, etc.)
    const isPercentageMetric = isPercentage || symbol === '%' || 
                               metricName.toLowerCase().includes('rate') ||
                               metricName.toLowerCase().includes('ctr') ||
                               metricName.toLowerCase().includes('cvr');
    
    if (isPercentageMetric) {
      // For percentage metrics like CTR: 5% -> 6% = +1%
      if (improvement > 0) {
        if (improvement >= 5) {
          return `That's a ${Math.abs(improvement).toFixed(2)}% increase - ambitious! 🚀`;
        } else if (improvement >= 2) {
          return `That's a ${Math.abs(improvement).toFixed(2)}% increase - great target! 💪`;
        } else if (improvement >= 1) {
          return `That's a ${Math.abs(improvement).toFixed(2)}% increase - solid goal! 📈`;
        } else {
          return `That's a ${Math.abs(improvement).toFixed(2)}% increase - every point counts! ✨`;
        }
      } else {
        return `Optimizing by ${Math.abs(improvement).toFixed(2)}% - efficiency focused! ⚡`;
      }
    } else {
      // For volume metrics (clicks, impressions, etc.) - this is relative change
      if (improvement > 0) {
        if (improvement > 500) {
          return `That's a ${improvement.toFixed(1)}% increase - ambitious goal! 🚀`;
        } else if (improvement > 100) {
          return `That's a ${improvement.toFixed(1)}% increase! You're aiming high! 🌟`;
        } else if (improvement > 20) {
          return `That's a ${improvement.toFixed(1)}% increase - solid target! 💪`;
        } else {
          return `That's a ${improvement.toFixed(1)}% increase - steady growth! 📈`;
        }
      } else if (improvement < 0) {
        return `Optimizing by ${Math.abs(improvement).toFixed(1)}% - efficiency focused! ⚡`;
      }
    }
    
    return "Every improvement counts! 📈";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="relative">
          <DialogTitle className="text-2xl font-semibold text-slate-900 pr-8">
            Set Goal: {metricName}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            Improve your {metricName.toLowerCase()} over time
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current Value Display */}
          <div>
            <p className="text-sm text-slate-600">
              Current: <span className="font-semibold text-slate-900">
                {isPercentage || symbol === '%' 
                  ? `${(currentValue <= 1 ? currentValue * 100 : currentValue).toFixed(2)}%`
                  : `${symbol || ''}${currentValue.toFixed(2)}`
                }
              </span>
            </p>
          </div>

          {/* Increase Percentage Options */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-900">Increase {metricName} by</Label>
            <div className="flex gap-3">
              {[10, 20, 30].map((percent) => {
                const isSelected = selectedIncreasePercent === percent;
                return (
                  <button
                    key={percent}
                    onClick={() => {
                      setSelectedIncreasePercent(percent);
                      const targetValue = currentValue * (1 + percent / 100);
                      setGoalValue(String(targetValue.toFixed(2)));
                    }}
                    className={`flex-1 py-2.5 rounded-md font-medium transition-all ${
                      isSelected
                        ? 'bg-[#3B82F6] text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    +{percent}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Target Input */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-900">Or enter custom target</Label>
            <div className="relative">
              <Input
                type="number"
                value={goalValue}
                onChange={(e) => {
                  setGoalValue(e.target.value);
                  setSelectedIncreasePercent(null); // Clear percentage selection when manually editing
                }}
                placeholder={
                  isPercentage || symbol === '%' 
                    ? `e.g., ${(currentValue * 1.15).toFixed(2)}`
                    : `e.g., ${(currentValue * 1.15).toFixed(2)}`
                }
                className="text-base h-12 pr-12 border-slate-300 focus:border-[#3B82F6]"
                step="0.01"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 font-medium">
                {isPercentage || symbol === '%' ? '%' : symbol || ''}
              </span>
            </div>
          </div>

          {/* Target Display */}
          {goalValue && (
            <div>
              <p className="text-sm text-slate-600">
                Target: <span className="font-semibold text-slate-900">
                  {isPercentage || symbol === '%' 
                    ? `${Number(goalValue).toFixed(2)}%`
                    : `${symbol || ''}${Number(goalValue).toFixed(2)}`
                  }
                </span>
                {selectedIncreasePercent && (
                  <span className="text-green-600 ml-1">
                    (+{selectedIncreasePercent}%)
                  </span>
                )}
              </p>
              {selectedIncreasePercent && (
                <p className="text-xs text-slate-500 mt-1">
                  Recommended +{selectedIncreasePercent}% based on recent performance
                </p>
              )}
            </div>
          )}

          {/* Target Date */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-slate-900">Target date</Label>
              {targetDate && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CalendarIcon className="w-4 h-4" />
                  {targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              )}
            </div>
            
            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal border-slate-300 hover:border-slate-400"
                >
                  <CalendarIcon className="w-4 h-4 mr-2 text-slate-500" />
                  {targetDate ? (
                    targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  ) : (
                    <span className="text-slate-500">Select target date</span>
                  )}
                  <svg className="w-4 h-4 ml-auto text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={targetDate}
                  onSelect={(date) => {
                    setTargetDate(date);
                    setIsCalendarOpen(false);
                  }}
                  disabled={false}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Plan your approach */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium text-slate-900">Plan your approach</Label>
              <p className="text-xs text-slate-500 mt-0.5">What to do next target?</p>
            </div>
            
            {/* Action Chips */}
            <div className="flex flex-wrap gap-2">
              {['Increase budget', 'A/B test new creatives', 'Improve page'].map((action, idx) => {
                const icons = ['🚀', '📊', '📈'];
                const isSelected = selectedActions.includes(action);
                return (
                  <button
                    key={action}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedActions(selectedActions.filter(a => a !== action));
                      } else {
                        setSelectedActions([...selectedActions, action]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-[#3B82F6] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{icons[idx]}</span>
                    {action}
                  </button>
                );
              })}
              <button
                onClick={() => {
                  const customAction = prompt('Enter custom action:');
                  if (customAction) {
                    setSelectedActions([...selectedActions, customAction]);
                  }
                }}
                className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
              >
                +
              </button>
            </div>

            {/* Strategy Input */}
            <Textarea
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              placeholder="Write your specific strategy..."
              className="min-h-[80px] text-sm resize-none border-slate-300 focus:border-[#3B82F6] transition-colors"
              rows={3}
            />
          </div>

          {/* Platform Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-900">Select platforms</Label>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' },
                { name: 'Meta', color: 'bg-blue-600 text-white' },
                { name: 'TikTok', color: 'bg-black text-white' },
                { name: 'Google Ads', color: 'bg-green-600 text-white' },
                { name: 'LinkedIn', color: 'bg-[#0A66C2] text-white' },
                { name: 'X', color: 'bg-black text-white' },
                { name: 'YouTube', color: 'bg-red-600 text-white' }
              ].map(({ name, color }) => {
                const isSelected = selectedPlatforms.includes(name);
                return (
                  <button
                    key={name}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedPlatforms(selectedPlatforms.filter(p => p !== name));
                      } else {
                        setSelectedPlatforms([...selectedPlatforms, name]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                      isSelected
                        ? color
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
              <button
                onClick={() => {
                  const customPlatform = prompt('Enter custom platform name:');
                  if (customPlatform && customPlatform.trim()) {
                    setSelectedPlatforms([...selectedPlatforms, customPlatform.trim()]);
                  }
                }}
                className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all flex items-center gap-1"
                title="Add custom platform"
              >
                <Plus className="w-4 h-4" />
                Custom
              </button>
            </div>
            {selectedPlatforms.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedPlatforms.map((platform) => (
                  <Badge key={platform} variant="secondary" className="flex items-center gap-1">
                    {platform}
                    <button
                      onClick={() => setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform))}
                      className="ml-1 hover:text-red-600"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Manual Progress Input */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium text-slate-900">Current progress</Label>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your current status → {isPercentage || symbol === '%' ? `${Number(goalValue || currentValue).toFixed(2)}%` : `${symbol || ''}${Number(goalValue || currentValue).toFixed(2)}`} target
              </p>
            </div>
            <div className="relative">
              <Input
                type="number"
                value={manualProgress}
                onChange={(e) => setManualProgress(e.target.value)}
                placeholder={`Current: ${currentValue.toFixed(2)}`}
                className="text-base h-12 pr-12 border-slate-300 focus:border-[#3B82F6]"
                step="0.01"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 font-medium">
                {isPercentage || symbol === '%' ? '%' : symbol || ''}
              </span>
            </div>
            {manualProgress && !isNaN(Number(manualProgress)) && goalValue && (
              <p className="text-xs text-slate-500">
                Progress: <span className="font-semibold">
                  {isPercentage || symbol === '%'
                    ? `${Number(manualProgress).toFixed(2)}%`
                    : `${symbol || ''}${Number(manualProgress).toFixed(2)}`
                  }
                </span> of <span className="font-semibold">
                  {isPercentage || symbol === '%'
                    ? `${Number(goalValue).toFixed(2)}%`
                    : `${symbol || ''}${Number(goalValue).toFixed(2)}`
                  }
                </span> target
              </p>
            )}
          </div>
        </div>

        {/* Mark as Complete Button */}
        <div className="py-2">
          <Button
            type="button"
            variant={markAsComplete ? 'default' : 'outline'}
            onClick={() => setMarkAsComplete(!markAsComplete)}
            className={`w-full h-12 transition-all duration-200 ${
              markAsComplete
                ? 'bg-green-600 hover:bg-green-700 text-white border-green-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <CheckCircle className={`w-5 h-5 mr-2 ${markAsComplete ? 'text-white' : 'text-green-600'}`} />
            {markAsComplete ? 'Goal Marked as Completed ✓' : 'Mark this goal as completed'}
          </Button>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateGoal}
            disabled={!goalValue || !targetDate}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-6 flex items-center gap-2"
          >
            Save
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}