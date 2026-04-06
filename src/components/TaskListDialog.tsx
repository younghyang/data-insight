import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, ListTodo, Plus, CheckCircle, Clock, XCircle, Trash2, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import emptyStateImage from 'figma:asset/b6f3f8277088f96e6bfd73a21d372197ae086880.png';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  status: 'in-progress' | 'complete' | 'not-started';
  createdAt: Date;
}

interface TaskListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
}

export function TaskListDialog({ open, onOpenChange, tasks, onTasksChange }: TaskListDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [newTaskText, setNewTaskText] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && task.status === statusFilter;
  });

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        text: newTaskText.trim(),
        completed: false,
        status: 'not-started',
        createdAt: new Date()
      };
      onTasksChange([...tasks, newTask]);
      setNewTaskText('');
      setIsAddingTask(false);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: 'in-progress' | 'complete' | 'not-started') => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: newStatus,
          completed: newStatus === 'complete'
        };
      }
      return task;
    });
    onTasksChange(updatedTasks);
  };

  const handleDeleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    onTasksChange(updatedTasks);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTask();
    } else if (e.key === 'Escape') {
      setNewTaskText('');
      setIsAddingTask(false);
    }
  };

  // Get stats
  const stats = {
    total: tasks.length,
    complete: tasks.filter(t => t.status === 'complete').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    notStarted: tasks.filter(t => t.status === 'not-started').length
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'complete':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'not-started':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'not-started':
        return <XCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
      case 'complete':
        return 'default';
      case 'in-progress':
        return 'secondary';
      case 'not-started':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: Task['status']) => {
    switch (status) {
      case 'complete':
        return 'Complete';
      case 'in-progress':
        return 'In Progress';
      case 'not-started':
        return 'Not Started';
      default:
        return 'Unknown';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                <ListTodo className="w-6 h-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-3xl font-light tracking-tight">
                  Weekly Tasks
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground mt-1">
                  Stay on top of your priorities this week
                </DialogDescription>
              </div>
            </div>
            
            <Button 
              onClick={() => setIsAddingTask(true)}
              size="default"
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </div>
        </DialogHeader>

        {/* Stats Overview */}
        <div className="px-6 py-6 bg-gradient-to-br from-blue-50/50 to-purple-50/50 border-b">
          <div className="grid grid-cols-4 gap-4">
            {[
              { icon: ListTodo, value: stats.total, label: "Total Tasks", color: "primary", gradient: "from-primary/20 to-primary/5" },
              { icon: CheckCircle, value: stats.complete, label: "Complete", color: "green-500", gradient: "from-green-500/20 to-green-500/5" },
              { icon: Clock, value: stats.inProgress, label: "In Progress", color: "blue-500", gradient: "from-blue-500/20 to-blue-500/5" },
              { icon: XCircle, value: stats.notStarted, label: "Not Started", color: "gray-500", gradient: "from-gray-500/20 to-gray-500/5" }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`p-4 text-center border-0 bg-gradient-to-br ${stat.gradient} hover:shadow-lg transition-all duration-300`}>
                  <div className="space-y-2">
                    <div className={`w-10 h-10 mx-auto rounded-2xl bg-gradient-to-br from-${stat.color}/20 to-${stat.color}/10 flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 text-${stat.color}`} />
                    </div>
                    <div className={`text-3xl font-extralight tracking-tight text-${stat.color}`}>
                      {stat.value}
                    </div>
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 bg-muted/30 border-b">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 bg-background"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48 h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="complete">Complete</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="not-started">Not Started</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Add Task Form */}
        <AnimatePresence>
          {isAddingTask && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden px-6 pt-4"
            >
              <Card className="p-4 bg-blue-50/50 border-blue-200 border-dashed border-2">
                <div className="flex items-center gap-3">
                  <Input
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Enter task description..."
                    className="flex-1"
                    autoFocus
                  />
                  <Button 
                    size="sm" 
                    onClick={handleAddTask}
                    disabled={!newTaskText.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => {
                      setNewTaskText('');
                      setIsAddingTask(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  Press Enter to add, Escape to cancel
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Task List */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div className="w-64 h-64 mx-auto relative">
                  <ImageWithFallback
                    src={emptyStateImage}
                    alt="No tasks yet"
                    className="w-full h-full object-contain opacity-80"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-light text-gray-900">
                    {tasks.length === 0 ? 'Start Your Week' : 'No Matching Tasks'}
                  </h3>
                  <p className="text-muted-foreground max-w-md">
                    {tasks.length === 0 
                      ? 'Create your first task to start tracking your weekly priorities'
                      : 'Try adjusting your search or filter criteria'
                    }
                  </p>
                </div>
                {tasks.length === 0 && (
                  <Button 
                    onClick={() => setIsAddingTask(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Task
                  </Button>
                )}
              </motion.div>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filteredTasks.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group"
                  >
                    <Card className={`p-6 hover:shadow-lg transition-all duration-200 border-l-4 ${
                      task.status === 'complete' 
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50/30 border-l-green-500' 
                        : task.status === 'in-progress'
                        ? 'bg-gradient-to-r from-blue-50/50 to-purple-50/30 border-l-blue-500'
                        : 'bg-white border-l-gray-300'
                    }`}>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="flex-shrink-0">
                            {getStatusIcon(task.status)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <p className={`text-base font-medium leading-relaxed ${
                              task.status === 'complete' 
                                ? 'line-through text-muted-foreground' 
                                : 'text-gray-900'
                            }`}>
                              {task.text}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          {/* Status Dropdown */}
                          <Select 
                            value={task.status} 
                            onValueChange={(value: 'in-progress' | 'complete' | 'not-started') => 
                              handleStatusChange(task.id, value)
                            }
                          >
                            <SelectTrigger className="w-40 h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="not-started">
                                <div className="flex items-center gap-2">
                                  <XCircle className="w-4 h-4 text-gray-500" />
                                  Not Started
                                </div>
                              </SelectItem>
                              <SelectItem value="in-progress">
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-blue-500" />
                                  In Progress
                                </div>
                              </SelectItem>
                              <SelectItem value="complete">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                  Complete
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>

                          {/* Delete Button */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTask(task.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-9 w-9 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
