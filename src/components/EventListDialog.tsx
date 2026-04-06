import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar } from './ui/calendar';
import { Input } from './ui/input';
import { Search, Calendar as CalendarIcon, List, Filter, ChevronLeft, ChevronRight, X, Plus, Maximize2, Minimize2, CheckSquare, Clock, AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { EventDialog } from './EventDialog';
import { TaskDialog, TaskData } from './TaskDialog';

interface EventData {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  labels: string[];
  type: 'campaign' | 'budget' | 'creative' | 'optimization' | 'other';
}

interface EventListDialogProps {
  trigger: React.ReactNode;
  events: EventData[];
  tasks?: TaskData[];
  onEventCreate?: (event: EventData) => void;
  onEventDelete?: (eventId: string) => void;
  onEventUpdate?: (event: EventData) => void;
  onTaskUpdate?: (task: TaskData) => void;
  onTaskDelete?: (taskId: string) => void;
  chartDataDates?: string[];
}

const eventTypeColors = {
  campaign: 'bg-blue-500 text-white',
  budget: 'bg-green-500 text-white',
  creative: 'bg-purple-500 text-white',
  optimization: 'bg-orange-500 text-white',
  promotion: 'bg-pink-500 text-white',
  other: 'bg-gray-500 text-white'
};

const eventTypeLabels = {
  campaign: 'Campaign',
  budget: 'Budget',
  creative: 'Creative',
  optimization: 'Optimization',
  promotion: 'Promotion',
  other: 'Other'
};

// Helper function to get event type color with fallback
const getEventTypeColor = (type: string) => {
  return eventTypeColors[type as keyof typeof eventTypeColors] || eventTypeColors.other;
};

// Helper function to get event type label with fallback
const getEventTypeLabel = (type: string) => {
  return eventTypeLabels[type as keyof typeof eventTypeLabels] || type;
};

const taskPriorityColors = {
  low: 'bg-slate-100 text-slate-800 border-slate-300',
  medium: 'bg-blue-100 text-blue-800 border-blue-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  urgent: 'bg-red-100 text-red-800 border-red-300'
};

const taskStatusColors = {
  pending: 'bg-gray-100 text-gray-800 border-gray-300',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300',
  completed: 'bg-green-100 text-green-800 border-green-300'
};

export function EventListDialog({ 
  trigger, 
  events, 
  tasks = [], 
  onEventCreate, 
  onEventDelete, 
  onEventUpdate,
  onTaskUpdate,
  onTaskDelete,
  chartDataDates = []
}: EventListDialogProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskData | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hoveredEvent, setHoveredEvent] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('list');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = !selectedDate || 
                       (event.startDate <= selectedDate && event.endDate >= selectedDate);
    
    const matchesType = filterType === 'all' || event.type === filterType;

    return matchesSearch && matchesDate && matchesType;
  });

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = !selectedDate || 
                       task.dueDate.toDateString() === selectedDate.toDateString();

    return matchesSearch && matchesDate;
  });

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventStart = new Date(event.startDate.getFullYear(), event.startDate.getMonth(), event.startDate.getDate());
      const eventEnd = new Date(event.endDate.getFullYear(), event.endDate.getMonth(), event.endDate.getDate());
      const checkDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      
      return checkDate >= eventStart && checkDate <= eventEnd;
    });
  };

  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate.getFullYear(), task.dueDate.getMonth(), task.dueDate.getDate());
      const checkDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      
      return taskDate.getTime() === checkDate.getTime();
    });
  };

  const getItemsForDate = (date: Date) => {
    const dayEvents = getEventsForDate(date);
    const dayTasks = getTasksForDate(date);
    return { events: dayEvents, tasks: dayTasks, total: dayEvents.length + dayTasks.length };
  };

  const formatDateRange = (startDate: Date, endDate: Date) => {
    const start = startDate.toLocaleDateString();
    const end = endDate.toLocaleDateString();
    return start === end ? start : `${start} - ${end}`;
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    
    const days = [];
    
    // Previous month's trailing days
    const prevMonth = new Date(year, month - 1, 0);
    const daysFromPrevMonth = firstDay;
    for (let i = daysFromPrevMonth - 1; i >= 0; i--) {
      const day = prevMonth.getDate() - i;
      const date = new Date(year, month - 1, day);
      days.push({
        date,
        day,
        isCurrentMonth: false,
        items: getItemsForDate(date)
      });
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      days.push({
        date,
        day,
        isCurrentMonth: true,
        items: getItemsForDate(date)
      });
    }
    
    // Next month's leading days to fill the grid
    const remainingCells = 42 - days.length; // 6 rows × 7 days
    for (let day = 1; day <= remainingCells; day++) {
      const date = new Date(year, month + 1, day);
      days.push({
        date,
        day,
        isCurrentMonth: false,
        items: getItemsForDate(date)
      });
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleEventClick = (event: EventData, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
  };

  const handleEventDelete = (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEventDelete) {
      if (confirm('Are you sure you want to delete this event?')) {
        onEventDelete(eventId);
      }
    }
  };

  const handleTaskDelete = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onTaskDelete) {
      if (confirm('Are you sure you want to delete this task?')) {
        onTaskDelete(taskId);
      }
    }
  };

  const handleDayClick = (date: Date, hasItems: boolean) => {
    setSelectedDate(date);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return selectedDate && date.toDateString() === selectedDate.toDateString();
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="w-3 h-3" />;
      case 'high': return <AlertTriangle className="w-3 h-3" />;
      case 'medium': return <CheckSquare className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const EventCard = ({ event, showEdit = true }: { event: EventData; showEdit?: boolean }) => (
    <div 
      className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
      onClick={(e) => handleEventClick(event, e)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <Badge className={getEventTypeColor(event.type)}>
              {getEventTypeLabel(event.type)}
            </Badge>
            <h3 className="font-medium">{event.title}</h3>
          </div>
          
          {event.description && (
            <p className="text-sm text-muted-foreground mb-2">
              {event.description}
            </p>
          )}
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>{formatDateRange(event.startDate, event.endDate)}</span>
            {event.labels.length > 0 && (
              <div className="flex space-x-1">
                {event.labels.map(label => (
                  <Badge key={label} variant="outline" className="text-xs">
                    {label}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
        {showEdit && (onEventUpdate || onEventDelete) && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onEventUpdate && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEvent(event);
                }}
              >
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {onEventDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete event "${event.title}"?`)) {
                    onEventDelete(event.id);
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col">
        <div className="flex-1 flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b bg-white">
            <div>
              <h2 className="text-xl font-semibold">Event & Task Timeline</h2>
              <p className="text-sm text-muted-foreground">
                View and manage marketing events and tasks in both list and calendar formats.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(false)}
              className="h-8 w-8 p-0"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4 h-full">
              {/* Search and Filters */}
              <div className="flex space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search events and tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border rounded-md"
                >
                  <option value="all">All Types</option>
                  <option value="campaign">Campaign</option>
                  <option value="budget">Budget</option>
                  <option value="creative">Creative</option>
                  <option value="optimization">Optimization</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Tabs for List and Calendar View */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="list" className="flex items-center space-x-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
                    <List className="h-4 w-4" />
                    <span>List View</span>
                  </TabsTrigger>
                  <TabsTrigger value="calendar" className="flex items-center space-x-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
                    <CalendarIcon className="h-4 w-4" />
                    <span>Calendar View</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="space-y-4 mt-6 flex-1">
                  {filteredEvents.length === 0 && filteredTasks.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No events or tasks found matching your criteria.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Events Section */}
                      {filteredEvents.length > 0 && (
                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4" />
                            Events ({filteredEvents.length})
                          </h3>
                          <div className="space-y-2">
                            {filteredEvents.map(event => (
                              <EventCard key={event.id} event={event} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Tasks Section */}
                      {filteredTasks.length > 0 && (
                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <CheckSquare className="w-4 h-4" />
                            Tasks ({filteredTasks.length})
                          </h3>
                          <div className="space-y-2">
                            {filteredTasks.map(task => (
                              <div 
                                key={task.id} 
                                className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
                                onClick={() => setSelectedTask(task)}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-2">
                                      <Badge className={`border ${taskPriorityColors[task.priority]}`}>
                                        <div className="flex items-center gap-1">
                                          {getPriorityIcon(task.priority)}
                                          {task.priority}
                                        </div>
                                      </Badge>
                                      <Badge className={`border ${taskStatusColors[task.status]}`}>
                                        {task.status}
                                      </Badge>
                                      <h3 className="font-medium">{task.title}</h3>
                                    </div>
                                    
                                    {task.description && (
                                      <p className="text-sm text-muted-foreground mb-2">
                                        {task.description}
                                      </p>
                                    )}
                                    
                                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                      <span>Due: {task.dueDate.toLocaleDateString()}</span>
                                      <span>Category: {task.category}</span>
                                      {task.tags.length > 0 && (
                                        <div className="flex space-x-1">
                                          {task.tags.slice(0, 3).map(tag => (
                                            <Badge key={tag} variant="outline" className="text-xs">
                                              {tag}
                                            </Badge>
                                          ))}
                                          {task.tags.length > 3 && (
                                            <span className="text-xs">+{task.tags.length - 3}</span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="calendar" className="mt-6 flex-1 flex flex-col">
                  <div className="space-y-4 flex-1 flex flex-col">
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between pb-4 border-b">
                      <div className="flex items-center space-x-4">
                        <h3 className="text-lg font-semibold">
                          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </h3>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateMonth('prev')}
                            className="h-8 w-8 p-0"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateMonth('next')}
                            className="h-8 w-8 p-0"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {onEventCreate && (
                        <EventDialog
                          trigger={
                            <Button size="sm" className="flex items-center space-x-2">
                              <Plus className="h-4 w-4" />
                              <span>Add Event</span>
                            </Button>
                          }
                          onEventCreate={onEventCreate}
                          selectedDate={selectedDate}
                        />
                      )}
                    </div>

                    {/* Calendar Grid */}
                    <div className="border rounded-lg overflow-hidden flex-1 flex flex-col">
                      {/* Day Headers */}
                      <div className="grid grid-cols-7 bg-muted/30 border-b">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                          <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* Calendar Grid */}
                      <div className="grid grid-cols-7 flex-1" style={{ minHeight: '600px' }}>
                        {generateCalendarDays().map((calendarDay, index) => (
                          <div
                            key={index}
                            className={`
                              min-h-[120px] border-r border-b border-border/50 p-2 cursor-pointer transition-colors flex flex-col
                              ${!calendarDay.isCurrentMonth ? 'bg-muted/20 text-muted-foreground' : 'bg-white hover:bg-muted/20 text-foreground'}
                              ${isToday(calendarDay.date) ? 'bg-primary/5' : ''}
                              ${isSelected(calendarDay.date) ? 'bg-primary/10 ring-1 ring-primary/20' : ''}
                            `}
                            onClick={() => handleDayClick(calendarDay.date, calendarDay.items.total > 0)}
                          >
                            {/* Day Number */}
                            <div className="flex items-center justify-between mb-1">
                              <span className={`
                                text-sm font-medium
                                ${isToday(calendarDay.date) ? 'bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs' : ''}
                                ${!calendarDay.isCurrentMonth ? 'text-muted-foreground' : 'text-foreground'}
                              `}>
                                {calendarDay.day}
                              </span>
                              
                              {calendarDay.items.total > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{calendarDay.items.total - 3}
                                </Badge>
                              )}
                            </div>

                            {/* Items (Events and Tasks) */}
                            <div className="space-y-1 flex-1 overflow-hidden">
                              {/* Events */}
                              {calendarDay.items.events.slice(0, 2).map(event => (
                                <div
                                  key={event.id}
                                  className={`
                                    relative group text-xs p-1 rounded text-white cursor-pointer
                                    ${getEventTypeColor(event.type).split(' ')[0]}
                                    hover:shadow-md transition-all
                                  `}
                                  onClick={(e) => handleEventClick(event, e)}
                                  onMouseEnter={() => setHoveredEvent(event.id)}
                                  onMouseLeave={() => setHoveredEvent(null)}
                                  title={event.title}
                                >
                                  <span className="block leading-tight break-words">{event.title}</span>
                                  
                                  {/* Delete button on hover */}
                                  {hoveredEvent === event.id && onEventDelete && (
                                    <button
                                      className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-500 hover:bg-red-600 rounded-full w-4 h-4 flex items-center justify-center transition-colors"
                                      onClick={(e) => handleEventDelete(event.id, e)}
                                    >
                                      <X className="h-2 w-2 text-white" />
                                    </button>
                                  )}
                                </div>
                              ))}

                              {/* Tasks */}
                              {calendarDay.items.tasks.slice(0, 2 - Math.min(2, calendarDay.items.events.length)).map(task => (
                                <div
                                  key={task.id}
                                  className={`
                                    relative group text-xs p-1 rounded cursor-pointer border-l-2
                                    ${task.status === 'completed' ? 'bg-green-50 border-green-400 text-green-800' : 
                                      task.priority === 'urgent' ? 'bg-red-50 border-red-400 text-red-800' :
                                      task.priority === 'high' ? 'bg-orange-50 border-orange-400 text-orange-800' :
                                      'bg-gray-50 border-gray-400 text-gray-800'}
                                    hover:shadow-md transition-all
                                  `}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedTask(task);
                                    setSelectedDate(calendarDay.date);
                                  }}
                                  title={`${task.title} - ${task.priority} priority`}
                                >
                                  <div className="flex items-center gap-1">
                                    {getPriorityIcon(task.priority)}
                                    <span className="block leading-tight break-words flex-1">{task.title}</span>
                                  </div>
                                  
                                  {/* Delete button on hover */}
                                  {onTaskDelete && (
                                    <button
                                      className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-500 hover:bg-red-600 rounded-full w-4 h-4 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
                                      onClick={(e) => handleTaskDelete(task.id, e)}
                                    >
                                      <X className="h-2 w-2 text-white" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Current and Upcoming Events Section */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      {/* Current Events (Today) */}
                      <div className="border rounded-lg p-4 bg-gradient-to-br from-blue-50/50 to-purple-50/30">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                            <Clock className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">Current Events</h4>
                            <p className="text-xs text-muted-foreground">Happening today</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {(() => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const currentEvents = filteredEvents.filter(event => {
                              const eventStart = new Date(event.startDate);
                              eventStart.setHours(0, 0, 0, 0);
                              const eventEnd = new Date(event.endDate);
                              eventEnd.setHours(0, 0, 0, 0);
                              return eventStart <= today && eventEnd >= today;
                            }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
                            
                            if (currentEvents.length === 0) {
                              return (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                  <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                  <p>No events today</p>
                                </div>
                              );
                            }
                            
                            return currentEvents.map(event => (
                              <div 
                                key={event.id}
                                className="group relative border rounded-lg p-3 bg-white hover:shadow-md transition-all cursor-pointer"
                                onClick={(e) => handleEventClick(event, e)}
                              >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <Badge className={`${getEventTypeColor(event.type)} text-xs shrink-0`}>
                                    {getEventTypeLabel(event.type)}
                                  </Badge>
                                  {onEventDelete && (
                                    <button
                                      className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                                      onClick={(e) => handleEventDelete(event.id, e)}
                                    >
                                      <X className="h-3 w-3 text-white" />
                                    </button>
                                  )}
                                </div>
                                <h5 className="font-medium text-sm mb-1 line-clamp-2">{event.title}</h5>
                                {event.description && (
                                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                    {event.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <CalendarIcon className="h-3 w-3" />
                                  <span>
                                    {event.startDate.toLocaleDateString() === event.endDate.toLocaleDateString()
                                      ? event.startDate.toLocaleDateString()
                                      : `${event.startDate.toLocaleDateString()} - ${event.endDate.toLocaleDateString()}`}
                                  </span>
                                </div>
                                {event.labels && event.labels.length > 0 && (
                                  <div className="flex gap-1 mt-2 flex-wrap">
                                    {event.labels.slice(0, 3).map(label => (
                                      <Badge key={label} variant="outline" className="text-xs">
                                        {label}
                                      </Badge>
                                    ))}
                                    {event.labels.length > 3 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{event.labels.length - 3}
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                            ));
                          })()}
                        </div>
                      </div>

                      {/* Upcoming Events */}
                      <div className="border rounded-lg p-4 bg-gradient-to-br from-green-50/50 to-emerald-50/30">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                            <CalendarIcon className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">Upcoming Events</h4>
                            <p className="text-xs text-muted-foreground">Next 30 days</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {(() => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const tomorrow = new Date(today);
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            const next30Days = new Date(today);
                            next30Days.setDate(next30Days.getDate() + 30);
                            
                            const upcomingEvents = filteredEvents.filter(event => {
                              const eventStart = new Date(event.startDate);
                              eventStart.setHours(0, 0, 0, 0);
                              return eventStart >= tomorrow && eventStart <= next30Days;
                            }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
                            
                            if (upcomingEvents.length === 0) {
                              return (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                  <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                  <p>No upcoming events</p>
                                </div>
                              );
                            }
                            
                            return upcomingEvents.map(event => (
                              <div 
                                key={event.id}
                                className="group relative border rounded-lg p-3 bg-white hover:shadow-md transition-all cursor-pointer"
                                onClick={(e) => handleEventClick(event, e)}
                              >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <Badge className={`${getEventTypeColor(event.type)} text-xs shrink-0`}>
                                    {getEventTypeLabel(event.type)}
                                  </Badge>
                                  {onEventDelete && (
                                    <button
                                      className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                                      onClick={(e) => handleEventDelete(event.id, e)}
                                    >
                                      <X className="h-3 w-3 text-white" />
                                    </button>
                                  )}
                                </div>
                                <h5 className="font-medium text-sm mb-1 line-clamp-2">{event.title}</h5>
                                {event.description && (
                                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                    {event.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <CalendarIcon className="h-3 w-3" />
                                  <span>
                                    {event.startDate.toLocaleDateString() === event.endDate.toLocaleDateString()
                                      ? event.startDate.toLocaleDateString()
                                      : `${event.startDate.toLocaleDateString()} - ${event.endDate.toLocaleDateString()}`}
                                  </span>
                                </div>
                                {event.labels && event.labels.length > 0 && (
                                  <div className="flex gap-1 mt-2 flex-wrap">
                                    {event.labels.slice(0, 3).map(label => (
                                      <Badge key={label} variant="outline" className="text-xs">
                                        {label}
                                      </Badge>
                                    ))}
                                    {event.labels.length > 3 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{event.labels.length - 3}
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                    </div>

                    {/* Selected Date Details */}
                    {selectedDate && (
                      <div className="border rounded-lg p-4 mt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium flex items-center space-x-2">
                            <span>Items for {selectedDate.toLocaleDateString()}</span>
                            <Badge variant="outline" className="text-xs">
                              {getItemsForDate(selectedDate).total} total
                            </Badge>
                          </h4>
                        </div>
                        
                        {getItemsForDate(selectedDate).total === 0 ? (
                          <div className="text-center py-6">
                            <div className="text-muted-foreground mb-2">No events or tasks on this date</div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {getItemsForDate(selectedDate).events.length > 0 && (
                              <div>
                                <h5 className="font-medium text-sm mb-2">Events</h5>
                                <div className="space-y-2">
                                  {getItemsForDate(selectedDate).events.map(event => (
                                    <div 
                                      key={event.id} 
                                      className="border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                                      onClick={(e) => handleEventClick(event, e)}
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2 mb-1">
                                          <Badge className={`${getEventTypeColor(event.type)} text-xs`}>
                                            {getEventTypeLabel(event.type)}
                                          </Badge>
                                          <span className="font-medium text-sm">{event.title}</span>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                          <Edit className="h-3 w-3" />
                                        </Button>
                                      </div>
                                      
                                      {event.description && (
                                        <p className="text-sm text-muted-foreground">
                                          {event.description}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {getItemsForDate(selectedDate).tasks.length > 0 && (
                              <div>
                                <h5 className="font-medium text-sm mb-2">Tasks</h5>
                                <div className="space-y-2">
                                  {getItemsForDate(selectedDate).tasks.map(task => (
                                    <div 
                                      key={task.id} 
                                      className="border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                                      onClick={() => setSelectedTask(task)}
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2 mb-1">
                                          <Badge className={`border ${taskPriorityColors[task.priority]} text-xs`}>
                                            <div className="flex items-center gap-1">
                                              {getPriorityIcon(task.priority)}
                                              {task.priority}
                                            </div>
                                          </Badge>
                                          <Badge className={`border ${taskStatusColors[task.status]} text-xs`}>
                                            {task.status}
                                          </Badge>
                                          <span className="font-medium text-sm">{task.title}</span>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                          <Edit className="h-3 w-3" />
                                        </Button>
                                      </div>
                                      
                                      {task.description && (
                                        <p className="text-sm text-muted-foreground">
                                          {task.description}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* Task Edit Dialog */}
        {selectedTask && onTaskUpdate && (
          <TaskDialog
            trigger={<div />}
            onTaskCreate={() => {}}
            onTaskUpdate={(task) => {
              onTaskUpdate(task);
              setSelectedTask(null);
            }}
            editingTask={selectedTask}
          />
        )}

        {/* Event Edit Dialog */}
        {selectedEvent && onEventUpdate && (
          <EventDialog
            trigger={<div />}
            onEventCreate={() => {}}
            onEventUpdate={(event) => {
              onEventUpdate(event);
              setSelectedEvent(null);
            }}
            editingEvent={selectedEvent}
            chartDataDates={chartDataDates}
          />
        )}
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className={`${activeTab === 'calendar' ? 'max-w-[98vw] w-[98vw]' : 'max-w-4xl'} max-h-[90vh] overflow-y-auto`}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">Event & Task Timeline</DialogTitle>
              <DialogDescription>
                View and manage marketing events and tasks in both list and calendar formats.
              </DialogDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(true)}
              className="h-8 w-8 p-0"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="flex space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search events and tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Types</option>
              <option value="campaign">Campaign</option>
              <option value="budget">Budget</option>
              <option value="creative">Creative</option>
              <option value="optimization">Optimization</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Tabs for List and Calendar View */}
          <Tabs defaultValue="list" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="list" className="flex items-center space-x-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
                <List className="h-4 w-4" />
                <span>List View</span>
              </TabsTrigger>
              <TabsTrigger value="calendar" className="flex items-center space-x-2 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
                <CalendarIcon className="h-4 w-4" />
                <span>Calendar View</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-4 mt-6">
              {filteredEvents.length === 0 && filteredTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No events or tasks found matching your criteria.
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Events Section */}
                  {filteredEvents.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4" />
                        Events ({filteredEvents.length})
                      </h3>
                      <div className="space-y-3">
                        {filteredEvents.map(event => (
                          <EventCard key={event.id} event={event} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tasks Section */}
                  {filteredTasks.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <CheckSquare className="w-4 h-4" />
                        Tasks ({filteredTasks.length})
                      </h3>
                      <div className="space-y-3">
                        {filteredTasks.map(task => (
                          <div 
                            key={task.id} 
                            className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
                            onClick={() => setSelectedTask(task)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <Badge className={`border ${taskPriorityColors[task.priority]}`}>
                                    <div className="flex items-center gap-1">
                                      {getPriorityIcon(task.priority)}
                                      {task.priority}
                                    </div>
                                  </Badge>
                                  <Badge className={`border ${taskStatusColors[task.status]}`}>
                                    {task.status}
                                  </Badge>
                                  <h3 className="font-medium">{task.title}</h3>
                                </div>
                                
                                {task.description && (
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {task.description}
                                  </p>
                                )}
                                
                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                  <span>Due: {task.dueDate.toLocaleDateString()}</span>
                                  <span>Category: {task.category}</span>
                                  {task.tags.length > 0 && (
                                    <div className="flex space-x-1">
                                      {task.tags.slice(0, 3).map(tag => (
                                        <Badge key={tag} variant="outline" className="text-xs">
                                          {tag}
                                        </Badge>
                                      ))}
                                      {task.tags.length > 3 && (
                                        <span className="text-xs">+{task.tags.length - 3}</span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="calendar" className="mt-6">
              <div className="space-y-4">
                {/* Calendar Header */}
                <div className="flex items-center justify-between pb-4 border-b">
                  <div className="flex items-center space-x-4">
                    <h3 className="text-lg font-semibold">
                      {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigateMonth('prev')}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigateMonth('next')}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {onEventCreate && (
                    <EventDialog
                      trigger={
                        <Button size="sm" className="flex items-center space-x-2">
                          <Plus className="h-4 w-4" />
                          <span>Add Event</span>
                        </Button>
                      }
                      onEventCreate={onEventCreate}
                      selectedDate={selectedDate}
                    />
                  )}
                </div>

                {/* Calendar Grid */}
                <div className="border rounded-lg overflow-hidden">
                  {/* Day Headers */}
                  <div className="grid grid-cols-7 bg-muted/30 border-b">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7" style={{ minHeight: '500px' }}>
                    {generateCalendarDays().map((calendarDay, index) => (
                      <div
                        key={index}
                        className={`
                          min-h-[100px] border-r border-b border-border/50 p-2 cursor-pointer transition-colors flex flex-col
                          ${!calendarDay.isCurrentMonth ? 'bg-muted/20 text-muted-foreground' : 'bg-background hover:bg-muted/20'}
                          ${isToday(calendarDay.date) ? 'bg-primary/5' : ''}
                          ${isSelected(calendarDay.date) ? 'bg-primary/10 ring-1 ring-primary/20' : ''}
                        `}
                        onClick={() => handleDayClick(calendarDay.date, calendarDay.items.total > 0)}
                      >
                        {/* Day Number */}
                        <div className="flex items-center justify-between mb-1">
                          <span className={`
                            text-sm font-medium
                            ${isToday(calendarDay.date) ? 'bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs' : ''}
                            ${!calendarDay.isCurrentMonth ? 'text-muted-foreground' : ''}
                          `}>
                            {calendarDay.day}
                          </span>
                          
                          {calendarDay.items.total > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{calendarDay.items.total - 3}
                            </Badge>
                          )}
                        </div>

                        {/* Items (Events and Tasks) */}
                        <div className="space-y-1 flex-1 overflow-hidden">
                          {/* Events */}
                          {calendarDay.items.events.slice(0, 2).map(event => (
                            <div
                              key={event.id}
                              className={`
                                relative group text-xs p-1 rounded text-white cursor-pointer
                                ${getEventTypeColor(event.type).split(' ')[0]}
                                hover:shadow-md transition-all
                              `}
                              onClick={(e) => handleEventClick(event, e)}
                              onMouseEnter={() => setHoveredEvent(event.id)}
                              onMouseLeave={() => setHoveredEvent(null)}
                              title={event.title}
                            >
                              <span className="block leading-tight break-words">{event.title}</span>
                              
                              {/* Delete button on hover */}
                              {hoveredEvent === event.id && onEventDelete && (
                                <button
                                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-500 hover:bg-red-600 rounded-full w-4 h-4 flex items-center justify-center transition-colors"
                                  onClick={(e) => handleEventDelete(event.id, e)}
                                >
                                  <X className="h-2 w-2 text-white" />
                                </button>
                              )}
                            </div>
                          ))}

                          {/* Tasks */}
                          {calendarDay.items.tasks.slice(0, 2 - Math.min(2, calendarDay.items.events.length)).map(task => (
                            <div
                              key={task.id}
                              className={`
                                relative group text-xs p-1 rounded cursor-pointer border-l-2
                                ${task.status === 'completed' ? 'bg-green-50 border-green-400 text-green-800' : 
                                  task.priority === 'urgent' ? 'bg-red-50 border-red-400 text-red-800' :
                                  task.priority === 'high' ? 'bg-orange-50 border-orange-400 text-orange-800' :
                                  'bg-gray-50 border-gray-400 text-gray-800'}
                                hover:shadow-md transition-all
                              `}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTask(task);
                                setSelectedDate(calendarDay.date);
                              }}
                              title={`${task.title} - ${task.priority} priority`}
                            >
                              <div className="flex items-center gap-1">
                                {getPriorityIcon(task.priority)}
                                <span className="block leading-tight break-words flex-1">{task.title}</span>
                              </div>
                              
                              {/* Delete button on hover */}
                              {onTaskDelete && (
                                <button
                                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-500 hover:bg-red-600 rounded-full w-4 h-4 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
                                  onClick={(e) => handleTaskDelete(task.id, e)}
                                >
                                  <X className="h-2 w-2 text-white" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Current and Upcoming Events Section */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  {/* Current Events (Today) */}
                  <div className="border rounded-lg p-4 bg-gradient-to-br from-blue-50/50 to-purple-50/30">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Current Events</h4>
                        <p className="text-xs text-muted-foreground">Happening today</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {(() => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const currentEvents = filteredEvents.filter(event => {
                          const eventStart = new Date(event.startDate);
                          eventStart.setHours(0, 0, 0, 0);
                          const eventEnd = new Date(event.endDate);
                          eventEnd.setHours(0, 0, 0, 0);
                          return eventStart <= today && eventEnd >= today;
                        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
                        
                        if (currentEvents.length === 0) {
                          return (
                            <div className="text-center py-8 text-muted-foreground text-sm">
                              <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                              <p>No events today</p>
                            </div>
                          );
                        }
                        
                        return currentEvents.map(event => (
                          <div 
                            key={event.id}
                            className="group relative border rounded-lg p-3 bg-white hover:shadow-md transition-all cursor-pointer"
                            onClick={(e) => handleEventClick(event, e)}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <Badge className={`${getEventTypeColor(event.type)} text-xs shrink-0`}>
                                {getEventTypeLabel(event.type)}
                              </Badge>
                              {onEventDelete && (
                                <button
                                  className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                                  onClick={(e) => handleEventDelete(event.id, e)}
                                >
                                  <X className="h-3 w-3 text-white" />
                                </button>
                              )}
                            </div>
                            <h5 className="font-medium text-sm mb-1 line-clamp-2">{event.title}</h5>
                            {event.description && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                {event.description}
                              </p>
                            )}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CalendarIcon className="h-3 w-3" />
                              <span>
                                {event.startDate.toLocaleDateString() === event.endDate.toLocaleDateString()
                                  ? event.startDate.toLocaleDateString()
                                  : `${event.startDate.toLocaleDateString()} - ${event.endDate.toLocaleDateString()}`}
                              </span>
                            </div>
                            {event.labels && event.labels.length > 0 && (
                              <div className="flex gap-1 mt-2 flex-wrap">
                                {event.labels.slice(0, 3).map(label => (
                                  <Badge key={label} variant="outline" className="text-xs">
                                    {label}
                                  </Badge>
                                ))}
                                {event.labels.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{event.labels.length - 3}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        ));
                      })()}
                    </div>
                  </div>

                  {/* Upcoming Events */}
                  <div className="border rounded-lg p-4 bg-gradient-to-br from-green-50/50 to-emerald-50/30">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                        <CalendarIcon className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Upcoming Events</h4>
                        <p className="text-xs text-muted-foreground">Next 30 days</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {(() => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const tomorrow = new Date(today);
                        tomorrow.setDate(tomorrow.getDate() + 1);
                        const next30Days = new Date(today);
                        next30Days.setDate(next30Days.getDate() + 30);
                        
                        const upcomingEvents = filteredEvents.filter(event => {
                          const eventStart = new Date(event.startDate);
                          eventStart.setHours(0, 0, 0, 0);
                          return eventStart >= tomorrow && eventStart <= next30Days;
                        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
                        
                        if (upcomingEvents.length === 0) {
                          return (
                            <div className="text-center py-8 text-muted-foreground text-sm">
                              <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                              <p>No upcoming events</p>
                            </div>
                          );
                        }
                        
                        return upcomingEvents.map(event => (
                          <div 
                            key={event.id}
                            className="group relative border rounded-lg p-3 bg-white hover:shadow-md transition-all cursor-pointer"
                            onClick={(e) => handleEventClick(event, e)}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <Badge className={`${getEventTypeColor(event.type)} text-xs shrink-0`}>
                                {getEventTypeLabel(event.type)}
                              </Badge>
                              {onEventDelete && (
                                <button
                                  className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                                  onClick={(e) => handleEventDelete(event.id, e)}
                                >
                                  <X className="h-3 w-3 text-white" />
                                </button>
                              )}
                            </div>
                            <h5 className="font-medium text-sm mb-1 line-clamp-2">{event.title}</h5>
                            {event.description && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                {event.description}
                              </p>
                            )}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CalendarIcon className="h-3 w-3" />
                              <span>
                                {event.startDate.toLocaleDateString() === event.endDate.toLocaleDateString()
                                  ? event.startDate.toLocaleDateString()
                                  : `${event.startDate.toLocaleDateString()} - ${event.endDate.toLocaleDateString()}`}
                              </span>
                            </div>
                            {event.labels && event.labels.length > 0 && (
                              <div className="flex gap-1 mt-2 flex-wrap">
                                {event.labels.slice(0, 3).map(label => (
                                  <Badge key={label} variant="outline" className="text-xs">
                                    {label}
                                  </Badge>
                                ))}
                                {event.labels.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{event.labels.length - 3}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* Selected Date Details */}
                {selectedDate && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium flex items-center space-x-2">
                        <span>Items for {selectedDate.toLocaleDateString()}</span>
                        <Badge variant="outline" className="text-xs">
                          {getItemsForDate(selectedDate).total} total
                        </Badge>
                      </h4>
                    </div>
                    
                    {getItemsForDate(selectedDate).total === 0 ? (
                      <div className="text-center py-6">
                        <div className="text-muted-foreground mb-2">No events or tasks on this date</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {getItemsForDate(selectedDate).events.length > 0 && (
                          <div>
                            <h5 className="font-medium text-sm mb-2">Events</h5>
                            <div className="space-y-2">
                              {getItemsForDate(selectedDate).events.map(event => (
                                <div 
                                  key={event.id} 
                                  className="border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                                  onClick={(e) => handleEventClick(event, e)}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <Badge className={`${getEventTypeColor(event.type)} text-xs`}>
                                        {getEventTypeLabel(event.type)}
                                      </Badge>
                                      <span className="font-medium text-sm">{event.title}</span>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  
                                  {event.description && (
                                    <p className="text-sm text-muted-foreground">
                                      {event.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {getItemsForDate(selectedDate).tasks.length > 0 && (
                          <div>
                            <h5 className="font-medium text-sm mb-2">Tasks</h5>
                            <div className="space-y-2">
                              {getItemsForDate(selectedDate).tasks.map(task => (
                                <div 
                                  key={task.id} 
                                  className="border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                                  onClick={() => setSelectedTask(task)}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <Badge className={`border ${taskPriorityColors[task.priority]} text-xs`}>
                                        <div className="flex items-center gap-1">
                                          {getPriorityIcon(task.priority)}
                                          {task.priority}
                                        </div>
                                      </Badge>
                                      <Badge className={`border ${taskStatusColors[task.status]} text-xs`}>
                                        {task.status}
                                      </Badge>
                                      <span className="font-medium text-sm">{task.title}</span>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  
                                  {task.description && (
                                    <p className="text-sm text-muted-foreground">
                                      {task.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Task Edit Dialog */}
        {selectedTask && onTaskUpdate && (
          <TaskDialog
            trigger={<div style={{ display: 'none' }} />}
            onTaskCreate={() => {}}
            onTaskUpdate={(task) => {
              onTaskUpdate(task);
              setSelectedTask(null);
            }}
            editingTask={selectedTask}
          />
        )}

        {/* Event Edit Dialog */}
        {selectedEvent && onEventUpdate && (
          <EventDialog
            trigger={<div style={{ display: 'none' }} />}
            onEventCreate={() => {}}
            onEventUpdate={(event) => {
              onEventUpdate(event);
              setSelectedEvent(null);
            }}
            editingEvent={selectedEvent}
            chartDataDates={chartDataDates}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}