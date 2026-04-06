import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { CheckSquare, Plus, Calendar, Clock, AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { TaskDialog, TaskData } from './TaskDialog';
import { motion, AnimatePresence } from 'motion/react';

interface TaskRowProps {
  tasks: TaskData[];
  onTaskCreate: (task: TaskData) => void;
  onTaskUpdate: (task: TaskData) => void;
  onTaskDelete: (taskId: string) => void;
}

const priorityColors = {
  low: 'bg-slate-100 text-slate-700 border-slate-300',
  medium: 'bg-blue-100 text-blue-700 border-blue-300', 
  high: 'bg-orange-100 text-orange-700 border-orange-300',
  urgent: 'bg-red-100 text-red-700 border-red-300'
};

const statusColors = {
  pending: 'bg-gray-100 text-gray-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700'
};

const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case 'urgent': return <AlertTriangle className="w-3 h-3" />;
    case 'high': return <AlertTriangle className="w-3 h-3" />;
    case 'medium': return <CheckSquare className="w-3 h-3" />;
    default: return <Clock className="w-3 h-3" />;
  }
};

const getTaskProgress = (tasks: TaskData[]) => {
  if (tasks.length === 0) return 0;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  return (completedTasks / tasks.length) * 100;
};

const getDaysUntilDue = (dueDate: Date) => {
  const now = new Date();
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export function TaskRow({ tasks, onTaskCreate, onTaskUpdate, onTaskDelete }: TaskRowProps) {
  const [editingTask, setEditingTask] = useState<TaskData | null>(null);

  const progress = getTaskProgress(tasks);
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const overdueTasks = tasks.filter(task => 
    task.status !== 'completed' && getDaysUntilDue(task.dueDate) < 0
  ).length;
  const upcomingTasks = tasks.filter(task => 
    task.status !== 'completed' && getDaysUntilDue(task.dueDate) <= 3 && getDaysUntilDue(task.dueDate) >= 0
  ).length;

  const handleTaskEdit = (task: TaskData) => {
    setEditingTask(task);
  };

  const handleTaskUpdate = (task: TaskData) => {
    onTaskUpdate(task);
    setEditingTask(null);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    // Sort by status (pending/in-progress first, then completed)
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    
    // Then by due date
    return a.dueDate.getTime() - b.dueDate.getTime();
  });

  return (
    <div className="space-y-3">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-4 h-4 text-primary" />
            <h3 className="font-medium text-sm">Action Items</h3>
            {tasks.length > 0 && (
              <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                {completedTasks}/{tasks.length}
              </Badge>
            )}
          </div>
          
          {/* Quick Stats */}
          <div className="flex items-center space-x-2">
            {overdueTasks > 0 && (
              <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                {overdueTasks} overdue
              </Badge>
            )}
            {upcomingTasks > 0 && (
              <Badge variant="outline" className="text-xs px-1.5 py-0.5 bg-orange-50 text-orange-700 border-orange-200">
                {upcomingTasks} due soon
              </Badge>
            )}
          </div>
        </div>

        <TaskDialog
          trigger={
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white h-7 px-2 text-xs"
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Task
            </Button>
          }
          onTaskCreate={onTaskCreate}
          editingTask={null}
        />
      </div>

      {/* Progress Bar */}
      {tasks.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Overall Progress</span>
            <span>{progress.toFixed(0)}% Complete</span>
          </div>
          <Progress 
            value={progress} 
            className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-secondary"
          />
        </div>
      )}

      {/* Tasks List */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <CheckSquare className="w-6 h-6 mx-auto mb-1 opacity-50" />
            <div className="text-xs">No tasks yet</div>
          </div>
        ) : (
          <AnimatePresence>
            {sortedTasks.map((task) => {
              const daysUntil = getDaysUntilDue(task.dueDate);
              const isOverdue = task.status !== 'completed' && daysUntil < 0;
              const isDueSoon = task.status !== 'completed' && daysUntil <= 3 && daysUntil >= 0;

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card 
                    className={`p-2 hover:shadow-sm transition-all duration-200 cursor-pointer group border-l-2 ${
                      task.status === 'completed' 
                        ? 'bg-green-50/50 border-l-green-400 opacity-75' 
                        : isOverdue 
                        ? 'bg-red-50/50 border-l-red-400' 
                        : isDueSoon 
                        ? 'bg-orange-50/50 border-l-orange-400'
                        : 'bg-background border-l-primary'
                    }`}
                    onClick={() => handleTaskEdit(task)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 min-w-0 flex-1">
                        {/* Priority & Status */}
                        <div className="flex items-center space-x-1">
                          <Badge className={`border text-xs px-1 py-0 ${priorityColors[task.priority]}`}>
                            <div className="flex items-center gap-1">
                              {getPriorityIcon(task.priority)}
                              <span className="text-xs">{task.priority}</span>
                            </div>
                          </Badge>
                          <Badge className={`text-xs px-1 py-0 ${statusColors[task.status]}`}>
                            {task.status === 'in-progress' ? 'in progress' : task.status}
                          </Badge>
                        </div>

                        {/* Task Title */}
                        <h4 className={`font-medium text-xs truncate ${
                          task.status === 'completed' ? 'line-through text-muted-foreground' : ''
                        }`}>
                          {task.title}
                        </h4>
                      </div>

                      {/* Due Date & Actions */}
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          <span className={
                            isOverdue ? 'text-red-600 font-medium' :
                            isDueSoon ? 'text-orange-600 font-medium' : ''
                          }>
                            {daysUntil === 0 ? 'Today' :
                             daysUntil === 1 ? 'Tomorrow' :
                             daysUntil > 0 ? `${daysUntil}d` :
                             `${Math.abs(daysUntil)}d overdue`}
                          </span>
                        </div>

                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTaskEdit(task);
                            }}
                            className="h-6 w-6 p-0"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTaskDelete(task.id);
                            }}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Task Description (if exists) */}
                    {task.description && (
                      <div className="mt-1 pl-0">
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {task.description}
                        </p>
                      </div>
                    )}

                    {/* Tags */}
                    {task.tags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {task.tags.slice(0, 3).map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 3 && (
                          <span className="text-xs text-muted-foreground">+{task.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Edit Task Dialog */}
      {editingTask && (
        <TaskDialog
          trigger={<Button style={{ display: 'none' }} />}
          onTaskCreate={() => {}}
          onTaskUpdate={handleTaskUpdate}
          editingTask={editingTask}
        />
      )}
    </div>
  );
}