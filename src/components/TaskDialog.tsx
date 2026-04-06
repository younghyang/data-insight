import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { CalendarIcon, Plus, X, CheckSquare, Clock, AlertTriangle, Edit, Save } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export interface TaskData {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  status: 'pending' | 'in-progress' | 'completed';
  tags: string[];
}

interface TaskDialogProps {
  trigger: React.ReactNode;
  onTaskCreate: (task: TaskData) => void;
  onTaskUpdate?: (task: TaskData) => void;
  editingTask?: TaskData | null;
}

const priorityOptions = [
  { value: 'low', label: 'Low Priority', color: 'bg-slate-500', icon: Clock },
  { value: 'medium', label: 'Medium Priority', color: 'bg-blue-500', icon: CheckSquare },
  { value: 'high', label: 'High Priority', color: 'bg-orange-500', icon: AlertTriangle },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-500', icon: AlertTriangle }
];

const statusOptions = [
  { value: 'pending', label: 'Pending', color: 'bg-gray-500' },
  { value: 'in-progress', label: 'In Progress', color: 'bg-blue-500' },
  { value: 'completed', label: 'Completed', color: 'bg-green-500' }
];

const categoryOptions = [
  'Campaign Management',
  'Content Creation',
  'Data Analysis',
  'Strategy Planning',
  'Client Communication',
  'Performance Review',
  'Budget Management',
  'Creative Development',
  'Other'
];

export function TaskDialog({ trigger, onTaskCreate, onTaskUpdate, editingTask = null }: TaskDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>(new Date());
  const [priority, setPriority] = useState<string>('medium');
  const [status, setStatus] = useState<string>('pending');
  const [category, setCategory] = useState<string>('Campaign Management');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setCategory(editingTask.category);
      setTags(editingTask.tags);
    } else {
      // Reset form when creating new task
      setTitle('');
      setDescription('');
      setDueDate(new Date());
      setPriority('medium');
      setStatus('pending');
      setCategory('Campaign Management');
      setTags([]);
      setNewTag('');
    }
  }, [editingTask, open]);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSubmit = () => {
    if (!title.trim() || !dueDate) {
      toast.error('Please fill in the task title and due date');
      return;
    }

    const taskData: TaskData = {
      id: editingTask?.id || Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority: priority as TaskData['priority'],
      category,
      status: status as TaskData['status'],
      tags
    };

    if (editingTask && onTaskUpdate) {
      onTaskUpdate(taskData);
      toast.success('Task updated successfully!');
    } else {
      onTaskCreate(taskData);
      toast.success('Task created successfully!');
    }
    
    // Reset form
    setTitle('');
    setDescription('');
    setDueDate(new Date());
    setPriority('medium');
    setStatus('pending');
    setCategory('Campaign Management');
    setTags([]);
    setNewTag('');
    setOpen(false);
  };

  const selectedPriority = priorityOptions.find(p => p.value === priority);
  const selectedStatus = statusOptions.find(s => s.value === status);
  const PriorityIcon = selectedPriority?.icon || CheckSquare;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="relative">
              {editingTask ? (
                <Edit className="w-6 h-6 text-primary" />
              ) : (
                <CheckSquare className="w-6 h-6 text-primary" />
              )}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse" />
            </div>
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </DialogTitle>
          <DialogDescription>
            {editingTask 
              ? 'Update your task details below.'
              : 'Add a new task to keep track of important action items and deadlines.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Task Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-2">
              Task Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Task Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add task details, context, or notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-20 focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Due Date and Priority Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Due Date */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Due Date <span className="text-red-500">*</span>
              </Label>
              <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal focus:ring-2 focus:ring-primary/20"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    {dueDate ? dueDate.toLocaleDateString() : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={(date) => {
                      setDueDate(date);
                      setShowCalendar(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label>Priority Level</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="focus:ring-2 focus:ring-primary/20">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <PriorityIcon className="w-4 h-4" />
                      {selectedPriority?.label}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((option) => {
                    const IconComponent = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${option.color}`} />
                          <IconComponent className="w-4 h-4" />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status and Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="focus:ring-2 focus:ring-primary/20">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${selectedStatus?.color}`} />
                      {selectedStatus?.label}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${option.color}`} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="focus:ring-2 focus:ring-primary/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags (optional)</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <Badge 
                  key={tag} 
                  variant="secondary" 
                  className="flex items-center gap-1 px-2 py-1"
                >
                  {tag}
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-red-500" 
                    onClick={() => handleRemoveTag(tag)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                className="flex-1 focus:ring-2 focus:ring-primary/20"
                disabled={tags.length >= 5}
              />
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={handleAddTag}
                disabled={!newTag.trim() || tags.length >= 5}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Add up to 5 tags to help organize your tasks
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {editingTask ? (
              <>
                <Save className="w-4 h-4 mr-2" />
                Update Task
              </>
            ) : (
              <>
                <CheckSquare className="w-4 h-4 mr-2" />
                Create Task
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}