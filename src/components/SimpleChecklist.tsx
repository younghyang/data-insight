import React, { useState, useEffect, useImperativeHandle, forwardRef, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarComponent } from './ui/calendar';
import { CheckSquare, Plus, X, Trash2, Calendar, User, Repeat } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  description?: string;
  dueDate?: string;
  assignedTo?: string;
  recurrence?: 'none' | 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'annually';
}

interface SimpleChecklistProps {
  items: ChecklistItem[];
  onItemsChange: (items: ChecklistItem[]) => void;
  title?: string;
  hideButtons?: boolean;
}

export interface SimpleChecklistRef {
  triggerAddTask: () => void;
}

export const SimpleChecklist = forwardRef<SimpleChecklistRef, SimpleChecklistProps>(({ 
  items, 
  onItemsChange, 
  title = "Action Items",
  hideButtons = false
}, ref) => {
  const [newItemText, setNewItemText] = useState('');
  const [isAddingItem, setIsAddingItem] = useState(false);
  
  // Expose triggerAddTask to parent via ref
  useImperativeHandle(ref, () => ({
    triggerAddTask: () => setIsAddingItem(true)
  }));
  
  // Custom options state
  const [customMembers, setCustomMembers] = useState<string[]>([]);
  
  // Dialog states
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [newMemberValue, setNewMemberValue] = useState('');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  
  // Track expanded state for each item by ID
  const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});

  const handleToggleItem = (id: string) => {
    const updatedItems = items.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    onItemsChange(updatedItems);
  };

  const handleAddItem = () => {
    if (newItemText.trim()) {
      const newItem: ChecklistItem = {
        id: Date.now().toString(),
        text: newItemText.trim(),
        completed: false
      };
      onItemsChange([newItem, ...items]);
      setNewItemText('');
      setIsAddingItem(false);
    }
  };

  const handleDeleteItem = (id: string) => {
    const updatedItems = items.filter(item => item.id !== id);
    onItemsChange(updatedItems);
  };

  const handleUpdateItem = (id: string, updates: Partial<ChecklistItem>) => {
    const updatedItems = items.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    onItemsChange(updatedItems);
  };

  const handleDueDateChange = (itemId: string, value: string) => {
    handleUpdateItem(itemId, { dueDate: value });
  };

  const handleMemberChange = (itemId: string, value: string) => {
    if (value === 'add-new') {
      setActiveItemId(itemId);
      setShowMemberDialog(true);
    } else {
      handleUpdateItem(itemId, { assignedTo: value });
    }
  };

  const handleAddCustomMember = () => {
    if (newMemberValue.trim()) {
      setCustomMembers([...customMembers, newMemberValue.trim()]);
      if (activeItemId) {
        handleUpdateItem(activeItemId, { assignedTo: newMemberValue.trim() });
      }
      setNewMemberValue('');
      setShowMemberDialog(false);
      setActiveItemId(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem();
    } else if (e.key === 'Escape') {
      setNewItemText('');
      setIsAddingItem(false);
    }
  };

  const completedCount = items.filter(item => item.completed).length;

  // Team member options
  const teamMembers = [
    { value: 'me', label: 'Me' },
    { value: 'sarah', label: 'Sarah' },
    { value: 'mike', label: 'Mike' },
    { value: 'jessica', label: 'Jessica' },
    { value: 'unassigned', label: 'Unassigned' },
  ];

  // Recurrence options
  const recurrenceOptions = [
    { value: 'none', label: 'None' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'bi-weekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'annually', label: 'Annually' },
  ];

  // Helper function to get recurrence badge color
  const getRecurrenceBadgeColor = (recurrence?: string) => {
    switch (recurrence) {
      case 'daily':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'weekly':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'bi-weekly':
        return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'monthly':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'annually':
        return 'bg-pink-100 text-pink-700 border-pink-300';
      default:
        return '';
    }
  };

  // Helper function to format due date for display
  const formatDueDate = (dateString?: string) => {
    if (!dateString) return null;
    
    // Parse the date string (YYYY-MM-DD format from date input)
    const [year, month, day] = dateString.split('-').map(Number);
    const dueDate = new Date(year, month - 1, day);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = `${monthNames[dueDate.getMonth()]} ${dueDate.getDate()}, ${dueDate.getFullYear()}`;
    
    if (diffDays < 0) {
      return { text: `Due ${formattedDate} (Overdue)`, color: 'bg-red-100 text-red-700 border-red-300' };
    } else if (diffDays === 0) {
      return { text: `Due Today`, color: 'bg-red-100 text-red-700 border-red-300' };
    } else if (diffDays <= 3) {
      return { text: `Due in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`, color: 'bg-red-100 text-red-700 border-red-300' };
    } else if (diffDays <= 5) {
      return { text: `Due in ${diffDays} days`, color: 'bg-orange-100 text-orange-700 border-orange-300' };
    } else {
      return { text: `Due in ${diffDays} days`, color: 'bg-blue-100 text-blue-700 border-blue-300' };
    }
  };

  // Group tasks by assignee
  const groupedTasks = useMemo(() => {
    const groups: { [key: string]: ChecklistItem[] } = {};
    
    items.forEach(item => {
      const assignee = item.assignedTo || 'unassigned';
      if (!groups[assignee]) {
        groups[assignee] = [];
      }
      groups[assignee].push(item);
    });
    
    return groups;
  }, [items]);

  // Get display name for assignee
  const getAssigneeName = (assignee: string) => {
    if (assignee === 'unassigned') return 'Unassigned';
    const member = teamMembers.find(m => m.value === assignee);
    if (member) return member.label;
    // Check custom members
    if (customMembers.includes(assignee)) return assignee;
    return assignee.charAt(0).toUpperCase() + assignee.slice(1);
  };

  // Get assignee color for section headers
  const getAssigneeColor = (assignee: string) => {
    const colors: { [key: string]: string } = {
      'me': 'bg-blue-500',
      'sarah': 'bg-pink-500',
      'mike': 'bg-green-500',
      'jessica': 'bg-purple-500',
      'unassigned': 'bg-gray-400'
    };
    return colors[assignee] || 'bg-indigo-500';
  };

  return (
    <div className="space-y-0">
      {/* Action Buttons - Only show if not hidden */}
      {!hideButtons && !isAddingItem && items.length > 0 && (
        <div className="flex items-center justify-between mb-3">
          {/* First assignee header on the left */}
          {Object.entries(groupedTasks)[0] && (() => {
            const [assignee, assigneeTasks] = Object.entries(groupedTasks)[0];
            const completedInGroup = assigneeTasks.filter((t: ChecklistItem) => t.completed).length;
            return (
              <div className="px-2 pb-2 border-b border-slate-200 flex-1">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg ${getAssigneeColor(assignee)} flex items-center justify-center text-white font-bold text-sm shadow-md ring-1 ring-white`}>
                    {getAssigneeName(assignee).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-800">
                      {getAssigneeName(assignee)}
                    </h4>
                    <Badge variant="outline" className="text-[10px] font-semibold bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 text-blue-700 px-1.5 py-0">
                      {completedInGroup}/{assigneeTasks.length}
                    </Badge>
                  </div>
                </div>
              </div>
            );
          })()}
          
          {/* Add Task button on the right */}
          <Button 
            size="sm" 
            onClick={() => setIsAddingItem(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all ml-3 px-3 h-7 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Task
          </Button>
        </div>
      )}

      {!hideButtons && !isAddingItem && items.length === 0 && (
        <div className="flex justify-end mb-2">
          <Button 
            size="sm" 
            onClick={() => setIsAddingItem(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all px-3 h-7 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Task
          </Button>
        </div>
      )}

      {/* Add New Item */}
      <AnimatePresence>
        {isAddingItem && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-3"
          >
            <Card className="p-4 bg-slate-50/50 border-2 border-[#06b6d4]/20 hover:border-[#06b6d4]/40 transition-all">
              <div className="space-y-3">
                {/* Task Input */}
                <div className="flex items-center gap-2">
                  <Input
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Enter task description..."
                    className="flex-1 h-10 text-sm border-slate-200 focus:border-[#06b6d4] focus:ring-2 focus:ring-[#06b6d4]/20 bg-white"
                    autoFocus
                  />
                  <Button 
                    size="sm" 
                    onClick={handleAddItem}
                    disabled={!newItemText.trim()}
                    className="h-10 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => {
                      setNewItemText('');
                      setIsAddingItem(false);
                    }}
                    className="h-10 px-3 hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Keyboard Shortcuts Hint */}
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <kbd className="px-2 py-0.5 bg-white border border-slate-300 rounded text-xs font-mono shadow-sm">Enter</kbd>
                  <span>to add</span>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-300 rounded text-xs font-mono shadow-sm">Esc</kbd>
                  <span>to cancel</span>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checklist Items */}
      <div className="space-y-0">
        {items.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <CheckSquare className="w-5 h-5 mx-auto mb-1.5 opacity-50" />
            <div className="text-[10px]">No action items yet</div>
            <div className="text-[10px]">Click "Add Item" to get started</div>
          </div>
        ) : (
          <div className="space-y-0">
            {Object.entries(groupedTasks).map(([assignee, assigneeTasks], index) => {
              const completedInGroup = assigneeTasks.filter(t => t.completed).length;
              return (
                <div key={assignee} className={`space-y-1.5 ${index > 0 ? 'mt-3' : ''}`}>
                  {/* Assignee Section Header - Skip first one only if buttons are shown (since it's in the top bar) */}
                  {(hideButtons || index > 0) && (
                    <div className="px-2 pb-2 border-b border-slate-200 mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg ${getAssigneeColor(assignee)} flex items-center justify-center text-white font-bold text-sm shadow-md ring-1 ring-white`}>
                          {getAssigneeName(assignee).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-800">
                            {getAssigneeName(assignee)}
                          </h4>
                          <Badge variant="outline" className="text-[10px] font-semibold bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 text-blue-700 px-1.5 py-0">
                            {completedInGroup}/{assigneeTasks.length}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tasks for this assignee */}
                  <AnimatePresence>
                    {assigneeTasks.map((item) => {
                      const hasSecondaryInfo = item.description || (item.recurrence && item.recurrence !== 'none');
                      
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="group"
                        >
                          <div className={`py-2.5 px-3 transition-all duration-200 border-b border-slate-100 hover:bg-slate-50/50 ${ 
                            item.completed ? 'opacity-50' : ''
                          }`}>
                            {/* Compact Row: Checkbox | Task | Assignee | Due Date | Actions */}
                            <div className="flex items-center gap-3">
                              {/* Checkbox */}
                              <div className="flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                                <Checkbox
                                  checked={item.completed}
                                  onCheckedChange={() => handleToggleItem(item.id)}
                                  className="!w-4 !h-4 !min-w-[16px] !min-h-[16px] !max-w-[16px] !max-h-[16px] border-2 border-slate-300 data-[state=checked]:bg-[#3B82F6] data-[state=checked]:border-[#3B82F6]"
                                />
                              </div>
                              
                              {/* Task Name - Editable inline with auto-resize */}
                              <textarea
                                value={item.text}
                                onChange={(e) => {
                                  handleUpdateItem(item.id, { text: e.target.value });
                                  e.target.style.height = 'auto';
                                  e.target.style.height = e.target.scrollHeight + 'px';
                                }}
                                onFocus={(e) => {
                                  e.target.style.height = 'auto';
                                  e.target.style.height = e.target.scrollHeight + 'px';
                                }}
                                className={`flex-1 text-sm bg-transparent border-none outline-none focus:outline-none px-0 py-0.5 resize-none overflow-hidden min-h-[20px] leading-5 ${
                                  item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                                }`}
                                placeholder="Task name"
                                rows={1}
                              />
                              
                              {/* Status Badges - Compact pills */}
                              <div className="flex items-center gap-2 shrink-0">
                                {/* Assignee Badge */}
                                <Select 
                                  value={item.assignedTo || ''} 
                                  onValueChange={(value) => handleMemberChange(item.id, value)}
                                >
                                  <SelectTrigger className="h-6 w-[90px] text-xs bg-slate-100 hover:bg-slate-200 border-0 focus:ring-1 focus:ring-[#06b6d4] px-2 gap-1">
                                    <div className="flex items-center gap-1 flex-1 min-w-0">
                                      <User className="w-3 h-3 text-slate-500 shrink-0" />
                                      <SelectValue placeholder="Assign" />
                                    </div>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {teamMembers.map(member => (
                                      <SelectItem key={member.value} value={member.value} className="text-xs">
                                        {member.label}
                                      </SelectItem>
                                    ))}
                                    {customMembers.map(member => (
                                      <SelectItem key={member} value={member} className="text-xs">
                                        {member}
                                      </SelectItem>
                                    ))}
                                    <SelectItem value="add-new" className="text-xs font-medium text-[#06b6d4]">+ Add</SelectItem>
                                  </SelectContent>
                                </Select>
                                
                                {/* Due Date Popover */}
                                <Popover>
                                  <PopoverTrigger asChild>
                                    {item.dueDate ? (
                                      <Badge 
                                        variant="outline" 
                                        className={`text-xs h-6 w-[90px] justify-start px-2 py-0 cursor-pointer hover:opacity-80 transition-all ${
                                          (() => {
                                            const dueDateInfo = formatDueDate(item.dueDate);
                                            return dueDateInfo ? dueDateInfo.color : 'bg-slate-100 text-slate-700 border-slate-300';
                                          })()
                                        }`}
                                      >
                                        <Calendar className="w-3 h-3 mr-1 shrink-0" />
                                        <span className="truncate leading-none">
                                          {(() => {
                                            const dueDateInfo = formatDueDate(item.dueDate);
                                            return dueDateInfo ? dueDateInfo.text.replace('Due in ', '').replace(' days', 'd').replace(' day', 'd') : 'Set';
                                          })()}
                                        </span>
                                      </Badge>
                                    ) : (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                                        title="Set due date"
                                      >
                                        <Calendar className="w-3 h-3" />
                                      </Button>
                                    )}
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <CalendarComponent
                                      mode="single"
                                      selected={item.dueDate ? new Date(item.dueDate) : undefined}
                                      onSelect={(date) => {
                                        if (date) {
                                          const formattedDate = date.toISOString().split('T')[0];
                                          handleUpdateItem(item.id, { dueDate: formattedDate });
                                        }
                                      }}
                                      className="rounded-md"
                                    />
                                    {/* Clear Due Date */}
                                    {item.dueDate && (
                                      <div className="border-t border-slate-200">
                                        <button
                                          onClick={() => handleUpdateItem(item.id, { dueDate: undefined })}
                                          className="w-full px-3 py-2 text-sm text-left hover:bg-red-50 text-red-600 transition-colors"
                                        >
                                          Clear Due Date
                                        </button>
                                      </div>
                                    )}
                                  </PopoverContent>
                                </Popover>
                                
                                {/* Recurrence Badge - Only show if set */}
                                {item.recurrence && item.recurrence !== 'none' && (
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs h-6 px-2 py-0 ${getRecurrenceBadgeColor(item.recurrence)}`}
                                  >
                                    <Repeat className="w-3 h-3 mr-1" />
                                    <span className="leading-none">{item.recurrence === 'bi-weekly' ? '2w' : item.recurrence.charAt(0).toUpperCase()}</span>
                                  </Badge>
                                )}
                                
                                {/* Expand/Collapse Button - Only show if has secondary info OR on hover */}
                                {(hasSecondaryInfo || true) && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-all"
                                  >
                                    <Plus className={`w-3 h-3 transition-transform ${expandedItems[item.id] ? 'rotate-45' : ''}`} />
                                  </Button>
                                )}
                                
                                {/* Delete Button */}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            
                            {/* Expanded Section - Progressive Disclosure */}
                            <AnimatePresence>
                              {expandedItems[item.id] && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.15 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pl-7 pr-32 mt-2 space-y-2">
                                    {/* Description */}
                                    <textarea
                                      value={item.description || ''}
                                      onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })}
                                      className="w-full h-16 px-2 py-1.5 text-xs border border-slate-200 hover:border-slate-300 focus:border-[#06b6d4] focus:ring-1 focus:ring-[#06b6d4]/20 bg-white rounded outline-none resize-none transition-all"
                                      placeholder="Add description..."
                                    />
                                    
                                    {/* Recurrence Selector */}
                                    <Select 
                                      value={item.recurrence || 'none'} 
                                      onValueChange={(value) => handleUpdateItem(item.id, { recurrence: value as any })}
                                    >
                                      <SelectTrigger className="h-7 w-36 text-xs bg-white border-slate-200 hover:border-slate-300 focus:border-[#06b6d4] focus:ring-1 focus:ring-[#06b6d4]/20">
                                        <div className="flex items-center gap-1.5">
                                          <Repeat className="w-3 h-3 text-slate-400" />
                                          <SelectValue placeholder="Repeat" />
                                        </div>
                                      </SelectTrigger>
                                      <SelectContent>
                                        {recurrenceOptions.map(option => (
                                          <SelectItem key={option.value} value={option.value} className="text-xs">
                                            {option.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Add at Bottom */}
      {!isAddingItem && items.length > 0 && !hideButtons && (
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setIsAddingItem(true)}
          className="w-full h-6 text-[10px] text-muted-foreground hover:text-blue-600 hover:bg-blue-50 border border-dashed hover:border-solid hover:border-blue-300 transition-all mt-1.5"
        >
          <Plus className="w-2.5 h-2.5 mr-1" />
          Add another item...
        </Button>
      )}

      {/* Member Dialog */}
      <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Add Team Member
            </DialogTitle>
            <DialogDescription>
              Add a new team member to assign tasks.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="member" className="text-sm font-medium">Enter team member name:</Label>
              <Input
                id="member"
                value={newMemberValue}
                onChange={(e) => setNewMemberValue(e.target.value)}
                placeholder="e.g., John Doe"
                className="h-9 text-sm"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddCustomMember();
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                Add a new team member to assign tasks
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowMemberDialog(false);
                setNewMemberValue('');
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddCustomMember}
              disabled={!newMemberValue.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});

SimpleChecklist.displayName = 'SimpleChecklist';