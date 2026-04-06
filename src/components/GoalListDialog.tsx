import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Target, Plus, CheckCircle, AlertTriangle, Clock, Calendar, TrendingUp, TrendingDown, Maximize2, Minimize2, Filter, ArrowUp, ArrowDown } from 'lucide-react';
import { GoalSettingDialog } from './GoalSettingDialog';
import { motion } from 'motion/react';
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
}

interface GoalListDialogProps {
  trigger: React.ReactNode;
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
}

export function GoalListDialog({ trigger, metrics = {}, chartData = [] }: GoalListDialogProps) {
  const [open, setOpen] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'progress' | 'dueDate' | 'created'>('progress');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [showMetricSelector, setShowMetricSelector] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Load goals from localStorage
  const loadGoals = () => {
    const savedGoals = localStorage.getItem('smartGoals');
    if (savedGoals) {
      try {
        const parsedGoals = JSON.parse(savedGoals).map((goal: any) => ({
          ...goal,
          targetDate: new Date(goal.targetDate),
          createdAt: new Date(goal.createdAt)
        }));
        setGoals(parsedGoals);
      } catch (error) {
        console.error('Error parsing saved goals:', error);
      }
    }
  };

  useEffect(() => {
    if (open) {
      loadGoals();
    }
  }, [open, metrics]);

  // Enhanced progress calculation
  const getGoalProgress = (goal: Goal) => {
    const metric = metrics[goal.metricName];
    if (!metric) {
      // 🎯 FALLBACK: Calculate CTR from Clicks/Impressions if CTR column doesn't exist
      if ((goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr'))) {
        // Calculate CTR from Clicks and Impressions
        const clicksMetric = metrics['Clicks'] || metrics['clicks'] || metrics['Link clicks'] || 
                            Object.keys(metrics).find(key => key.toLowerCase().includes('click'));
        const impressionsMetric = metrics['Impressions'] || metrics['impressions'] || 
                                 Object.keys(metrics).find(key => key.toLowerCase().includes('impression'));
        
        if (clicksMetric && impressionsMetric && metrics[clicksMetric] && metrics[impressionsMetric]) {
          // 🎯 CRITICAL: Use AVG not SUM for CTR calculation to get proper percentage
          const clicks = metrics[clicksMetric].avg || 0;
          const impressions = metrics[impressionsMetric].avg || 0;
          
          if (impressions > 0 && clicks >= 0) {
            // 🎯 CRITICAL: Don't multiply by 100 - we store CTR as decimal (0.009 = 0.9%)
            const currentMetricValue = clicks / impressions;
            
            const baseline = goal.currentValue;
            const target = goal.goalValue;
            const current = currentMetricValue;

            let progress = 0;
            if (Math.abs(target - baseline) < 0.001) {
              progress = current >= target ? 100 : 0;
            } else {
              const totalDistance = target - baseline;
              const currentDistance = current - baseline;
              if (totalDistance !== 0) {
                progress = (currentDistance / totalDistance) * 100;
              }
            }

            const clampedProgress = Math.max(0, progress);
            
            return { 
              currentValue: current, 
              progress: clampedProgress,
              debugInfo: 'CTR calculated from Clicks/Impressions'
            };
          }
        }
      }
      
      return { currentValue: goal.currentValue, progress: 0, debugInfo: 'No metric found' };
    }

    const currentMetricValue = metric.preferSum ? metric.sum : metric.avg;
    const baseline = goal.currentValue;
    const target = goal.goalValue;
    const current = currentMetricValue;

    if (typeof baseline !== 'number' || typeof target !== 'number' || typeof current !== 'number') {
      return { currentValue: current, progress: 0, debugInfo: 'Invalid number types' };
    }

    if (isNaN(baseline) || isNaN(target) || isNaN(current)) {
      return { currentValue: current, progress: 0, debugInfo: 'NaN values detected' };
    }

    let progress = 0;

    if (Math.abs(target - baseline) < 0.001) {
      progress = current >= target ? 100 : 0;
    } else {
      const totalDistance = target - baseline;
      const currentDistance = current - baseline;
      if (totalDistance !== 0) {
        progress = (currentDistance / totalDistance) * 100;
      }
    }

    const clampedProgress = Math.max(0, progress);
    
    if (!isFinite(progress) || isNaN(progress)) {
      return { currentValue: current, progress: 0, debugInfo: 'Invalid calculation result' };
    }
    
    return { 
      currentValue: current, 
      progress: clampedProgress,
      debugInfo: 'Success'
    };
  };

  // Update goal status based on current date and progress
  const updateGoalStatus = (goal: Goal, progress: number): Goal['status'] => {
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

  // Get color for days remaining based on urgency
  const getDaysColor = (daysUntil: number) => {
    if (daysUntil < 0) {
      return 'text-red-600 font-bold';
    } else if (daysUntil === 0) {
      return 'text-amber-500 font-bold';
    } else if (daysUntil <= 2) {
      return 'text-orange-600 font-bold';
    } else if (daysUntil <= 5) {
      return 'text-orange-500 font-semibold';
    } else if (daysUntil <= 7) {
      return 'text-yellow-500 font-semibold';
    } else if (daysUntil <= 10) {
      return 'text-yellow-600 font-medium';
    } else if (daysUntil <= 14) {
      return 'text-lime-600 font-medium';
    } else if (daysUntil <= 21) {
      return 'text-green-600 font-medium';
    } else if (daysUntil <= 30) {
      return 'text-emerald-600';
    } else {
      return 'text-blue-600';
    }
  };

  const getStatusIcon = (status: Goal['status']) => {
    switch (status) {
      case 'achieved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-blue-500" />;
    }
  };

  const getProgressColor = (status: Goal['status'], progress: number) => {
    if (status === 'achieved') return 'bg-green-500';
    if (status === 'overdue') return 'bg-red-500';
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-orange-500';
    return 'bg-gray-400';
  };

  // Filter and sort goals
  const filteredAndSortedGoals = goals
    .filter(goal => {
      const matchesSearch = goal.metricName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           goal.strategy.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (statusFilter === 'all') return matchesSearch;
      
      const progressResult = getGoalProgress(goal);
      const status = updateGoalStatus(goal, progressResult.progress);
      return matchesSearch && status === statusFilter;
    })
    .sort((a, b) => {
      let compareValue = 0;
      
      if (sortBy === 'progress') {
        const progressA = getGoalProgress(a).progress;
        const progressB = getGoalProgress(b).progress;
        compareValue = progressA - progressB;
      } else if (sortBy === 'dueDate') {
        compareValue = a.targetDate.getTime() - b.targetDate.getTime();
      } else if (sortBy === 'created') {
        compareValue = a.createdAt.getTime() - b.createdAt.getTime();
      }
      
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

  const handleCreateGoal = () => {
    setEditingGoal(null);
    const metricKeys = Object.keys(metrics);
    if (metricKeys.length > 0) {
      if (metricKeys.length === 1) {
        setSelectedMetric(metricKeys[0]);
        setShowGoalDialog(true);
      } else {
        setShowMetricSelector(true);
      }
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
    setEditingGoal(goal);
    setSelectedMetric(goal.metricName);
    setShowGoalDialog(true);
  };

  const handleMarkGoalStatus = (goalId: string, status: 'achieved' | 'active') => {
    const updatedGoals = goals.map(goal => {
      if (goal.id === goalId) {
        return { ...goal, status };
      }
      return goal;
    });
    setGoals(updatedGoals);
    localStorage.setItem('smartGoals', JSON.stringify(updatedGoals));
  };

  const getStatusStats = () => {
    const stats = { active: 0, achieved: 0, overdue: 0, total: goals.length };
    const now = new Date();
    
    goals.forEach(goal => {
      // If marked as achieved, always count as achieved
      if (goal.status === 'achieved') {
        stats.achieved++;
      } 
      // If past deadline and not achieved, count as overdue
      else if (now > goal.targetDate) {
        stats.overdue++;
      } 
      // Otherwise count as active
      else {
        stats.active++;
      }
    });
    
    return stats;
  };

  const stats = getStatusStats();

  const GoalCard = ({ goal }: { goal: Goal }) => {
    const progressResult = getGoalProgress(goal);
    const { currentValue, progress } = progressResult;
    const status = updateGoalStatus(goal, progress);
    const daysUntil = getDaysUntilTarget(goal.targetDate);
    const metric = metrics[goal.metricName];

    // For CTR goals, use percentage formatting even if metric doesn't exist
    const isCTRGoal = goal.metricName === 'CTR' || goal.metricName.toLowerCase().includes('ctr');
    const displaySymbol = metric?.symbol || (isCTRGoal ? '%' : undefined);
    const displayIsPercentage = metric?.isPercentage ?? isCTRGoal;
    const displayDecimalPlaces = metric?.decimalPlaces ?? 2;

    const handleCardClick = (e: React.MouseEvent) => {
      // Don't open edit dialog if clicking on status buttons
      if ((e.target as HTMLElement).closest('.status-buttons')) {
        e.stopPropagation();
        return;
      }
      handleEditGoal(goal);
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="group"
      >
        <Card 
          className="p-3 sm:p-4 lg:p-8 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300 cursor-pointer border-0 bg-gradient-to-br from-card to-muted/10 h-full"
          onClick={handleCardClick}
        >
          {/* Fully Responsive Premium Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 sm:mb-6 lg:mb-8 gap-3 sm:gap-4">
            <div className="flex-1 space-y-2 sm:space-y-3 lg:space-y-4">
              <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
                <div className={`
                  w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-2xl flex items-center justify-center shadow-lg
                  ${goal.status === 'achieved' ? 'bg-gradient-to-br from-green-500 to-green-600' :
                    goal.status === 'overdue' ? 'bg-gradient-to-br from-red-500 to-red-600' :
                    'bg-gradient-to-br from-primary to-secondary'}
                `}>
                  {getStatusIcon(goal.status)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-lg lg:text-xl font-medium tracking-tight truncate">{goal.metricName}</h3>
                  <div className={`text-xs lg:text-sm mt-1 ${getDaysColor(daysUntil)}`}>
                    {daysUntil > 0 ? `${daysUntil} days left` : 
                     daysUntil === 0 ? 'Due today' : 
                     `${Math.abs(daysUntil)} days overdue`}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center sm:text-right sm:ml-4 lg:ml-6 shrink-0">
              <div className="text-2xl sm:text-3xl lg:text-5xl font-light tracking-tight text-primary mb-1 sm:mb-2">{progress.toFixed(0)}%</div>
              <Badge 
                variant={goal.status === 'achieved' ? 'default' : goal.status === 'overdue' ? 'destructive' : 'secondary'}
                className="capitalize text-xs lg:text-sm px-2 sm:px-3 lg:px-4 py-1"
              >
                {goal.status}
              </Badge>
            </div>
          </div>

          {/* Fully Responsive Premium Progress Section */}
          <div className="space-y-3 sm:space-y-4 lg:space-y-6">
            {/* Elegant Progress Bar - No Label */}
            <div className="space-y-1 sm:space-y-2 lg:space-y-3">
              <div className="relative">
                <Progress 
                  value={Math.max(0, Math.min(100, progress))} 
                  className="h-2 sm:h-3 lg:h-4 bg-muted/50"
                  style={{
                    ['--progress-background' as any]: getProgressColor(goal.status, progress)
                  }}
                />
                <div className="absolute -top-0 right-0 text-xs font-medium text-muted-foreground">
                  {progress.toFixed(1)}%
                </div>
                {progress > 100 && (
                  <div className="absolute -top-5 sm:-top-6 lg:-top-8 right-0 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    +{(progress - 100).toFixed(0)}% over target!
                  </div>
                )}
              </div>
            </div>
            
            {/* Responsive Values Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
              <div className="space-y-1 lg:space-y-2">
                <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Current</div>
                <div className="text-sm sm:text-lg lg:text-2xl font-light tracking-tight">
                  {formatValue(currentValue, displaySymbol, displayIsPercentage, displayDecimalPlaces)}
                </div>
              </div>
              <div className="space-y-1 lg:space-y-2 text-right">
                <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Target</div>
                <div className="text-sm sm:text-lg lg:text-2xl font-light tracking-tight">
                  {formatValue(goal.goalValue, displaySymbol, displayIsPercentage, displayDecimalPlaces)}
                </div>
              </div>
            </div>

            {/* Status Action Buttons */}
            <div className="pt-2 sm:pt-3 lg:pt-4 border-t border-muted/50 flex items-center justify-between gap-4 sm:gap-6 lg:gap-8 status-buttons">
              <div className="flex gap-2">
                <Button
                  variant={goal.status === 'achieved' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkGoalStatus(goal.id, 'achieved');
                  }}
                  className={`h-7 sm:h-8 lg:h-9 text-xs sm:text-sm ${
                    goal.status === 'achieved' 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'hover:bg-green-50 hover:text-green-700 hover:border-green-300'
                  }`}
                >
                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  Achieved
                </Button>
                <Button
                  variant={goal.status === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkGoalStatus(goal.id, 'active');
                  }}
                  className={`h-7 sm:h-8 lg:h-9 text-xs sm:text-sm ${
                    goal.status === 'active' 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300'
                  }`}
                >
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  Incomplete
                </Button>
              </div>

              <div className="flex items-center space-x-1 text-xs lg:text-sm text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 lg:w-4 lg:h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">Due {goal.targetDate.toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  if (isFullscreen) {
    return (
      <>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background"
        >
          <div className="fixed inset-0 z-50 flex flex-col">
            {/* Header matching dialog style */}
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="border-b border-border bg-card"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 lg:space-x-6">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                      <Target className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl lg:text-4xl font-light tracking-tight">
                        SMART Goals
                      </h1>
                      <p className="text-sm lg:text-lg text-muted-foreground mt-1">
                        Strategic performance tracking for marketing excellence
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 lg:gap-4">
                    <Button 
                      onClick={handleCreateGoal}
                      size="lg"
                      className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all px-6 lg:px-8 h-10 lg:h-12 text-sm lg:text-base"
                      disabled={Object.keys(metrics).length === 0}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      <span className="hidden sm:inline">Create Goal</span>
                      <span className="sm:hidden">Create</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={() => setIsFullscreen(false)}
                      className="h-10 w-10 lg:h-12 lg:w-12 p-0 hover:bg-muted/50"
                    >
                      <Minimize2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto smart-goals-dialog">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-12 space-y-10 lg:space-y-16">
                {/* World-Class Stats Overview */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10"
                >
                  {[
                    { 
                      icon: Target, 
                      value: stats.total, 
                      label: "Total Goals", 
                      color: "primary",
                      gradient: "from-primary/20 to-primary/5",
                      delay: 0.1
                    },
                    { 
                      icon: CheckCircle, 
                      value: stats.achieved, 
                      label: "Achieved", 
                      color: "green-500",  
                      gradient: "from-green-500/20 to-green-500/5",
                      delay: 0.2
                    },
                    { 
                      icon: Clock, 
                      value: stats.active, 
                      label: "Active", 
                      color: "blue-500",
                      gradient: "from-blue-500/20 to-blue-500/5", 
                      delay: 0.3
                    },
                    { 
                      icon: AlertTriangle, 
                      value: stats.overdue, 
                      label: "Overdue", 
                      color: "red-500",
                      gradient: "from-red-500/20 to-red-500/5",
                      delay: 0.4
                    }
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: stat.delay }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="group"
                    >
                      <Card className={`p-6 lg:p-8 text-center border-0 bg-gradient-to-br ${stat.gradient} hover:shadow-2xl hover:shadow-${stat.color}/10 transition-all duration-300 backdrop-blur-sm`}>
                        <div className="space-y-3 lg:space-y-4">
                          <div className={`w-16 h-16 lg:w-20 lg:h-20 mx-auto rounded-3xl bg-gradient-to-br from-${stat.color}/20 to-${stat.color}/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                            <stat.icon className={`w-8 h-8 lg:w-10 lg:h-10 text-${stat.color}`} />
                          </div>
                          <div className={`text-4xl lg:text-6xl font-extralight tracking-tight text-${stat.color}`}>
                            {stat.value}
                          </div>
                          <div className="text-sm lg:text-base font-medium text-muted-foreground uppercase tracking-wider">
                            {stat.label}
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Refined Controls */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8"
                >
                  <div className="relative flex-1 max-w-lg">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5 lg:h-6 lg:w-6" />
                    <Input
                      placeholder="Search your goals..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 lg:pl-14 h-14 lg:h-16 text-lg lg:text-xl border-0 bg-muted/30 focus:bg-card/80 backdrop-blur-sm transition-all duration-300 rounded-2xl shadow-lg"
                    />
                  </div>
                  
                  <div className="flex items-center gap-4 lg:gap-6">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-40 lg:w-48 h-14 lg:h-16 border-0 bg-muted/30 focus:bg-card/80 backdrop-blur-sm transition-all duration-300 rounded-2xl shadow-lg text-base lg:text-lg">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="achieved">Achieved</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="flex items-center gap-3 lg:gap-4">
                      <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                        <SelectTrigger className="w-36 lg:w-44 h-14 lg:h-16 border-0 bg-muted/30 focus:bg-card/80 backdrop-blur-sm transition-all duration-300 rounded-2xl shadow-lg text-base lg:text-lg">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="progress">By Progress</SelectItem>
                          <SelectItem value="dueDate">By Due Date</SelectItem>
                          <SelectItem value="created">By Created</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="ghost"
                          size="lg"
                          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                          className="h-14 w-14 lg:h-16 lg:w-16 p-0 hover:bg-muted/50 rounded-2xl shadow-lg backdrop-blur-sm"
                        >
                          {sortOrder === 'asc' ? <ArrowUp className="w-5 h-5 lg:w-6 lg:h-6" /> : <ArrowDown className="w-5 h-5 lg:w-6 lg:h-6" />}
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>

                {/* Goals Grid */}
                {goals.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="text-center py-24 lg:py-32"
                  >
                    <ImageWithFallback
                      src={emptyStateImage} 
                      alt="Start Your Journey"
                      className="w-32 h-32 lg:w-40 lg:h-40 mx-auto mb-8 lg:mb-12"
                    />
                    <h3 className="text-4xl lg:text-6xl font-extralight tracking-tight mb-6 lg:mb-8">Start Your Journey</h3>
                    <p className="text-xl lg:text-2xl text-muted-foreground mb-12 lg:mb-16 max-w-2xl mx-auto font-light leading-relaxed">
                      Create your first SMART goal to begin tracking marketing performance with precision and clarity
                    </p>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        onClick={handleCreateGoal}
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-12 lg:px-16 h-16 lg:h-20 text-lg lg:text-xl font-medium rounded-2xl"
                        disabled={Object.keys(metrics).length === 0}
                      >
                        <Plus className="w-6 h-6 lg:w-8 lg:h-8 mr-4" />
                        Create Your First Goal
                      </Button>
                    </motion.div>
                    {Object.keys(metrics).length === 0 && (
                      <p className="text-base lg:text-lg text-muted-foreground mt-8">
                        Upload CSV data to unlock goal creation
                      </p>
                    )}
                  </motion.div>
                ) : filteredAndSortedGoals.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="text-center py-20 lg:py-24"
                  >
                    <div className="w-24 h-24 lg:w-32 lg:h-32 mx-auto mb-8 rounded-3xl bg-muted/50 flex items-center justify-center shadow-xl">
                      <Filter className="w-12 h-12 lg:w-16 lg:h-16 text-muted-foreground" />
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-light mb-4">No Matching Goals</h3>
                    <p className="text-lg text-muted-foreground">Try adjusting your search or filter criteria</p>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6 lg:gap-8"
                  >
                    {filteredAndSortedGoals.map((goal, index) => (
                      <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + (index * 0.1) }}
                      >
                        <GoalCard goal={goal} />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-[96vw] sm:max-w-[90vw] lg:max-w-[85vw] xl:max-w-[80vw] max-h-[96vh] w-full overflow-hidden p-0">
        <div className="max-h-[96vh] overflow-y-auto smart-goals-dialog">
        <DialogHeader className="space-y-3 sm:space-y-4 lg:space-y-6 p-3 sm:p-4 lg:p-6 pb-3 sm:pb-4 lg:pb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-2 lg:space-y-3">
              <div className="flex items-center space-x-3 lg:space-x-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                  <Target className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-xl sm:text-2xl lg:text-4xl font-light tracking-tight">
                    SMART Goals
                  </DialogTitle>
                  <DialogDescription className="text-xs sm:text-sm lg:text-lg text-muted-foreground mt-1">
                    Strategic performance tracking for marketing excellence
                  </DialogDescription>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 lg:gap-4 self-start sm:self-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(true)}
                className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 p-0 hover:bg-muted/50"
              >
                <Maximize2 className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
              </Button>
              <Button 
                onClick={handleCreateGoal}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all px-3 sm:px-4 lg:px-8 h-8 sm:h-10 lg:h-12 text-xs sm:text-sm lg:text-base"
                disabled={Object.keys(metrics).length === 0}
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 mr-1 sm:mr-2 lg:mr-3" />
                <span className="hidden sm:inline">Create Goal</span>
                <span className="sm:hidden">Create</span>
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Responsive Premium Stats Overview */}
        <div className="px-3 sm:px-4 lg:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-8 mb-6 sm:mb-8 lg:mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="group"
            >
              <Card className="p-3 sm:p-4 lg:p-8 text-center hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-card to-muted/20">
                <div className="space-y-1 sm:space-y-2 lg:space-y-3">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 mx-auto rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Target className="w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-primary" />
                  </div>
                  <div className="text-lg sm:text-2xl lg:text-4xl font-light tracking-tight text-primary">{stats.total}</div>
                  <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Goals</div>
                </div>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="group"
            >
              <Card className="p-3 sm:p-4 lg:p-8 text-center hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-card to-green-50/50">
                <div className="space-y-1 sm:space-y-2 lg:space-y-3">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 mx-auto rounded-full bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-green-500" />
                  </div>
                  <div className="text-lg sm:text-2xl lg:text-4xl font-light tracking-tight text-green-500">{stats.achieved}</div>
                  <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Achieved</div>
                </div>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="group"
            >
              <Card className="p-3 sm:p-4 lg:p-8 text-center hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-card to-blue-50/50">
                <div className="space-y-1 sm:space-y-2 lg:space-y-3">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Clock className="w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-blue-500" />
                  </div>
                  <div className="text-lg sm:text-2xl lg:text-4xl font-light tracking-tight text-blue-500">{stats.active}</div>
                  <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Active</div>
                </div>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="group"
            >
              <Card className="p-3 sm:p-4 lg:p-8 text-center hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-card to-red-50/50">
                <div className="space-y-1 sm:space-y-2 lg:space-y-3">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 mx-auto rounded-full bg-gradient-to-br from-red-500/20 to-red-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <AlertTriangle className="w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-red-500" />
                  </div>
                  <div className="text-lg sm:text-2xl lg:text-4xl font-light tracking-tight text-red-500">{stats.overdue}</div>
                  <div className="text-xs lg:text-sm font-medium text-muted-foreground uppercase tracking-wider">Overdue</div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Responsive Elegant Controls */}
        <div className="px-3 sm:px-4 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8 lg:mb-12">
            <div className="relative flex-1 max-w-full sm:max-w-md">
              <Search className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 lg:h-5 lg:w-5" />
              <Input
                placeholder="Search your goals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 lg:pl-12 h-9 sm:h-10 lg:h-12 text-sm lg:text-lg border-0 bg-muted/30 focus:bg-card transition-colors"
              />
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-6">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28 sm:w-32 lg:w-40 h-9 sm:h-10 lg:h-12 border-0 bg-muted/30 focus:bg-card transition-colors text-xs sm:text-sm lg:text-base">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="achieved">Achieved</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-24 sm:w-32 lg:w-40 h-9 sm:h-10 lg:h-12 border-0 bg-muted/30 focus:bg-card transition-colors text-xs sm:text-sm lg:text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="progress">Progress</SelectItem>
                    <SelectItem value="dueDate">Due Date</SelectItem>
                    <SelectItem value="created">Created</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12 p-0 hover:bg-muted/50"
                >
                  {sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" /> : <ArrowDown className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Goals Grid */}
        {goals.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <ImageWithFallback
              src={emptyStateImage} 
              alt="Start Your Journey"
              className="w-24 h-24 mx-auto mb-8"
            />
            <h3 className="text-3xl font-light tracking-tight mb-4">Start Your Journey</h3>
            <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
              Create your first SMART goal to begin tracking marketing performance with precision and clarity
            </p>
            <Button 
              onClick={handleCreateGoal}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-8 h-12"
              disabled={Object.keys(metrics).length === 0}
            >
              <Plus className="w-5 h-5 mr-3" />
              Create Your First Goal
            </Button>
            {Object.keys(metrics).length === 0 && (
              <p className="text-sm text-muted-foreground mt-6">
                Upload CSV data to unlock goal creation
              </p>
            )}
          </motion.div>
        ) : filteredAndSortedGoals.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-muted/50 flex items-center justify-center">
              <Filter className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-medium mb-2">No Matching Goals</h3>
            <p className="text-muted-foreground">Try adjusting your search or filter criteria</p>
          </motion.div>
        ) : (
          <div className="px-4 lg:px-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-8">
              {filteredAndSortedGoals.map((goal, index) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          </div>
        )}

        {/* Metric Selector Dialog */}
        {showMetricSelector && (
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
                {Object.keys(metrics).map((metricName) => {
                  const metric = metrics[metricName];
                  const currentValue = metric.preferSum ? metric.sum : metric.avg;
                  const displayValue = formatValue(currentValue, metric.symbol, metric.isPercentage, metric.decimalPlaces);
                  const isAvailable = true;
                  
                  return (
                    <motion.button
                      key={metricName}
                      onClick={() => handleMetricSelected(metricName)}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="relative p-4 rounded-xl text-left transition-all duration-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border-2 border-slate-200 cursor-pointer group"
                    >
                      {/* Selection glow effect on hover */}
                      <div className="absolute inset-0 rounded-xl bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors duration-200" />
                      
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
      </DialogContent>
    </Dialog>
  );
}