import React, { useState } from 'react';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, X, CheckCircle, Clock, AlertCircle, UserCheck, Calendar } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export type ChecklistStatus = 'todo' | 'in-progress' | 'completed' | 'waiting-approval' | 'blocked';

export interface ChecklistItem {
  id: string;
  title: string;
  status: ChecklistStatus;
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
  dueDate?: string;
  assignedTo?: string;
  recurrence?: 'none' | 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'annually';
  subtasks?: ChecklistItem[];
}

interface ChecklistComponentProps {
  items: ChecklistItem[];
  onItemsChange: (items: ChecklistItem[]) => void;
}

const statusConfig = {
  'todo': {
    label: 'To Do',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    icon: Clock
  },
  'in-progress': {
    label: 'In Progress',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    icon: Clock
  },
  'completed': {
    label: 'Completed',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    icon: CheckCircle
  },
  'waiting-approval': {
    label: 'Waiting Approval',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    icon: UserCheck
  },
  'blocked': {
    label: 'Blocked',
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    icon: AlertCircle
  }
};

export function ChecklistComponent({ items, onItemsChange }: ChecklistComponentProps) {
  const [newItemTitle, setNewItemTitle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddItem = () => {
    if (!newItemTitle.trim()) {
      toast.error('Please enter a task title');
      return;
    }

    const newItem: ChecklistItem = {
      id: Math.random().toString(36).substr(2, 9),
      title: newItemTitle.trim(),
      status: 'todo',
      completed: false,
      createdAt: new Date()
    };

    onItemsChange([...items, newItem]);
    setNewItemTitle('');
    setShowAddForm(false);
    toast.success('Task added to checklist');
  };

  const handleToggleComplete = (itemId: string, checked: boolean) => {
    const updatedItems = items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          completed: checked,
          status: checked ? 'completed' as ChecklistStatus : 'todo' as ChecklistStatus,
          completedAt: checked ? new Date() : undefined
        };
      }
      return item;
    });
    onItemsChange(updatedItems);
  };

  const handleStatusChange = (itemId: string, newStatus: ChecklistStatus) => {
    const updatedItems = items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          status: newStatus,
          completed: newStatus === 'completed',
          completedAt: newStatus === 'completed' ? new Date() : undefined
        };
      }
      return item;
    });
    onItemsChange(updatedItems);
  };

  const handleDeleteItem = (itemId: string) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    onItemsChange(updatedItems);
    toast.success('Task removed from checklist');
  };

  // 🎯 NEW: Handle due date change
  const handleDueDateChange = (itemId: string, dueDate: string) => {
    const updatedItems = items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          dueDate: dueDate || undefined
        };
      }
      return item;
    });
    onItemsChange(updatedItems);
  };

  // 🎯 NEW: Get due date color based on days remaining
  const getDueDateColor = (dueDate: string | undefined, completed: boolean) => {
    if (!dueDate || completed) return 'text-gray-500 bg-gray-100';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const daysRemaining = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining < 0) {
      // Overdue - Red
      return 'text-red-600 bg-red-50 border-red-200';
    } else if (daysRemaining === 0) {
      // Due today - Orange
      return 'text-orange-600 bg-orange-50 border-orange-200';
    } else if (daysRemaining <= 3) {
      // Due within 3 days - Yellow/Amber
      return 'text-amber-600 bg-amber-50 border-amber-200';
    } else if (daysRemaining <= 7) {
      // Due within a week - Blue
      return 'text-blue-600 bg-blue-50 border-blue-200';
    } else {
      // More than a week - Green
      return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  // 🎯 NEW: Format due date display
  const formatDueDate = (dueDate: string | undefined) => {
    if (!dueDate) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const daysRemaining = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining < 0) {
      return `${Math.abs(daysRemaining)}d overdue`;
    } else if (daysRemaining === 0) {
      return 'Due today';
    } else if (daysRemaining === 1) {
      return 'Due tomorrow';
    } else if (daysRemaining <= 7) {
      return `${daysRemaining}d left`;
    } else {
      return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  // Group items by status for better organization
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.status]) {
      acc[item.status] = [];
    }
    acc[item.status].push(item);
    return acc;
  }, {} as Record<ChecklistStatus, ChecklistItem[]>);

  // Order of status display
  const statusOrder: ChecklistStatus[] = ['todo', 'in-progress', 'waiting-approval', 'blocked', 'completed'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Campaign Checklist</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAddForm(!showAddForm)}
          className="h-7 px-2 text-xs"
        >
          <Plus className="h-3 w-3 mr-1" />
          Add Task
        </Button>
      </div>

      {/* Add new item form */}
      {showAddForm && (
        <div className="border rounded-lg p-3 bg-gray-50">
          <div className="space-y-3">
            <Input
              placeholder="Enter task title..."
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddItem();
                } else if (e.key === 'Escape') {
                  setShowAddForm(false);
                  setNewItemTitle('');
                }
              }}
              className="text-sm"
              autoFocus
            />
            <div className="flex items-center justify-end space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setNewItemTitle('');
                }}
                className="h-7 px-2 text-xs"
              >
                Cancel
              </Button>
              <button
                onClick={handleAddItem}
                className="h-7 px-3 text-xs bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-md font-medium transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checklist items */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-4 text-gray-500 text-sm">
            No tasks in checklist yet
          </div>
        ) : (
          statusOrder.map(status => {
            const statusItems = groupedItems[status] || [];
            if (statusItems.length === 0) return null;

            return (
              <div key={status}>
                {/* Status Group Header - only show if there are multiple statuses */}
                {Object.keys(groupedItems).length > 1 && (
                  <div className="text-xs font-medium text-gray-600 mb-2 px-1">
                    {statusConfig[status].label} ({statusItems.length})
                  </div>
                )}
                
                {statusItems.map(item => {
                  const StatusIcon = statusConfig[item.status].icon;
                  
                  return (
                    <div key={item.id} className="flex items-center space-x-3 group">
                      {/* Checkbox */}
                      <Checkbox
                        checked={item.completed}
                        onCheckedChange={(checked) => 
                          handleToggleComplete(item.id, checked as boolean)
                        }
                        className="mt-0.5"
                      />

                      {/* Task title */}
                      <div className={`flex-1 text-sm ${
                        item.completed ? 'line-through text-gray-500' : ''
                      }`}>
                        {item.title}
                      </div>

                      {/* 🎯 NEW: Due Date Badge/Picker */}
                      <div className="relative">
                        {item.dueDate ? (
                          <div className="flex items-center gap-1">
                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${getDueDateColor(item.dueDate, item.completed)}`}>
                              {formatDueDate(item.dueDate)}
                            </span>
                            <input
                              type="date"
                              value={item.dueDate}
                              onChange={(e) => handleDueDateChange(item.id, e.target.value)}
                              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              title="Change due date"
                            />
                          </div>
                        ) : (
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-blue-500"
                              title="Set due date"
                            >
                              <Calendar className="h-3 w-3" />
                            </Button>
                            <input
                              type="date"
                              onChange={(e) => handleDueDateChange(item.id, e.target.value)}
                              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              title="Set due date"
                            />
                          </div>
                        )}
                      </div>

                      {/* Status dropdown */}
                      <Select
                        value={item.status}
                        onValueChange={(value) => 
                          handleStatusChange(item.id, value as ChecklistStatus)
                        }
                      >
                        <SelectTrigger className="w-[120px] h-7 text-xs border-none shadow-none hover:bg-gray-100">
                          <div className="flex items-center space-x-1">
                            <StatusIcon className={`h-3 w-3 ${statusConfig[item.status].color}`} />
                            <span className={statusConfig[item.status].color}>
                              {statusConfig[item.status].label}
                            </span>
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusConfig).map(([status, config]) => {
                            const Icon = config.icon;
                            return (
                              <SelectItem key={status} value={status} className="text-xs">
                                <div className="flex items-center space-x-2">
                                  <Icon className={`h-3 w-3 ${config.color}`} />
                                  <span>{config.label}</span>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>

                      {/* Delete button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteItem(item.id)}
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Summary stats */}
      {items.length > 0 && (
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <span>
              {items.filter(item => item.completed).length} of {items.length} completed
            </span>
            <div className="flex items-center space-x-2">
              {items.filter(item => item.status === 'waiting-approval').length > 0 && (
                <span className="text-orange-600">
                  {items.filter(item => item.status === 'waiting-approval').length} awaiting approval
                </span>
              )}
              {items.filter(item => item.status === 'blocked').length > 0 && (
                <span className="text-red-600">
                  {items.filter(item => item.status === 'blocked').length} blocked
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}