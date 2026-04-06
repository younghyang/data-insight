import React, { useState, useImperativeHandle, forwardRef, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Copy, Plus, ChevronRight, ChevronDown, MoreVertical, Minimize2, Trash2, Repeat, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskItem {
  id: string;
  text: string;
  completed: boolean;
  status?: 'In Progress' | 'In Review' | 'Blocked';
  frequency?: 'none' | 'daily' | 'weekly' | 'monthly' | 'quarterly';
  dueDate?: Date;
  subtasks?: TaskItem[];
}

interface TaskChecklistProps {
  items: TaskItem[];
  onItemsChange: (items: TaskItem[]) => void;
  onMinimize?: () => void;
  hideHeader?: boolean;
}

export interface TaskChecklistRef {
  triggerAddTask: () => void;
}

export const TaskChecklist = forwardRef<TaskChecklistRef, TaskChecklistProps>(({ 
  items, 
  onItemsChange,
  onMinimize,
  hideHeader
}, ref) => {
  const [newItemText, setNewItemText] = useState('');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [addingSubtaskTo, setAddingSubtaskTo] = useState<string | null>(null);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);
  const [frequencyMenuOpen, setFrequencyMenuOpen] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const subtaskTextareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    triggerAddTask: () => {
      setIsAddingItem(true);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 50);
    }
  }));

  // 🎯 CRITICAL FIX: Click outside to close menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Close status menu if clicking outside
      if (statusMenuOpen && !target.closest('.status-menu-container') && !target.closest('button[title="Set status"]')) {
        setStatusMenuOpen(null);
      }
      
      // Close frequency menu if clicking outside
      if (frequencyMenuOpen && !target.closest('.frequency-menu-container') && !target.closest('button[title="Set frequency"]')) {
        setFrequencyMenuOpen(null);
      }
    };

    // Add event listener
    document.addEventListener('mousedown', handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [statusMenuOpen, frequencyMenuOpen]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [newItemText]);

  useEffect(() => {
    if (subtaskTextareaRef.current) {
      subtaskTextareaRef.current.style.height = 'auto';
      subtaskTextareaRef.current.style.height = subtaskTextareaRef.current.scrollHeight + 'px';
    }
  }, [newSubtaskText]);

  const toggleExpanded = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const handleToggleItem = (id: string, parentId?: string) => {
    const toggleInArray = (tasks: TaskItem[]): TaskItem[] => {
      return tasks.map(item => {
        if (item.id === id) {
          return { ...item, completed: !item.completed };
        }
        if (item.subtasks) {
          return { ...item, subtasks: toggleInArray(item.subtasks) };
        }
        return item;
      });
    };
    onItemsChange(toggleInArray(items));
  };

  const handleSetStatus = (id: string, status: 'In Progress' | 'In Review' | 'Blocked' | undefined) => {
    const updateStatusInArray = (tasks: TaskItem[]): TaskItem[] => {
      return tasks.map(item => {
        if (item.id === id) {
          return { ...item, status };
        }
        if (item.subtasks) {
          return { ...item, subtasks: updateStatusInArray(item.subtasks) };
        }
        return item;
      });
    };
    onItemsChange(updateStatusInArray(items));
    // 🎯 FIXED: Close the menu after setting status
    setStatusMenuOpen(null);
  };

  const handleSetFrequency = (id: string, frequency: 'none' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | undefined) => {
    const updateFrequencyInArray = (tasks: TaskItem[]): TaskItem[] => {
      return tasks.map(item => {
        if (item.id === id) {
          return { ...item, frequency };
        }
        if (item.subtasks) {
          return { ...item, subtasks: updateFrequencyInArray(item.subtasks) };
        }
        return item;
      });
    };
    onItemsChange(updateFrequencyInArray(items));
    setFrequencyMenuOpen(null);
  };

  const handleSetDueDate = (id: string, dueDate: Date | undefined) => {
    const updateDueDateInArray = (tasks: TaskItem[]): TaskItem[] => {
      return tasks.map(item => {
        if (item.id === id) {
          return { ...item, dueDate };
        }
        if (item.subtasks) {
          return { ...item, subtasks: updateDueDateInArray(item.subtasks) };
        }
        return item;
      });
    };
    onItemsChange(updateDueDateInArray(items));
    setStatusMenuOpen(null);
  };

  const handleDeleteTask = (id: string) => {
    const deleteFromArray = (tasks: TaskItem[]): TaskItem[] => {
      return tasks
        .filter(item => item.id !== id)
        .map(item => {
          if (item.subtasks) {
            return { ...item, subtasks: deleteFromArray(item.subtasks) };
          }
          return item;
        });
    };
    onItemsChange(deleteFromArray(items));
  };

  const handleAddItem = () => {
    if (newItemText.trim()) {
      const newItem: TaskItem = {
        id: Date.now().toString(),
        text: newItemText.trim(),
        completed: false,
        subtasks: []
      };
      onItemsChange([...items, newItem]);
      setNewItemText('');
      setIsAddingItem(false);
    }
  };

  const handleAddSubtask = (parentId: string) => {
    console.log('handleAddSubtask called', { parentId, newSubtaskText, items });
    if (newSubtaskText.trim()) {
      const addSubtaskToArray = (tasks: TaskItem[]): TaskItem[] => {
        return tasks.map(item => {
          if (item.id === parentId) {
            const newSubtask: TaskItem = {
              id: `${Date.now()}-${Math.random()}`,
              text: newSubtaskText.trim(),
              completed: false
            };
            console.log('Adding subtask to parent', { parentId, newSubtask });
            return {
              ...item,
              subtasks: [...(item.subtasks || []), newSubtask]
            };
          }
          if (item.subtasks) {
            return { ...item, subtasks: addSubtaskToArray(item.subtasks) };
          }
          return item;
        });
      };
      const updatedItems = addSubtaskToArray(items);
      console.log('Updated items:', updatedItems);
      onItemsChange(updatedItems);
      setNewSubtaskText('');
      setAddingSubtaskTo(null);
      // Auto-expand the parent task
      setExpandedTasks(prev => new Set([...prev, parentId]));
    } else {
      console.log('Subtask text is empty');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddItem();
    } else if (e.key === 'Escape') {
      setIsAddingItem(false);
      setNewItemText('');
    }
  };

  const handleSubtaskKeyPress = (e: React.KeyboardEvent, parentId: string) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddSubtask(parentId);
    } else if (e.key === 'Escape') {
      setAddingSubtaskTo(null);
      setNewSubtaskText('');
    }
  };

  const countTotalTasks = (tasks: TaskItem[]): number => {
    return tasks.reduce((count, task) => {
      return count + 1 + (task.subtasks ? countTotalTasks(task.subtasks) : 0);
    }, 0);
  };

  const countCompletedTasks = (tasks: TaskItem[]): number => {
    return tasks.reduce((count, task) => {
      const thisCount = task.completed ? 1 : 0;
      const subtaskCount = task.subtasks ? countCompletedTasks(task.subtasks) : 0;
      return count + thisCount + subtaskCount;
    }, 0);
  };

  const completedCount = countCompletedTasks(items);
  const totalCount = countTotalTasks(items);

  // 🎯 Get due date color based on urgency
  const getDueDateColor = (dueDate: Date) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'text-red-600 bg-red-50'; // Overdue
    if (diffDays === 0) return 'text-orange-600 bg-orange-50'; // Today
    if (diffDays <= 3) return 'text-amber-600 bg-amber-50'; // Within 3 days
    if (diffDays <= 7) return 'text-blue-600 bg-blue-50'; // Within 7 days
    return 'text-green-600 bg-green-50'; // More than 7 days
  };

  const renderTask = (item: TaskItem, depth: number = 0) => {
    const hasSubtasks = item.subtasks && item.subtasks.length > 0;
    const isExpanded = expandedTasks.has(item.id);
    const isAddingSubtask = addingSubtaskTo === item.id;
    const isStatusMenuOpen = statusMenuOpen === item.id;
    const isFrequencyMenuOpen = frequencyMenuOpen === item.id;

    return (
      <div key={item.id} className="relative">
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className={`flex items-center gap-3 py-2.5 hover:bg-slate-50/50 -mx-2 px-2 rounded transition-colors group ${
            depth > 0 ? 'ml-8' : ''
          }`}
        >
          {/* Expand/Collapse Button */}
          {depth === 0 && (
            <button
              onClick={() => toggleExpanded(item.id)}
              className={`shrink-0 transition-opacity ${
                hasSubtasks ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {hasSubtasks && isExpanded ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
            </button>
          )}

          {/* Checkbox */}
          <Checkbox
            checked={item.completed}
            onCheckedChange={() => handleToggleItem(item.id)}
            className={`${depth > 0 ? 'w-4 h-4' : 'w-5 h-5'} !aspect-square border-slate-300 data-[state=checked]:bg-[#3B82F6] data-[state=checked]:border-[#3B82F6] shrink-0 rounded-sm`}
          />

          {/* Task Text */}
          <div
            className={`flex-1 min-w-0 ${depth > 0 ? 'text-sm' : 'text-base'} leading-relaxed break-words ${
              item.completed ? 'line-through text-slate-400' : 'text-slate-900'
            }`}
          >
            {item.text}
          </div>

          {/* Due Date Badge (if present) */}
          {!item.completed && item.dueDate && (
            <div
              className={`px-2.5 py-1 text-xs font-medium rounded shrink-0 flex items-center gap-1 ${getDueDateColor(item.dueDate)}`}
              title="Due date"
            >
              <CalendarIcon className="h-3 w-3" />
              {new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
          )}

          {/* Frequency Badge (if present) - clickable to open menu */}
          {!item.completed && item.frequency && item.frequency !== 'none' && (
            <button
              onClick={() => setFrequencyMenuOpen(isFrequencyMenuOpen ? null : item.id)}
              className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1"
              title="Recurring task"
            >
              <Repeat className="h-3 w-3" />
              {item.frequency.charAt(0).toUpperCase() + item.frequency.slice(1)}
            </button>
          )}

          {/* Frequency Set Button (if not set) - always visible */}
          {!item.completed && (!item.frequency || item.frequency === 'none') && (
            <button
              onClick={() => setFrequencyMenuOpen(isFrequencyMenuOpen ? null : item.id)}
              className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
              title="Set frequency"
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Status Tag (if present) - clickable to open menu */}
          {!item.completed && (
            <>
              {item.status && item.status !== 'To Do' ? (
                <button
                  onClick={() => setStatusMenuOpen(isStatusMenuOpen ? null : item.id)}
                  className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded shrink-0 hover:bg-slate-200 transition-colors"
                >
                  {item.status}
                </button>
              ) : (
                <button
                  onClick={() => setStatusMenuOpen(isStatusMenuOpen ? null : item.id)}
                  className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
                  title="Set status"
                >
                  <MoreVertical className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}

          {/* Add Subtask Button - always visible */}
          {depth === 0 && !item.completed && (
            <button
              onClick={() => {
                setAddingSubtaskTo(item.id);
                setTimeout(() => {
                  subtaskTextareaRef.current?.focus();
                }, 50);
              }}
              className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
              title="Add subtask"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Delete Button - always visible */}
          <button
            onClick={() => handleDeleteTask(item.id)}
            className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        {/* Status Dropdown Menu */}
        {isStatusMenuOpen && !item.completed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-2 top-full mt-1 z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] status-menu-container"
          >
            <button
              onClick={() => handleSetStatus(item.id, 'In Progress')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              In Progress
            </button>
            <button
              onClick={() => handleSetStatus(item.id, 'In Review')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              In Review
            </button>
            <button
              onClick={() => handleSetStatus(item.id, 'Blocked')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Blocked
            </button>
            <div className="border-t border-slate-200 my-1" />
            <button
              onClick={() => handleSetDueDate(item.id, new Date())}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Due: Today
            </button>
            <button
              onClick={() => {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                handleSetDueDate(item.id, tomorrow);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Due: Tomorrow
            </button>
            <button
              onClick={() => {
                const nextWeek = new Date();
                nextWeek.setDate(nextWeek.getDate() + 7);
                handleSetDueDate(item.id, nextWeek);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Due: Next Week
            </button>
            {(item.status || item.dueDate) && (
              <>
                <div className="border-t border-slate-200 my-1" />
                {item.status && (
                  <button
                    onClick={() => handleSetStatus(item.id, undefined)}
                    className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    Clear status
                  </button>
                )}
                {item.dueDate && (
                  <button
                    onClick={() => handleSetDueDate(item.id, undefined)}
                    className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    Clear due date
                  </button>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* Frequency Dropdown Menu */}
        {isFrequencyMenuOpen && !item.completed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-2 top-full mt-1 z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] frequency-menu-container"
          >
            <button
              onClick={() => handleSetFrequency(item.id, 'daily')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Daily
            </button>
            <button
              onClick={() => handleSetFrequency(item.id, 'weekly')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Weekly
            </button>
            <button
              onClick={() => handleSetFrequency(item.id, 'monthly')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Monthly
            </button>
            <button
              onClick={() => handleSetFrequency(item.id, 'quarterly')}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Quarterly
            </button>
            {item.frequency && (
              <>
                <div className="border-t border-slate-200 my-1" />
                <button
                  onClick={() => handleSetFrequency(item.id, undefined)}
                  className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Clear frequency
                </button>
              </>
            )}
          </motion.div>
        )}

        {/* Subtasks */}
        {hasSubtasks && isExpanded && (
          <div className="ml-6">
            {item.subtasks!.map(subtask => renderTask(subtask, depth + 1))}
          </div>
        )}

        {/* Add Subtask Input */}
        {isAddingSubtask && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="ml-14 mr-2 mb-2 flex items-start gap-2"
          >
            <textarea
              ref={subtaskTextareaRef}
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              onKeyDown={(e) => handleSubtaskKeyPress(e, item.id)}
              placeholder="Enter subtask..."
              rows={1}
              className="flex-1 min-h-[32px] px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent resize-none overflow-hidden"
              autoFocus
            />
            <Button
              size="sm"
              onClick={() => handleAddSubtask(item.id)}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-8 px-3 text-xs shrink-0"
            >
              Add
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setAddingSubtaskTo(null);
                setNewSubtaskText('');
              }}
              className="h-8 px-2 text-xs shrink-0"
            >
              Cancel
            </Button>
          </motion.div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-normal text-slate-900">Task Checklist</h3>
            <span className="text-sm text-slate-500">{completedCount}/{totalCount}</span>
          </div>
          {onMinimize && (
            <button
              onClick={onMinimize}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              title="Minimize"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Progress Dots */}
      {!hideHeader && (
        <div className="flex items-center gap-1">
          {Array.from({ length: totalCount }).map((_, index) => (
            <div
              key={index}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                index < completedCount ? 'bg-[#3B82F6]' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      )}

      {/* Task List */}
      <div className="space-y-0">
        <AnimatePresence>
          {items.map((item) => renderTask(item))}
        </AnimatePresence>

        {/* Empty State */}
        {items.length === 0 && !isAddingItem && (
          <div className="text-center py-6 text-slate-400 border border-slate-200 rounded-lg bg-slate-50">
            <p className="text-sm">No tasks yet</p>
          </div>
        )}
      </div>

      {/* Add Item Input (inline when active) */}
      {isAddingItem ? (
        <div className="flex items-start gap-2 pt-2">
          <textarea
            ref={textareaRef}
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Enter task name..."
            rows={1}
            className="flex-1 min-h-[36px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent resize-none overflow-hidden"
            autoFocus
          />
          <Button
            size="sm"
            onClick={handleAddItem}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-9 px-4 shrink-0"
          >
            Add
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setIsAddingItem(false);
              setNewItemText('');
            }}
            className="h-9 px-3 shrink-0"
          >
            Cancel
          </Button>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingItem(true)}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors pt-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add checklist item</span>
        </button>
      )}
    </div>
  );
});

TaskChecklist.displayName = 'TaskChecklist';
